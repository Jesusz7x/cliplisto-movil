"""Provider authorization. Only encrypted, Google-account-bound grants persist."""
import os, time, secrets, json, base64, threading
from urllib.parse import urlencode
import requests
from cryptography.fernet import Fernet, InvalidToken
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from fastapi import Header, HTTPException
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel, Field

HOME='https://jesusz7x.github.io/cliplisto-movil/'
HOST='https://cliplisto-videos-9c2e.onrender.com'
HEAD={'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}
META='https://graph.facebook.com/v24.0/'
SCOPES=' '.join('https://www.googleapis.com/auth/'+s for s in
    ['youtube.readonly','youtube.upload','youtube.force-ssl','yt-analytics.readonly'])
SERVICES={
    'youtube':('YOUTUBE_CLIENT_ID','YOUTUBE_CLIENT_SECRET','https://accounts.google.com/o/oauth2/v2/auth','https://oauth2.googleapis.com/token',SCOPES),
    'facebook':('META_APP_ID','META_APP_SECRET','https://www.facebook.com/v24.0/dialog/oauth',META+'oauth/access_token','pages_show_list,pages_read_engagement,pages_manage_posts,pages_read_user_content,pages_manage_engagement'),
    'tiktok':('TIKTOK_CLIENT_KEY','TIKTOK_CLIENT_SECRET','https://www.tiktok.com/v2/auth/authorize/','https://open.tiktokapis.com/v2/oauth/token/','user.info.basic,user.info.stats,video.list,video.upload')
}
pending={}
lock=threading.Lock()

class Input(BaseModel):
    ticket:str=Field(default='',max_length=128)
    proof:str=Field(default='',max_length=128)
    grant:str=Field(default='',max_length=24000)

def cipher():
    key=os.getenv('CLIP_KEY','').encode()
    if len(key)<24:
        raise HTTPException(503,'El servidor está sin configurar.')
    k=HKDF(algorithm=hashes.SHA256(),length=32,salt=None,info=b'cliplisto/oauth/grant/v1').derive(key)
    return Fernet(base64.urlsafe_b64encode(k))

def seal(data):
    return cipher().encrypt(json.dumps(data).encode()).decode()

def unseal(value,uid,net):
    try:
        data=json.loads(cipher().decrypt(value.encode(),ttl=180*86400))
        if data['uid']==uid and data['net']==net:
            return data
    except (InvalidToken,ValueError,KeyError):
        pass
    raise HTTPException(401,'Vuelve a conectar tu cuenta.')

def credentials(net):
    if net not in SERVICES:
        raise HTTPException(404,'Red desconocida.')
    client,secret,*_=SERVICES[net]
    return {'client_key' if net=='tiktok' else 'client_id':os.getenv(client,'').strip(),'client_secret':os.getenv(secret,'').strip()}

def remote(net,**params):
    try:
        res=requests.post(SERVICES[net][3],data={**credentials(net),**params},timeout=20,allow_redirects=False)
        obj=res.json()
        if res.status_code==200 and obj.get('access_token'):
            return obj
    except (ValueError,AttributeError,requests.RequestException):
        pass
    raise HTTPException(502,'La red no confirmó el acceso. Vuelve a conectar.')

def valid_session(uid,net,grant):
    s=unseal(grant,uid,net)
    if s['expires']<=time.time()+120:
        if not s.get('refresh') or net=='facebook':
            raise HTTPException(401,'La autorización caducó. Vuelve a conectar.')
        fresh=remote(net,grant_type='refresh_token',refresh_token=s['refresh'])
        if net=='tiktok' and fresh.get('open_id')!=s['account']:
            raise HTTPException(401,'Comprueba la cuenta de TikTok.')
        s.update(token=fresh['access_token'],expires=time.time()+int(fresh['expires_in']),
                 refresh=fresh.get('refresh_token') or s['refresh'])
    return s

def view(s):
    data={'grant':seal(s),'expires':s['expires']}
    if s['net']=='youtube':
        data['access']=s['token']
    if s['net']=='facebook':
        try:
            r=requests.get(META+'me/accounts',headers={'Authorization':'Bearer '+s['token']},
                params={'fields':'id,name,access_token','limit':100},allow_redirects=False,timeout=20)
            pages=r.json()['data']
            data['pages']=[{k:p[k] for k in ('id','name','access_token')} for p in pages if p.get('access_token')]
        except (requests.RequestException,ValueError,KeyError,TypeError):
            raise HTTPException(502,'Facebook no devolvió las páginas. Revisa los permisos.')
    return JSONResponse(data,headers=HEAD)

def install(app,identity):
    @app.post('/social-status')
    def status(authorization:str=Header(default='')):
        identity(authorization)
        return JSONResponse({net:all(credentials(net).values()) for net in SERVICES},headers=HEAD)

    @app.get('/oauth/{net}/callback')
    def callback(net:str,state:str='',code:str=''):
        if net not in SERVICES:
            raise HTTPException(404)
        ticket=''
        with lock:
            entry=pending.pop(state,None)
            if entry and len(entry)==4 and entry[0]==net and entry[1]>time.time() and code and len(code)<4096:
                ticket=secrets.token_urlsafe(32)
                pending[ticket]=(net,time.time()+180,entry[2],entry[3],code)
        return RedirectResponse(HOME+'#return/'+net+'/'+(ticket or 'cancel'),303,headers=HEAD)

    @app.post('/oauth/{net}/{action}')
    def handle(net:str,action:str,body:Input,authorization:str=Header(default='')):
        uid=identity(authorization)
        config=credentials(net)
        if not all(config.values()):
            raise HTTPException(503,'La conexión aún no está habilitada por el administrador.')
        redirect=HOST+'/oauth/'+net+'/callback'
        if action=='start':
            state,proof=secrets.token_urlsafe(32),secrets.token_urlsafe(32)
            with lock:
                for k,v in list(pending.items()):
                    if v[1]<=time.time() or (v[0]==net and v[2]==uid):
                        del pending[k]
                if len(pending)>=1500:
                    raise HTTPException(429,'Inténtalo más tarde.')
                pending[state]=(net,time.time()+600,uid,proof)
            config.pop('client_secret')
            if net=='youtube':
                config.update(access_type='offline',prompt='select_account consent')
            params=urlencode(dict(config,redirect_uri=redirect,response_type='code',scope=SERVICES[net][4],state=state))
            return JSONResponse({'url':SERVICES[net][2]+'?'+params,'proof':proof},headers=HEAD)
        if action=='resume':
            return view(valid_session(uid,net,body.grant))
        if action!='finish':
            raise HTTPException(404)
        with lock:
            item=pending.get(body.ticket)
            if not item or len(item)!=5 or item[0]!=net or item[1]<=time.time() or item[2]!=uid or not secrets.compare_digest(item[3].encode(),body.proof.encode()):
                raise HTTPException(409,'La autorización venció o pertenece a otra sesión.')
            pending.pop(body.ticket)
        result=remote(net,grant_type='authorization_code',code=item[4],redirect_uri=redirect)
        if net=='facebook':
            result=remote(net,grant_type='fb_exchange_token',fb_exchange_token=result['access_token'])
        return view({'uid':uid,'net':net,'token':result['access_token'],'account':result.get('open_id'),
                     'expires':time.time()+int(result.get('expires_in',3600)),
                     'scope':result.get('scope','').split(','),'refresh':result.get('refresh_token')})
