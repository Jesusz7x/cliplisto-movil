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
    with patch.dict(os.environ,CLIP_KEY='a'*32),patch('app.subprocess.Popen') as proc:
        params={'json':{'url':'https://youtu.be/AAAAAAAAAAA'}}
        assert client.post('/video',**params).status_code==401
        proc.assert_not_called()
        params['headers']={'Authorization':'Bearer '+'a'*32}
        for data in [b'MARK\n',b'5\n12345',b'5\n12345']:
            proc.return_value.stdin=io.BytesIO()
            proc.return_value.stdout=io.BytesIO(data)
            result=client.post('/video',**params)
            if data.startswith(b'MARK'):
                assert result.status_code==422
            else:
                assert result.content==b'12345'
