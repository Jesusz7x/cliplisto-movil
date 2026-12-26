"""Isolated worker. Only progressive MP4s, with no post-processing."""
import ipaddress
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

def choose(info,tiktok):
    candidates=[]
    marked=False
    for f in info.get('formats',[]):
        if (f.get('ext')!='mp4' or f.get('protocol')!='https'
            or f.get('has_drm') or f.get('acodec')=='none' or f.get('vcodec')=='none'
            or urlsplit(f.get('url','')).scheme!='https'):
            continue
        if ('watermark' in (f.get('format_note') or '').lower() or
           (tiktok and not str(f.get('format_id','')).startswith('play'))):
            marked=True
            continue
        candidates.append(f)
    return (candidates[-1] if candidates else None),marked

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
        f,marked=choose(info,'tiktok' in urlsplit(url).hostname)
        if not f:
            if marked: print('MARK',flush=True)
            return
        with ydl.urlopen(Request(f['url'],headers=f.get('http_headers') or {})) as response:
            length=int(response.headers.get('Content-Length',0))
            if response.status!=200 or not length: return
            initial=response.read(32)
            if b'ftyp' not in initial: return
            print(length,flush=True)
            sys.stdout.buffer.write(initial)
            while data:=response.read(256*1024):
                sys.stdout.buffer.write(data)
if __name__=='__main__':
    main()
