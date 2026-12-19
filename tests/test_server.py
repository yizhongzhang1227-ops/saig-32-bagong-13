import http.client as http
import json, threading, unittest
import server

class Integration(unittest.TestCase):
    def setUp(self):
        server.desk=server.Desk()
        self.sites=[]
        for staff in [False,True]:
            s=server.Server(('127.0.0.1',0),staff)
            threading.Thread(target=s.serve_forever,args=(.01,),daemon=True).start()
            self.sites.append(s)
        self.token=self.call('config')['token']

    def tearDown(self):
        for s in self.sites:
            s.shutdown()
            s.server_close()

    def call(self, name, payload=None, staff=False, status=200, **headers):
        conn=http.HTTPConnection('127.0.0.1', self.sites[staff].server_port, timeout=4)
        h={'Content-Type':'application/json','X-Guest':getattr(self,'token',''),**headers}
        conn.request('POST' if payload is not None else 'GET','/api/'+name,json.dumps(payload) if payload is not None else None, h)
        r=conn.getresponse()
        data=json.loads(r.read())
        conn.close()
        self.assertEqual(r.status,status,data)
        return data

    def test_flow(self):
        a=self.call('ask',dict(text='When was it built?',intent='history'))
        self.assertIn('1910',a['en']['text'])
        self.assertTrue(a['zh']['sources'])
        t=self.call('create',dict(topic='history',lang='en',text='NEVER COPY'))['ticket']
        self.assertNotIn('NEVER COPY',str(self.call('staff',staff=True)))
        self.assertNotIn(self.token,str(t))
        self.assertIsNone(self.call('ticket',**{'X-Guest':'0'*48})['ticket'])
        self.call('staff',dict(id=t['id'],action='accept'),True)
        self.call('message',dict(text='Is the exhibit open?'))
        self.call('staff',dict(id=t['id'],action='reply',text='I will check.'),True)
        self.assertEqual(len(self.call('ticket')['ticket']['messages']),2)
        self.call('staff',dict(id=t['id'],action='close'),True)
        self.assertEqual(self.call('ticket')['ticket']['status'],'closed')
        self.assertEqual(self.call('create',dict(topic='bad value'))['ticket']['topic'],'general')
        self.assertEqual(self.call('cancel',{})['ticket']['status'],'cancelled')

    def test_boundaries(self):
        self.call('staff',status=404)
        self.call('config',staff=True,status=404)
        self.call('create',{},status=403,Origin='https://invalid.example')
        self.call('staff',staff=True,status=403,Host='invalid.example')
        self.call('create',{},status=400,**{'X-Guest':''})
        self.call('ask',dict(text='护照 E00000000'),status=400)
        self.call('ask',dict(text='hello',intent='invent'),status=400)
        self.call('ask',dict(text='*'*501),status=400)
        self.assertEqual([],self.call('staff',staff=True)['tickets'])

    def test_lan_offline(self):
        # Bind to the loopback test socket but simulate the secondary listener.
        self.sites[0].server_address=('192.168.0.99',self.sites[0].server_port)
        h={'Host':'192.168.0.99:%s' % self.sites[0].server_port}
        self.assertEqual(self.call('config',**h)['mode'],'')
        self.call('ask',dict(text='Tell me a story',ai=True),status=403,**h)
        self.assertIn('1910',self.call('ask',dict(text='History'),**h)['zh']['text'])

    def test_live_upgrade(self):
        orig = self.call('create',{'lang':'zh','topic':'service'})['ticket']
        legacy=self.sites[0]
        new=server.Server(('127.0.0.1',0),queue_port=legacy.server_port)
        threading.Thread(target=new.serve_forever,args=(.01,),daemon=True).start()
        self.sites.append(legacy)
        self.sites[0]=new
        self.token=self.call('config')['token']
        self.assertIsNone(self.call('ticket')['ticket'])
        second=self.call('create',{'lang':'en','topic':'service','text':'ignored'})['ticket']
        self.assertNotEqual(second['id'],orig['id'])
        self.call('message',{'text':'Towels please.'})
        queue=self.call('staff',staff=True)['tickets']
        self.assertEqual(len(queue),2)
        self.assertNotIn('ignored',str(queue))
        self.call('staff',{'id':second['id'],'action':'reply','text':'I will check.'},True)
        self.assertEqual(self.call('ticket')['ticket']['messages'][-1]['text'],'I will check.')
        self.assertEqual(self.call('cancel',{})['ticket']['status'],'cancelled')
        self.assertEqual(self.call('staff',staff=True)['tickets'][0],orig)
