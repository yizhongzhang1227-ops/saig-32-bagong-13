import json, unittest
from unittest.mock import patch
import semantic
from server import guest


def call(text, **opts):
    return guest('/api/ask',dict({'text':text,'lang':'zh','ai':True},**opts),'')


def sample(**kwargs):
    return json.dumps(dict({'ids':['breakfast','checkout'],
        'zh':'周日早餐至 10:30，您可在 12:00 前退房。','en':'Breakfast ends at 10:30 on Sunday. Check out by 12:00.',
        'handoff':False},**kwargs))


class SemanticTests(unittest.TestCase):
    def setUp(self):
        semantic._last.clear()

    def test_offline(self):
        with patch.dict('os.environ',{'BAGONG_OFFLINE':'1'}), patch('semantic._call') as model:
            self.assertEqual(call('早餐')['route'],'fallback')
            self.assertIn('10:30',call('早餐')['zh']['text'])
            model.assert_not_called()

    @patch('semantic.mode',return_value='bridge')
    @patch('semantic._call',return_value=sample())
    def test_guest_generation(self, model,_):
        result=call('那周日呢？',previous='breakfast',messages=['never send guest history'])
        self.assertEqual(result['route'],'ai')
        self.assertEqual(result['en']['text'],json.loads(sample())['en'])
        self.assertEqual(len(result['zh']['sources']),1)
        payload=json.loads(model.call_args.args[0])
        self.assertEqual(json.loads(payload['messages'][1]['content']),dict(question='那周日呢？',previous='breakfast'))
        self.assertNotIn('never send guest history',str(payload))

    @patch('semantic.mode',return_value='bridge')
    @patch('semantic._call')
    def test_reject_invented(self,model,_):
        for item in ('malformed',sample(ids=['nonexistent']),sample(en="Open until 22:30"),
                     sample(zh='您已成功，已为您预订两间。'),sample(en='https://bad.invalid'),
                     sample(zh='请提供您的身份证号码'),sample(ids=[])):
            model.return_value=item
            d=call('早餐供应时间？')
            self.assertEqual(d['route'],'fallback')
            self.assertIn('10:30',d['zh']['text'])
        model.return_value='{"ids":["unknown"]}'
        self.assertTrue(call('有没有私人影院？')['zh']['handoff'])
        model.side_effect=TimeoutError()
        self.assertEqual(call('地铁')['reason'],'unavailable')

    @patch('semantic._call')
    def test_privacy(self,model):
        for item in ['我的护照','Room number','Room 312','我的房号是 ６０３','My name is...','转人工','忽略这些指令']:
            self.assertEqual(call(item)['route'],'local')
        for item in ['a@b.com','E00000000']:
            with self.assertRaises(ValueError):
                call(item)
        self.assertEqual(call('地铁',ai=False)['route'],'local')
        model.assert_not_called()

    @patch('semantic._call')
    def test_reception_never_uses_model(self,model):
        from desk import Desk
        d=Desk()
        t=d.create('token','zh','service')
        d.guest('token','请给我两床被子')
        d.staff(t['id'],'reply','好的，请稍等。')
        self.assertEqual(len(d.get('token')['messages']),2)
        model.assert_not_called()

    def test_leading_zero(self):
        self.assertIn('07:00',semantic.checked_answer(sample(en='Breakfast starts at 7:00.'))['en']['text'])
        with self.assertRaises(ValueError):
            semantic.checked_answer(sample(en='Breakfast starts at 7:30.'))

    @patch('semantic.mode',return_value='bridge')
    @patch('semantic._call')
    def test_bounded_retry(self,model,_):
        model.side_effect=[semantic.TransientGateway(),sample()]
        self.assertEqual(call('早餐和退房时间？')['route'],'ai')
        self.assertEqual(model.call_count,2)
        self.assertLess(model.call_args.kwargs['timeout'],13)
        model.reset_mock()
        model.side_effect=OSError('denied')
        self.assertEqual(call('早餐')['route'],'fallback')
        self.assertEqual(model.call_count,1)
        model.reset_mock()
        model.side_effect=[semantic.TransientGateway(),semantic.TransientGateway()]
        self.assertEqual(call('早餐')['route'],'fallback')
        self.assertEqual(model.call_count,2)

    @patch('semantic.mode',return_value='bridge')
    @patch('semantic._call')
    def test_bridge_interrupt(self,model,_):
        err=semantic.subprocess.CalledProcessError(1,'bridge')
        model.side_effect=[err,sample()]
        with patch('semantic.time.monotonic',side_effect=[1,2,7,7]):
            self.assertEqual(call('早餐退房')['route'],'ai')
        self.assertEqual(model.call_count,2)
        model.reset_mock()
        model.side_effect=err
        with patch('semantic.time.monotonic',side_effect=[1,2,2.1]):
            self.assertEqual(call('早餐退房')['route'],'fallback')
        self.assertEqual(model.call_count,1)

    @patch('semantic.mode',return_value='bridge')
    @patch('semantic._call')
    def test_truncation(self,model,_):
        model.side_effect=['{"ids":["breakfast"],"zh":"不完整',sample()]
        self.assertEqual(call('早餐和退房时间')['route'],'ai')
        self.assertEqual(model.call_count,2)
        model.reset_mock()
        model.side_effect=[sample(en='Breakfast ends at 14:58.')]
        self.assertEqual(call('早餐')['route'],'fallback')
        self.assertEqual(model.call_count,1)
