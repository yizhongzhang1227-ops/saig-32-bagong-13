"""Guest time expressions must not turn identity numbers into context."""
import unittest

from timeparse import parse_day, parse_time


class LocalTime(unittest.TestCase):
    def test_real_pair(self):
        first = '我周六上午十点一刻才到，还赶得上早餐吗？没到入住时间，行李能先放这儿吗？'
        second = 'And if I come down at the same time on a Monday instead, will breakfast still be served?'
        self.assertEqual((parse_day(first), parse_time(first)), ('sat', '10:15'))
        self.assertEqual((parse_day(second), parse_time(second)), ('mon', None))

    def test_clocks(self):
        cases = {
            '10:15': ('周六十点一刻', '星期天10点15分', '上午十时十五分', '十点十五', '星期六10:15到一楼，来得及吗？',
                      '１０：１５', '10.15am', '10:15 a.m.', 'a quarter past ten',
                      'ten fifteen', 'quarter after 10', '10:15 and 十点一刻'),
            '10:30': ('十点半', '10点三十分', 'half past ten', 'ten thirty'),
            '09:30': ('half past nine', '九时三十', '09:30'),
            '10:45': ('十点三刻', 'quarter to eleven', 'ten forty-five'),
            '12:00': ('noon', '12:00 p.m.', '正午', '中午十二点'),
            '00:15': ('半夜十二点一刻',),
            '00:00': ('midnight', '12am', '凌晨十二点', '午夜'),
            '14:05': ('下午两点零五分', '2:05 pm', 'two oh five in the afternoon'),
            '21:00': ('晚上九点', "nine o’clock in the evening", '9PM'),
            '23:45': ('23:45', '11:45pm', '晚上十一点四十五分'),
        }
        for expected, prompts in cases.items():
            for q in prompts:
                with self.subTest(q=q):
                    self.assertEqual(parse_time(q), expected)

    def test_time_negative(self):
        for q in (None, '', '同一时间', '那周末呢', '过一小时，多久？', '十点还是十一点',
                  '周一 10:15 或 11:30', '09:00–11:00', '10:30 or noon', '9至10点',
                  '1910年建造的公寓', '护照 E00000000', '13800000000', '888房',
                  '15 minutes', 'two hours', 'about fifteen minutes', '二十五点',
                  '08:90','24:00', '12:60', '上午十点65分', 'Room 315',
                  '点餐', '点心', '十分钟', '订一间', '3.14', '晚一点可以吗',
                  '我需要一点时间', '早餐早一点', '10:15 or 11', '10 or 11:00 am',
                  '十点或十一点', '午夜或正午', 'ten fifteen minutes'):
            with self.subTest(q=q):
                self.assertIsNone(parse_time(q))

    def test_days(self):
        for i, (cn, en, short) in enumerate(zip('一二三四五六日',
                ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
                ('mon','tue','wed','thu','fri','sat','sun')), 1):
            for s in ['周'+cn, '星期'+cn, '星期'+str(i), '礼拜'+cn, en, en+'s', short+'.']:
                with self.subTest(s=s):
                    self.assertEqual(parse_day(s),short)
        for q, e in [('星期天','sun'), ('周一至周五', 'weekday'), ('周末','weekend'),
                     ('周六日','weekend'), ('Weekends', 'weekend'), ('weekday', 'weekday'),
                     ('工作日','weekday'), ('双休日', 'weekend'), ('Monday or Friday',None),
                     ('上午十点',None), ('monument',None), ('明天',None)]:
            self.assertEqual(parse_day(q),e)


if __name__ == '__main__':
    unittest.main()
