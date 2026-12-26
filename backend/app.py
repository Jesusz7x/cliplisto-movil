"""Private single-user gateway. No credentials, media or signed URLs are logged."""
import os
import secrets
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
                   allow_methods=['POST'], allow_headers=['Authorization','Content-Type'])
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

@app.post('/video')
def video(body: Input, authorization: str = Header(default='')):
    key=os.getenv('CLIP_KEY','')
    if len(key)<24 or not secrets.compare_digest(authorization.encode(),('Bearer '+key).encode()):
        raise HTTPException(401,'Comprueba la clave privada del servidor.')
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
        if header==b'MARK\n':
            raise HTTPException(422,'Solo se detectaron variantes con marca o sin verificar. Descarga cancelada.')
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
