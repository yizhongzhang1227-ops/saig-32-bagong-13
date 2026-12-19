import json,unittest
from unittest.mock import patch
from server import guest

def ask(q,prior=None,ai=False,lang='zh',**kw):
    prev=prior or {}
    payload=dict(text=q,previous=prev.get('zh',{}).get('id',''),context=prev.get('context',{}),lang=lang,ai=ai)
    payload.update(kw)
    return guest('/api/ask',payload,'')

SAT='我周六上午十点一刻才到，还赶得上早餐吗？没到入住时间，行李能先放这儿吗？'
MON='And if I come down at the same time on a Monday instead, will breakfast still be served?'


class Timeline(unittest.TestCase):
    def test_guest_scenario_offline(self):
        sat=ask(SAT)
        self.assertEqual(sat['context'],{'day':'sat','time':'10:15'})
        for word in ['赶得上','10:30','10:15','免费','寄存','15:00']:
            self.assertIn(word,sat['zh']['text'])
        mon=ask(MON,sat,lang='en')
        self.assertIn('No. On Monday',mon['en']['text'])
        self.assertIn('10:15 is too late',mon['en']['text'])
        self.assertEqual(mon['context'],{'day':'mon','time':'10:15'})
        self.assertIn('赶不上',ask('那周一呢？',sat)['zh']['text'])
        self.assertIn('赶得上',ask('改成九点半呢？',mon)['zh']['text'])
        self.assertIn('09:30',ask('改成九点半呢？',mon)['zh']['text'])

    def test_switch_and_boundaries(self):
        first=ask(SAT)
        airport=ask('从酒店去机场，地铁在哪里换乘？',first)
        self.assertEqual(airport['context'],{})
        self.assertTrue(airport['zh']['text'].startswith('去天河机场'))
        self.assertNotIn('10:15',ask('那周一呢？',airport)['zh']['text'])
        for q in ['周一超市在哪','我周一要开会','这个房子的历史','证件是否需要当面交？']:
            self.assertEqual(ask(q,first)['context'],{},q)
        self.assertIn('还没开餐',ask('周一06:59能吃早餐吗')['zh']['text'])
        self.assertIn('正好',ask('周一10:00吃早餐')['zh']['text'])
        self.assertIn('正好',ask('周六10:30吃早餐')['zh']['text'])
        self.assertIn('赶得上',ask('周末07:00吃早餐')['zh']['text'])
        self.assertNotIn('10:15',ask('早餐到十点，我十点半到还能吃吗？',first)['zh']['text'])
        self.assertNotIn('day',ask('周一和周六10点一刻去吃早餐？',first)['context'])

    @patch('semantic.mode',return_value='bridge')
    @patch('semantic._call')
    def test_local_context_only(self,model,_):
        model.return_value=json.dumps(dict(ids=['breakfast'],zh='请确认是否含早。',en='Check your breakfast plan.'))
        sat=ask(SAT)
        mon=ask(MON,sat,ai=True)
        self.assertEqual(mon['route'],'ai')
        self.assertIn('10:15 is too late',mon['en']['text'])
        payload=json.loads(model.call_args.args[0])
        message=json.loads(payload['messages'][1]['content'])
        self.assertEqual(message,{'previous':'breakfast','question':MON})
        self.assertNotIn('10:15',str(payload))
        self.assertNotIn(SAT,str(payload))
        self.assertEqual(ask('周一早餐呢？',previous='breakfast',context={'day':'other','time':'99:86','message':'private'})['context'],{'day':'mon'})
        model.side_effect=TimeoutError()
        missed=ask(MON,sat,ai=True)
        self.assertEqual(missed['route'],'fallback')
        self.assertIn('10:15 is too late',missed['en']['text'])

    @patch('semantic.generate')
    def test_local_preview_never_calls_model(self,model):
        r=guest('/api/preview',dict(text=SAT,lang='zh',ai=True),'')
        self.assertTrue(r['show'])
        self.assertIn('10:15',r['zh']['text'])
        self.assertIn('免费寄存',r['zh']['text'])
        follow=guest('/api/preview',dict(text=MON,lang='en',previous='breakfast',context=r['context'],ai=True),'')
        self.assertTrue(follow['show'])
        self.assertIn('10:15 is too late',follow['en']['text'])
        self.assertFalse(guest('/api/preview',dict(text='转前台',ai=True),'')['show'])
        model.assert_not_called()
