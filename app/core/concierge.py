"""Transient, typed guest context. No guest identity or transcript is stored."""
import re
import knowledge
from timeparse import parse_day, parse_time, has_time, has_day, is_time_followup

DAYS = {
    "mon":("周一","Monday"), "tue":("周二","Tuesday"), "wed":("周三","Wednesday"),
    "thu":("周四","Thursday"), "fri":("周五","Friday"), "sat":("周六","Saturday"),
    "sun":("周日","Sunday"), "weekday":("工作日","Weekdays"), "weekend":("周末","Weekends")
}
CLOCK = re.compile(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]")
SAME = re.compile(r"同一?(?:个)?(?:时间|时候|时刻)|一样的时间|那个点|这个点|那时|这时|same time|same hour|that time|still make it", re.I)
AT_BREAKFAST = re.compile(r"早[餐饭膳]|break\s?fast|brunch",re.I)
ARRIVAL = re.compile(r"visit|arriv|check.?in|到店|到达|抵达|入住",re.I)
WINDOWS = {"weekday": ("07:00","10:00"), "weekend": ("07:00","10:30")}


def resolve(q,prev,prior,selected=''):
    """Keep only relevant normalized values, and discard them when the topic changes."""
    topics = [selected] if selected else knowledge.match_topics(q,prev)
    day,clock = parse_day(q),parse_time(q)
    previous = prior if isinstance(prior,dict) else {}
    before = previous.get('time')
    if not isinstance(before,str) or not CLOCK.fullmatch(before):
        before=None
    earlier = previous.get('day')
    if not isinstance(earlier,str) or earlier not in DAYS:
        earlier=None
    same = bool(SAME.search(q))
    short_followup = bool(prev=='breakfast' and not selected and
                          (day or clock or same) and
                          (is_time_followup(q) or same))
    if topics==['unknown'] and short_followup:
        topics=['breakfast']
    if 'breakfast' not in topics:
        if ('checkin' in topics or 'early' in topics or 'arrival' in topics or
                (topics==['unknown'] and ARRIVAL.search(q))) and clock:
            return topics,{'time':clock,'day':day},None
        return topics,{},None
    # Ignore the previous time on a new unrelated question about ingredients, etc.
    related = prev in ('breakfast','checkin','early','arrival','unknown')
    if related and not selected:
        if not clock and not has_time(q) and (same or short_followup or (prev!='breakfast' and AT_BREAKFAST.search(q))):
            clock=before
        if not day and not has_day(q) and (clock or same) and not re.search(r'今天|明天|明早|后天|昨天|tomorrow|today|yesterday',q,re.I):
            day=earlier
    state={k:v for k,v in [('time',clock),('day',day)] if v}
    if not clock:
        return topics,state,None
    if day:
        start,end=WINDOWS['weekend' if day in {'sat','sun','weekend'} else 'weekday']
        zh,en=DAYS[day]
        en=en.lower() if day in WINDOWS else en
        if clock<start:
            pair=(f'{zh} {clock} 还没开餐，早餐供应时间为 {start}–{end}。',
                  f'At {clock} on {en}, breakfast hasn’t started yet. It runs from {start} to {end}.')
        elif clock<end:
            pair=(f'赶得上。{zh}早餐供应到 {end}，您 {clock} 到还在供应时段内。',
                  f'Yes. At {clock} on {en}, you’re still in time for breakfast. Service ends at {end}.')
        elif clock==end:
            pair=(f'{zh} {clock} 正好是早餐结束时间，建议提前到餐厅，能否点餐请向餐厅确认。',
                  f'At {clock} on {en}, breakfast is due to end. Please come earlier or check with the restaurant.')
        else:
            pair=(f'赶不上。{zh}早餐 {end} 结束，您 {clock} 到时已经过了供应时段。',
                  f'No. On {en}, breakfast ends at {end}, so {clock} is too late.')
    elif clock<'07:00':
        pair=(f'{clock} 还没开餐，早餐每天 07:00 开始。',f'{clock} is too early. Breakfast starts at 07:00 every day.')
    elif clock<'10:00':
        pair=(f'{clock} 在每天的早餐时段内。工作日 10:00 结束，周末延至 10:30。',
              f'Yes, {clock} is within breakfast hours every day. Service ends at 10:00 on weekdays and 10:30 at weekends.')
    elif clock<'10:30':
        pair=(f'{clock} 到的话，周末还赶得上，供应至 10:30。工作日 10:00 就结束，建议提前到。您计划哪天来？',
              f'At {clock}, you can still have breakfast at weekends until 10:30. On weekdays service ends at 10:00. Which day will you be here?')
    else:
        pair=(f'{clock} 已到或超过早餐结束时间。工作日供应至 10:00，周末至 10:30。',
              f'{clock} is at or past the end of breakfast. Service ends at 10:00 on weekdays and 10:30 at weekends.')
    return ['breakfast']+[k for k in topics if k!='breakfast'],state,dict(zip(('zh','en'),pair))


def direction(text):
    """Only use the outbound wording when the guest asks to leave for the airport."""
    q=knowledge._clean(text)
    return bool(re.search(r'(?:去|往|赶|送|到|前往)(?:武汉)?(?:天河)?机场|(?:to|towards|for) (?:the )?(?:wuhan )?(?:tianhe )?airport|catch (?:a |my )?flight',q)
                and not re.search(r'从[^去往到]{0,4}机场|from (?:the )?(?:tianhe )?airport',q))


def local(topics,lang,timed,outbound):
    reply=knowledge.compose(topics,lang)
    if timed:
        rows=[timed[lang]]
        other=[k for k in topics if k!='breakfast']
        if 'luggage' in other and 'checkin' in other:
            rows.append('常规入住从 15:00 开始。提前到店可以先在前台免费寄存行李，领取时间请现场确认。' if lang=='zh' else
                        'Check-in starts at 15:00. You can store bags free of charge before check-in. Confirm pickup times with reception.')
            other=[k for k in other if k not in ('luggage','checkin')]
        rows.extend(knowledge.by_id(k,lang)['text'] for k in other)
        reply['text']='\n\n'.join(rows)
    elif topics==['airport'] and outbound:
        reply['text']=('去天河机场可从大智路站乘 6 号线，在江汉路站换乘开往天河机场的 2 号线。出发前请核对当日班次。'
                       if lang=='zh' else 'Take Metro Line 6 from Dazhi Road to Jianghan Road. Change there to Line 2 towards Tianhe Airport. Check the schedule before leaving.')
    return reply


def add_timing(reply,timed,topics,verified):
    """The first sentence is deterministic in both languages. The model adds advice."""
    for lang in ('zh','en'):
        part=reply[lang]
        base=verified[lang]
        detail=part['text']
        # If the model missed the other question, retain the reliable local portion.
        if 'luggage' in topics and not re.search(r'行李|寄存|bags?|luggage|suitcase|storage|belongings',detail,re.I):
            detail=base['text'].removeprefix(timed[lang]).strip()
        part['text']=timed[lang]+'\n\n'+detail
        part.update(id='breakfast',suggestions=base['suggestions'],
                    handoff=part['handoff'] or base['handoff'])
        part['sources']=list({s['url']:s for s in base['sources']+part['sources']}.values())
    return reply
