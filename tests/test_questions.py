"""Replay the independent 20 questions through the guest API, without a model."""
import json, unittest
from pathlib import Path
from server import guest

QUESTIONS=json.loads(Path(__file__).with_name("guest20.json").read_text())
EXPECTED=[
    ('checkin','15:00'), ('late','12:00','前台'), ('breakfast','10:30'), ('luggage','免费'),
    ('gym','健身房'), ('taxi','洞庭街 73 号'), ('nearby','黎黄陂路'), ('history','1910','巴诺夫'),
    ('architecture','三角形'), ('desk','转前台'), ('arrival','24 hours'), ('breakfast','07:00'),
    ('pets','pets aren’t allowed'), ('wifi','Wi-Fi'), ('metro','Dazhi Road'), ('airport','taxi','Tianhe'),
    ('river','riverfront'), ('history','apartment','1910'), ('tea','tea merchants'), ('desk','Front desk')
]


class GuestQuestions(unittest.TestCase):
    def test_20(self):
        self.assertEqual(len(QUESTIONS),20)
        for i,(q,(topic,*points)) in enumerate(zip(QUESTIONS,EXPECTED),1):
            with self.subTest(i=i):
                r=guest('/api/ask',{'text':q['q'],'lang':q['lang']},'')
                self.assertEqual(r['route'],'local')
                a=r[q['lang']]
                self.assertEqual(a['id'],topic)
                for point in points:
                    self.assertIn(point,a['text'])
                if topic in ('history','tea','architecture'):
                    self.assertTrue(a['sources'])
                if topic=='desk':
                    self.assertTrue(a['handoff'])
