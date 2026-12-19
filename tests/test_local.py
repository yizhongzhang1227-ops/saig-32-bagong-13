from unittest import TestCase
from knowledge import answer

class LocalQuestions(TestCase):
    def test_other_phrasings(self):
        for topic, q in [('service','能给我两瓶水吗'),('service','Can someone send up another duvet?'),
                         ('localfood','附近哪儿能过早？'),('localfood','Where can I get a local breakfast?'),
                         ('history','谁是巴公？'),('history','这是哪个国家的人盖的？'),
                         ('early','I will be there at eight in the morning. Can I get my room then?'),
                         ('desk','Do you have a number I can call?'),('transfer','有接机服务吗？'),
                         ('breakfast','周日几点收餐？'),('international','我是外国人，可以入住吗？'),
                         ('taxi','能帮我叫个车吗'),('unknown','Is the minibar free?')]:
            with self.subTest(q=q):
                self.assertEqual(topic,answer(q)['id'])

    def test_arrival_details(self):
        for q, expected in [('入住退房时间？','checkin'),('Do you take a deposit?','deposit'),
                            ('My room is too cold. The heating is not working','service'),
                            ('I need somewhere to stash my backpack until dinner.', 'luggage')]:
            self.assertEqual(answer(q)['id'],expected)
        self.assertIn('1901',answer('这房子哪年动工？')['text'])
        self.assertIn('1910',answer('这房子哪年动工？')['text'])
        self.assertIn('15:00',answer('入住退房时间？')['text'])

    def test_phone(self):
        for q in ('前台的电话号码是多少？我想打过去问问。','想打电话过去咨询'):
            a=answer(q)
            self.assertIn('027-59325588',a['text'])
            self.assertNotIn('1910',a['text'])
        self.assertIn('5932 5588',answer('Can I call reception?', 'en')['text'])
