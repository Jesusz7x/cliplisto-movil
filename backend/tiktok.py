"""TikTok profile and inbox uploads, authenticated for each ClipListo account."""
import threading
from urllib.parse import urlsplit
from connections import valid_session, seal
import requests
from fastapi import HTTPException, Header, Request
from fastapi.responses import JSONResponse, PlainTextResponse
from starlette.concurrency import run_in_threadpool

ROOT = 'https://open.tiktokapis.com/v2/'
LIMIT = 32 * 1024 * 1024
slot = threading.BoundedSemaphore(1)
headers = {'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}

def api(path, token=None, **kw):
    try:
        r = requests.request('GET' if path.startswith('user/') else 'POST', ROOT+path,
            headers={'Authorization':'Bearer '+token} if token else {},
            timeout=25, allow_redirects=False, **kw)
        obj = r.json()
        if r.status_code == 200 and isinstance(obj,dict):
            if not token and obj.get('access_token'):
                return obj
            if token and (obj.get('error') or {}).get('code') == 'ok':
                return obj['data']
    except (requests.RequestException, ValueError, KeyError, AttributeError):
        pass
    raise HTTPException(502,'TikTok no confirmó la solicitud. Comprueba los permisos y vuelve a conectar.')

def send_video(token, content):
    size = len(content)
    info = api('post/publish/inbox/video/init/', token, json={'source_info':{
        'source':'FILE_UPLOAD','video_size':size,'chunk_size':size,'total_chunk_count':1}})
    url = info.get('upload_url','')
    dest = urlsplit(url)
    if dest.scheme != 'https' or not (dest.hostname or '').endswith(('.tiktokapis.com','.tiktok.com')):
        raise HTTPException(502,'Destino de carga no reconocido.')
    try:
        res = requests.put(url, data=content, headers={'Content-Type':'video/mp4',
            'Content-Range':f'bytes 0-{size-1}/{size}'}, timeout=90, allow_redirects=False)
        if res.status_code == 201:
            return {'publish_id':info['publish_id']}
    except (requests.RequestException, KeyError):
        pass
    raise HTTPException(502,'Sin confirmación de TikTok. Revisa la bandeja antes de repetir.')

def install(app, identity):
    @app.post('/tiktok/{action}')
    async def tiktok(action: str, request: Request, authorization: str=Header(default=''),
                     x_clip_connection: str=Header(default=''), account: str=''):
        uid = await run_in_threadpool(identity,authorization)
        s = await run_in_threadpool(valid_session,uid,'tiktok',x_clip_connection)
        token = s['token']
        if action == 'summary':
            fields = 'display_name'
            if 'user.info.stats' in s['scope']:
                fields += ',follower_count,likes_count,video_count'
            profile = await run_in_threadpool(api,'user/info/',token,params={'fields':fields})
            videos = None
            if 'video.list' in s['scope']:
                try:
                    result = await run_in_threadpool(api,'video/list/',token,
                        params={'fields':'id,title,create_time,share_url,view_count,like_count,comment_count'},
                        json={'max_count':10})
                    videos = result.get('videos',[])
                except HTTPException:
                    pass
            data = {'user':profile['user'],'videos':videos,'account':s['account'],
                    'upload':'video.upload' in s['scope']}
        elif action == 'upload':
            if account != s['account'] or 'video.upload' not in s['scope']:
                raise HTTPException(403,'Actualiza la cuenta y autoriza la carga.')
            if request.headers.get('content-type') != 'video/mp4':
                raise HTTPException(415,'Selecciona un MP4.')
            if not slot.acquire(blocking=False):
                raise HTTPException(429,'Ya hay una carga de TikTok en curso.')
            try:
                content = bytearray()
                async for chunk in request.stream():
                    if len(content)+len(chunk)>LIMIT:
                        raise HTTPException(413,'El límite de ClipListo es 32 MiB.')
                    content.extend(chunk)
                if content[4:8]!=b'ftyp':
                    raise HTTPException(400,'MP4 inválido.')
                data = await run_in_threadpool(send_video,token,bytes(content))
            finally:
                slot.release()
        else:
            raise HTTPException(404,'Operación no disponible.')
        data['grant']=seal(s)
        return JSONResponse(data,headers=headers)
