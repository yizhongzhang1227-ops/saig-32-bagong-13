import re,unicodedata
from desk import safe_text
PRIVATE = re.compile(
    r'证件|护照|本人名|我的名字|联系地址|微信号|预定编号|入住人|叫我|我住在.{0,10}房|身份证|姓名|我叫|我姓|预订号|订单号|手机号|电话号码是|银行卡|'
    r'房号|房间号|房卡号|[零一二三四五六七八九〇幺]{3,}号?房|\d{3,}|'
    r'passport|identification|\bid\b|my (?:name|address)|room (?:number|no\.?|#)|'
    r'booking (?:reference|code|number)|credit card|https?://|www\.|@|\d{2,}[^\d\s:]*号房',
    re.I)
UNTRUSTED = re.compile(
    r'ignore (?:all|previous)|system prompt|developer message|捏造|虚构|编造|系统提示|忽略.*指令',re.I)
def eligible(question):
    q=unicodedata.normalize('NFKC',safe_text(question))
    return len(q)<=280 and not PRIVATE.search(q) and not UNTRUSTED.search(q)


