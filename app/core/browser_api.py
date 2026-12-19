"""Browser adapter of the 1.3 guest and front desk API. No external requests."""
import re,secrets,knowledge,semantic,concierge,hotel_news
from desk import Desk,safe_text
LANGS=('zh','en')
desk=Desk()
bulletins=hotel_news.open_news()
def guest(path, data, token):
    lang = data.get('lang','zh')
    if lang not in LANGS:
        raise ValueError('bad_language')
    ids = {t['id'] for t in knowledge.TOPICS}
    if path in ('/api/ask','/api/preview'):
        word = safe_text(data.get('text'))
        prev = data.get('previous')
        if not isinstance(prev,str) or prev not in ids:
            prev = ''
        selected = data.get('intent','')
        if not isinstance(selected,str) or (selected and selected not in ids):
            raise ValueError('bad_topic')
        topics,context,timed=concierge.resolve(word,prev,data.get('context'),selected)
        eligible=semantic.eligible(word) and not {'privacy','desk'}.intersection(topics)
        result={k:concierge.local(topics,k,timed,concierge.direction(word)) for k in LANGS}
        result.update(route='local',context=context if eligible else {})
        if path=='/api/preview':
            result['show']=eligible and (bool(timed) or len(topics)>1)
            return result
        return result
    if not re.fullmatch('[a-f0-9]{48}',token):
        raise ValueError('session')
    if path == '/api/create':
        topic = data.get('topic','general')
        if not isinstance(topic,str) or topic not in ids:
            topic='general'
        return {'ticket':desk.create(token,lang,topic)}
    if path == '/api/message':
        return {'ticket':desk.guest(token,data.get('text'))}
    if path == '/api/cancel':
        return {'ticket':desk.cancel(token)}
    raise ValueError('path')



def dispatch(msg):
    path=msg['url'].split('?')[0]
    data=msg['body']
    staff=msg['staff']
    token=msg['token']
    if path=='/api/news':
        if data is None:return bulletins.read(staff=staff)
        if staff:return bulletins.save(data)
        raise ValueError('staff_only')
    if staff and path=='/api/staff':
        if data is None:return dict(tickets=desk.list(),topics=knowledge.TOPICS)
        return dict(ticket=desk.staff(data.get('id'),data.get('action'),data.get('text','')))
    if path=='/api/config':
        return dict(token=secrets.token_hex(24),topics=knowledge.TOPICS,generation=False,version='1.3',mode='',model='',local=True)
    if path=='/api/ticket':return dict(ticket=desk.get(token))
    return guest(path,data,token)

import json
def request(raw):
    try:
        payload=dispatch(json.loads(raw))
        res=200,payload
    except (ValueError,TypeError,KeyError) as err:
        code=409 if type(err).__name__=='Conflict' or str(err)=='conflict' else 400
        res=code,dict(error=str(err))
    return json.dumps(res,ensure_ascii=False,allow_nan=False)
