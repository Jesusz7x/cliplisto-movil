import os
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app, permission

def test_ai():
    client=TestClient(app)
    with patch.dict(os.environ,CLIP_KEY='a'*32,OPENAI_API_KEY=''),patch('app.identity',return_value='one'),patch('provider.invoke') as api:
        task={'kind':'check'}
        assert client.post('/ai',json=task).status_code==403
        headers={'X-Clip-Access':permission('one')}
        def post(**body):
            return client.post('/ai',json=body,headers=headers)
        assert post(kind='check').status_code==503
        os.environ['OPENAI_API_KEY']='simulation'
        assert post(kind='check').json()['configured']
        api.assert_not_called()
        api.return_value={'output':[{'content':[{'type':'output_text','text':'hola'}]}]}
        assert post(kind='text',prompt='hola').json()=={'text':'hola'}
        assert api.call_args.kwargs['json']['store'] is False
        api.return_value={'data':[{'b64_json':'abc'}]}
        assert post(kind='cover',frames=['/9g=']).json()['image']=='abc'
        api.return_value={'segments':[{'text':'hola','start':0,'end':1}]}
        assert post(kind='speech',audio='UklGRg==').json()['segments'][0]['text']=='hola'
