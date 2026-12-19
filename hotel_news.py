"""Property-only example copy based on the bistro, exhibition and breakfast listing."""
from pathlib import Path
import os
from bulletin import Bulletin

SEED = [
    dict(id='supper',kind='offer',topic='dining',live=True,stamp='2026-12-18',
         zh='巴公小酒馆的冬日晚餐',en='A winter dinner at Le Marchand',
         bodyZh='木箱里摆满了面包，餐桌上有烤肉、水果和焦糖布丁。别急着离席，甜品台上还有一棵用草莓堆成的圣诞树。想在巴公邸吃顿晚餐？可以先向前台问问今晚的菜单和余位。',
         bodyEn='At Le Marchand, bread filled an open wooden case and dinner brought roast meats, fresh fruit and caramelised custard. The surprise at the dessert table was a Christmas tree made of strawberries. Ask reception about tonight’s menu and availability.'),

    dict(id='bistro', kind='offer',topic='dining',live=True,stamp='2026-12-19',
         zh='巴公小酒馆，落座中庭花园',en='A table in the garden at Le Marchand',
         bodyZh='想在红砖楼里慢慢吃顿饭？巴公小酒馆有法式风格的室内餐区，也有小巴公中庭的花园座位。喜欢靠近绿意的餐桌，可以先向前台询问当天的开放时间和余位。',
         bodyEn='For a leisurely meal, choose between the French-inspired dining room and the leafy courtyard at Le Marchand. Ask reception about today’s opening hours and the availability of outdoor tables.'),
    dict(id='museum',kind='event',topic='tea',live=True,stamp='2026-12-19',
         zh='从一把茶刀读懂万里茶道',en='A tea knife and the story of the Tea Road',
         bodyZh='在酒店一楼的万里茶道展览馆，看看青砖茶模具、茶刀和天平秤。沿着这些老物件，听一听汉口茶港与巴公房子的故事。参观前请向前台确认开放时段及预约方式。',
         bodyEn='Visit the Tea Road exhibition on the ground floor. Brick-tea moulds, tea knives and balance scales trace the story of Hankou’s tea port and this building. Check visiting hours and reservation arrangements with reception first.'),
    dict(id='weekend',kind='notice',topic='breakfast',live=True,stamp='2026-12-19',
         zh='周末早餐，慢享到十点半',en='A slower start on weekends',
         bodyZh='周六和周日，早餐供应时间为 07:00–10:30，工作日为 07:00–10:00。中西式单点，您可以按喜好选择。请查看订单是否含早，用餐地点与当日安排以酒店确认为准。',
         bodyEn='Breakfast is served from 07:00 to 10:30 on weekends and 07:00 to 10:00 on weekdays, with Chinese and Western dishes à la carte. Check your booking for breakfast inclusion and confirm the venue with reception.')
]

def open_news():
    root=os.getenv('BAGONG_NEWS_DIR') or Path.home()/'Library'/'Application Support'/'SAIG-Bagong32'/'hotel-content'
    return Bulletin(Path(root)/'hotel-news.json', SEED)
