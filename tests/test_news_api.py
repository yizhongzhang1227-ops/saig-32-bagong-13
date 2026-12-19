import json,threading,http.client,tempfile,unittest
from pathlib import Path
import server, hotel_news
from bulletin import Bulletin

class NewsAPI(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.original=server.bulletins
        server.bulletins=Bulletin(Path(self.tmp.name)/'queue.json',hotel_news.SEED)
        self.app=[server.Server(('127.0.0.1',0),flag) for flag in (False,True)]
        for s in self.app:
            threading.Thread(target=s.serve_forever,args=(.01,),daemon=True).start()

    def tearDown(self):
        for app in self.app:app.shutdown();app.server_close()
        server.bulletins=self.original
        self.tmp.cleanup()

    def req(self,staff=False,data=None,status=200,origin=''):
        c=http.client.HTTPConnection('127.0.0.1',self.app[staff].server_port,timeout=2)
        h={'Content-Type':'application/json'}
        if origin:h['Origin']=origin
        c.request('POST' if data else 'GET','/api/news',json.dumps(data,ensure_ascii=False).encode() if data else None,h)
        resp=c.getresponse()
        body=json.loads(resp.read())
        c.close()
        self.assertEqual(resp.status,status,body)
        return body.get('items',[])

    def test_draft_visibility_and_withdraw(self):
        self.assertEqual(len(self.req()),4)
        a=dict(self.req(True)[0],zh='本店花园开放提醒',live=False)
        self.req(False,a,403)
        self.req(True,a,403,'https://invalid.example')
        current=self.req(True,a)[0]
        self.assertEqual(len(self.req()),3)
        self.req(True,a,409)
        live=self.req(True,dict(current,live=True))[0]
        self.assertEqual(self.req()[0]['zh'],a['zh'])
        self.req(True,dict(live,live=False))
        self.assertNotIn(a['zh'],str(self.req()))
    def test_external_links(self):
        row=self.req(True)[0]
        self.req(True,dict(row,bodyEn='https://example.invalid/'),400)
        self.req(True,dict(row,bodyZh='请登记身份证号'),400)
        self.assertEqual(row,self.req()[0])
