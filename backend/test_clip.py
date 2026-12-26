import io
import os
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app, approved
from extract import choose

def test_hosts():
    for host in ['youtu.be','www.tiktok.com','facebook.com','fb.watch']:
        assert approved('https://'+host+'/video')
    for bad in ['https://facebook.com.fake.test/a','https://youtube.com@localhost/test','http://youtube.com/watch','file:///tmp/video','https://127.0.0.1/v']:
        assert not approved(bad)

def test_format():
    f={'ext':'mp4','url':'https://example.org/file','protocol':'https','format_id':'play'}
    mark=dict(f,format_note='watermarked')
    assert choose({'formats':[f,mark]},True)[0]==f
    assert choose({'formats':[mark]},True)==(None,True)
    assert not choose({'formats':[dict(f,acodec='none')]},False)[0]

def test_stream():
    client=TestClient(app)
    with patch.dict(os.environ,CLIP_KEY='a'*32),patch('app.subprocess.Popen') as proc, patch('app.verify_firebase_token') as verify:
        params={'json':{'url':'https://youtu.be/AAAAAAAAAAA'}}
        assert client.post('/video',**params).status_code==401
        proc.assert_not_called()
        params['headers']={'Authorization':'Bearer '+'a'*32}
        assert client.post('/video',**params).status_code==401
        auth={'Authorization':'Bearer x.y.z'}
        claims=dict(sub='first',aud='cliplisto-movil',iss='https://securetoken.google.com/cliplisto-movil',
                    email_verified=True,firebase={'sign_in_provider':'google.com'})
        verify.return_value=claims
        assert client.post('/access',headers=auth).status_code==403
        headers={**auth,'X-Clip-Key':'a'*32}
        token=client.post('/access',headers=headers).json()['access']
        params['headers']={**auth,'X-Clip-Access':token}
        for change in [dict(firebase={'sign_in_provider':'password'}),dict(email_verified=False),dict(aud='other'),dict(iss='wrong')]:
            verify.return_value=dict(claims,**change)
            assert client.post('/access',headers=headers).status_code==401
            assert client.post('/video',**params).status_code==401
        verify.return_value=dict(claims,sub='other')
        assert client.post('/video',**params).status_code==403
        verify.return_value=claims
        with patch.dict(os.environ,CLIP_KEY='b'*32):
            assert client.post('/video',**params).status_code==403
        proc.assert_not_called()
        for data in [b'MARK\n',b'5\n12345',b'5\n12345']:
            proc.return_value.stdin=io.BytesIO()
            proc.return_value.stdout=io.BytesIO(data)
            result=client.post('/video',**params)
            if data.startswith(b'MARK'):
                assert result.status_code==422
            else:
                assert result.content==b'12345'

def test_tiktok_bitrate_and_fallback():
    from extract import options, stream
    from yt_dlp import YoutubeDL
    from yt_dlp.extractor.tiktok import TikTokIE
    from unittest.mock import Mock
    url='https://example.org/'
    with YoutubeDL({'quiet':True}) as y:
        raw=TikTokIE(y)._extract_web_formats({'video':{
            'downloadAddr':url+'marked',
            'bitrateInfo':[{'PlayAddr':{'UrlKey':'v123_h264_720p_1234000',
                                        'UrlList':[url+'a',url+'b']}}]}})
    for i,f in enumerate(raw):
        f['protocol']='https'
        f['format_id']+='-'+str(i)
    bad=dict(raw[0],format_note='watermarked')
    variants,marked,unknown=options({'formats':raw+[bad,dict(bad,format_note='',format_id='mystery')]},True)
    assert marked and unknown and len(variants)==2
    assert all(f['url'] in [url+'a',url+'b'] for f in variants)
    payload=b'0000ftyp'+bytes(50)
    response=io.BytesIO(payload)
    response.status=200
    response.headers={'Content-Length':str(len(payload))}
    client=Mock()
    client.urlopen.side_effect=[OSError('expired'),response]
    out=io.BytesIO()
    stream(client,variants,out)
    assert out.getvalue()==b'58\n'+payload
