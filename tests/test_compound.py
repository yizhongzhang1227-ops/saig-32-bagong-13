import json
from unittest import TestCase
import semantic, knowledge


class Compound(TestCase):
    def test_missing_checkin_reference(self):
        q="我周六上午十点一刻才到，还赶得上早餐吗？没到入住时间，行李能先放这儿吗？"
        topics=knowledge.match_topics(q)
        self.assertEqual(topics,['breakfast','checkin','luggage'])
        raw=json.dumps(dict(ids=['breakfast','luggage'],
            zh='周六早餐供应到 10:30，15:00 入住前可以先免费寄存行李。',
            en='Saturday breakfast ends at 10:30. You can leave your luggage before check-in at 15:00.'))
        self.assertTrue(semantic.checked_answer(raw,topics)['zh']['sources'])
        with self.assertRaisesRegex(ValueError,'unsupported_number'):
            semantic.checked_answer(raw,('breakfast','luggage'))
        with self.assertRaisesRegex(ValueError,'unsupported_number'):
            semantic.checked_answer(raw.replace('15:00','16:00'),topics)

    def test_breakfast_with_second_question(self):
        for q in ['明早几点吃早餐几点退房','When is breakfast and how late can I check out?']:
            reply=knowledge.answer(q,'en')
            for value in ['07:00','12:00']:
                self.assertIn(value,reply['text'])

    def test_unrelated_numbers(self):
        for number in ['16:35','12345','144']:
            with self.assertRaises(ValueError):
                semantic.checked_answer(json.dumps(dict(ids=['luggage'],zh='寄存到'+number,en='Until '+number)),['luggage','checkin'])
