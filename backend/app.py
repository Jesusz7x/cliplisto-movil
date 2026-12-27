"""Private single-user gateway. No credentials, media or signed URLs are logged."""
import os
import secrets
import hmac
from google.auth.transport.requests import Request
from google.oauth2.id_token import verify_firebase_token
from fastapi.responses import JSONResponse
import subprocess
import sys
import threading
from pathlib import Path
from urllib.parse import urlsplit

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field


app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=['https://jesusz7x.github.io'],
                   allow_methods=['POST'], allow_headers=['Authorization','Content-Type','X-Clip-Key','X-Clip-Access'])
slot = threading.BoundedSemaphore(1)
HOSTS = {'youtube.com','www.youtube.com','m.youtube.com','youtu.be',
         'facebook.com','www.facebook.com','m.facebook.com','fb.watch',
         'tiktok.com','www.tiktok.com','m.tiktok.com','vm.tiktok.com','vt.tiktok.com'}

class Transfer(StreamingResponse):
    async def __call__(self, scope, receive, send):
        try:
            await super().__call__(scope, receive, send)
        finally:
            self.cleanup()

class Input(BaseModel):
    url: str = Field(min_length=10,max_length=4096)

def approved(url):
    try:
        u = urlsplit(url)
        return (u.scheme=='https' and u.netloc.lower() in HOSTS and
                u.path not in ('','/') and not any(ord(c)<=32 or c=='\\' for c in url))
    except ValueError:
        return False

@app.get('/health')
def health():
    return {'ready': len(os.getenv('CLIP_KEY',''))>=24}

PROJECT = 'cliplisto-movil'

def identity(auth):
    denied=HTTPException(401,'Vuelve a iniciar sesión con Google.')
    if not auth.startswith('Bearer ') or auth.count('.')!=2:
        raise denied
    try:
        claims=verify_firebase_token(auth[7:],Request(),audience=PROJECT)
    except ValueError:
        raise denied
    except Exception:
        raise HTTPException(503,'No se pudo verificar la sesión con Google.')
    uid=claims.get('sub')
    if (not isinstance(uid,str) or not uid or len(uid)>128
        or claims.get('iss')!='https://securetoken.google.com/'+PROJECT
        or claims.get('aud')!=PROJECT or claims.get('email_verified') is not True
        or (claims.get('firebase') or {}).get('sign_in_provider')!='google.com'):
        raise denied
    return uid

def server_key():
    key=os.getenv('CLIP_KEY','').encode()
    if len(key)<24:
        raise HTTPException(503,'Falta configurar la clave del servidor.')
    return key

def permission(uid):
    # A device grant is only accepted alongside a current Firebase Google token.
    return hmac.digest(server_key(),b'cliplisto/video/v1/'+uid.encode(),'sha256').hex()

@app.post('/access')
def access(authorization: str=Header(default=''), x_clip_key: str=Header(default='')):
    if not secrets.compare_digest(x_clip_key.encode(),server_key()):
        raise HTTPException(403,'Comprueba CLIP_KEY en Render.')
    uid=identity(authorization)
    return JSONResponse({'uid':uid,'access':permission(uid)},headers={'Cache-Control':'no-store'})

@app.post('/video')
def video(body: Input, authorization: str=Header(default=''), x_clip_access: str=Header(default='')):
    uid=identity(authorization)
    if not secrets.compare_digest(x_clip_access.encode(),permission(uid).encode()):
        raise HTTPException(403,'Vuelve a guardar el acceso con tu clave de Render.')
    if not approved(body.url):
        raise HTTPException(400,'Enlace no compatible. Usa la URL pública del video.')
    if not slot.acquire(blocking=False):
        raise HTTPException(429,'Ya hay una descarga en curso.')
    proc=None
    timer=None
    def finish():
        if timer: timer.cancel()
        if proc:
            if proc.poll() is None: proc.kill()
            proc.wait()
            proc.stdout.close()
        slot.release()
    try:
        env={k:v for k,v in os.environ.items() if k in ('PATH','LANG','SYSTEMROOT','WINDIR','TEMP','TMP')}
        proc=subprocess.Popen([sys.executable,str(Path(__file__).with_name('extract.py'))],
                              stdin=subprocess.PIPE, stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,env=env)
        timer=threading.Timer(120,proc.kill)
        timer.start()
        proc.stdin.write(body.url.encode())
        proc.stdin.close()
        header=proc.stdout.readline(64)
        timer.cancel()
        if header==b'UNKNOWN\n':
            raise HTTPException(422,'TikTok devolvió un formato que no se pudo verificar. Prueba con el archivo original desde Fotos.')
        if header==b'MARK\n':
            raise HTTPException(422,'Las versiones disponibles están identificadas como descargas con posible marca. Usa el original desde Fotos.')
        if not header.strip().isdigit() or int(header)<1:
            raise HTTPException(422,'No se encontró un MP4 público con audio compatible. Usa el original desde Fotos.')
        size=int(header)
        def chunks():
            left=size
            while left:
                data=proc.stdout.read(min(left,256*1024))
                if not data:
                    raise IOError('Transferencia incompleta')
                left-=len(data)
                yield data
        response=Transfer(chunks(),media_type='video/mp4',
               headers={'Content-Length':str(size),'Cache-Control':'no-store',
                        'Content-Disposition':'attachment; filename="original.mp4"'})
        response.cleanup=finish
        return response
    except BaseException:
        finish()
        raise

from provider import Task, run

@app.post('/ai')
def ai(task: Task, authorization: str=Header(default=''), x_clip_access: str=Header(default='')):
    uid=identity(authorization)
    if not secrets.compare_digest(x_clip_access.encode(),permission(uid).encode()):
        raise HTTPException(403,'Guarda el acceso al servidor en Crear.')
    return JSONResponse(run(task),headers={'Cache-Control':'no-store'})

from tiktok import install
install(app, identity)

@app.post('/social-config')
def social_config(authorization: str=Header(default='')):
    identity(authorization)
    meta = os.getenv('META_APP_ID','').strip()
    return JSONResponse({'meta':meta if meta.isdigit() else ''},headers={'Cache-Control':'no-store'})
