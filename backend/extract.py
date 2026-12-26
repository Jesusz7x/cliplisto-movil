"""Isolated worker. Only progressive MP4s, with no post-processing."""
import ipaddress
import re
import socket
import sys
from urllib.parse import urlsplit

def public_only():
    resolver=socket.getaddrinfo
    def resolve(*args,**kwargs):
        results=resolver(*args,**kwargs)
        for item in results:
            address=ipaddress.ip_address(item[4][0].split('%')[0])
            if not address.is_global or address.is_multicast:
                raise OSError('Not a public destination')
        return results
    socket.getaddrinfo=resolve

def options(info,tiktok):
    candidates=[]
    marked=False
    unknown=False
    for f in info.get('formats',[]):
        if (f.get('ext')!='mp4' or f.get('protocol')!='https'
            or f.get('has_drm') or f.get('acodec')=='none' or f.get('vcodec')=='none'
            or urlsplit(f.get('url','')).scheme!='https'):
            continue
        name=str(f.get('format_id','')).lower()
        note=(f.get('format_note') or '').lower()
        if 'watermark' in note or f.get('has_watermark') or (tiktok and name.startswith('download')):
            marked=True
            continue
        if 'unplayable' in note or f.get('vcodec')=='bytevc2':
            continue
        # TikTok web PlayAddr entries are often named by codec, resolution and bitrate.
        if tiktok and not re.fullmatch(
                r'(?:play(?:_addr(?:_h264|_bytevc1)?)?|(?:h264|h265|bytevc1|avc1)_\d+p_\d+)(?:-\d+)?',name):
            unknown=True
            continue
        candidates.append(f)
    candidates.reverse()
    if tiktok:
        candidates.sort(key=lambda f:f.get('vcodec') not in ('h264','avc1'))
    return candidates,marked,unknown

def choose(info,tiktok):
    variants,marked,_=options(info,tiktok)
    return (variants[0] if variants else None),marked

def stream(ydl,variants,out):
    from yt_dlp.networking import Request
    for f in variants[:5]:
        started=False
        try:
            with ydl.urlopen(Request(f['url'],headers=f.get('http_headers') or {})) as response:
                length=int(response.headers.get('Content-Length',0))
                if response.status!=200 or length<=0: continue
                initial=response.read(32)
                if b'ftyp' not in initial: continue
                started=True
                out.write(str(length).encode()+b'\n')
                out.write(initial)
                out.flush()
                while data:=response.read(256*1024):
                    out.write(data)
                return
        except Exception:
            # Never concatenate a second video onto a partial transfer.
            if started: raise

def main():
    public_only()
    from yt_dlp import YoutubeDL
    from yt_dlp.networking import Request
    url=sys.stdin.buffer.read(4097).decode()
    opts={'quiet':True,'no_warnings':True,'noprogress':True,'noplaylist':True,
          'proxy':'','socket_timeout':25,'retries':1,'extractor_retries':1,
          'cachedir':False,'playlistend':1,'skip_download':True,
          'allowed_extractors':['youtube','youtube:truncated_url','tiktok','vm.tiktok','facebook','facebook:reel','facebookredirecturl']}
    with YoutubeDL(opts) as ydl:
        target=urlsplit(url)
        if target.hostname=='fb.watch' or (target.hostname.endswith('facebook.com') and target.path.startswith('/share/')):
            with ydl.urlopen(Request(url)) as page:
                dest=urlsplit(page.url)
                if dest.scheme!='https' or dest.hostname not in {'facebook.com','www.facebook.com','m.facebook.com'}:
                    return
                url=page.url
        info=ydl.extract_info(url,download=False)
        if info.get('_type','video')!='video' or info.get('is_live'):
            return
        variants,marked,unknown=options(info,'tiktok' in urlsplit(url).hostname)
        if not variants:
            if unknown: print('UNKNOWN',flush=True)
            elif marked: print('MARK',flush=True)
            return
        stream(ydl,variants,sys.stdout.buffer)
if __name__=='__main__':
    main()
