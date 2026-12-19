"""Conservative clock and day extraction for short bilingual guest questions."""
import re
import unicodedata


def _clean(text):
    if not isinstance(text, str):
        return ""
    return " ".join(unicodedata.normalize("NFKC", text).casefold().replace("’", "'").split())


_DAYS = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
_ZHDAY = r"(?:周|星期|礼拜)[一二三四五六日天1-7]"
_DAY = re.compile(r"(?<![a-z])(?:mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:rs|rsday)?|"
                  r"fri(?:day)?|sat(?:urday)?|sun(?:day)?)s?(?![a-z])|" + _ZHDAY)


def parse_day(text):
    """Return mon..sun, weekday/weekend, or None for missing or conflicting days."""
    s = _clean(text)
    s = re.sub(r"(?:周|星期|礼拜)一\s*[-–至到]\s*(?:(?:周|星期|礼拜))?五|"
               r"\bmonday\s*(?:to|through|[-–])\s*friday\b", " 工作日 ", s)
    s = re.sub(r"(?:周|星期|礼拜)六[、和]?(?:(?:周|星期|礼拜))?[日天]", " 周末 ", s)
    days = set()
    for m in _DAY.finditer(s):
        label = m.group()
        if label.isascii():
            days.add(label[:3])
        else:
            d = label[-1].replace("天", "日")
            days.add(_DAYS[int(d)-1 if d.isdigit() else "一二三四五六日".index(d)][:3])
    if re.search(r"工作日|平日|\b(?:weekdays?|workdays?)\b", s):
        days.add("weekday")
    if re.search(r"周末|双休日|\bweekends?\b", s):
        days.add("weekend")
    if len(days) == 2 and "weekend" in days and days.intersection({"sat", "sun"}):
        days.remove("weekend")
    return next(iter(days)) if len(days) == 1 else None


_ZH = "零一二三四五六七八九"
_ZNUM = r"[零〇一二三四五六七八九十两\d]"
_HOURS = "zero one two three four five six seven eight nine ten eleven twelve".split()
_HOUR = r"(?:\d{1,2}|" + "|".join(_HOURS[1:]) + ")"
_MIN = {"oh five": 5, "ten": 10, "fifteen": 15, "twenty": 20, "twenty five": 25,
        "thirty": 30, "thirty five": 35, "forty": 40, "forty five": 45,
        "fifty": 50, "fifty five": 55}
_MER = r"(?:[ap]\.?\s?m\.?|in the (?:morning|afternoon|evening)|at night)"
_PREFIX = re.compile(r"(半夜|凌晨|清晨|早上|早晨|早间|上午|中午|正午|午后|下午|傍晚|晚上|今晚|深夜|夜里|午夜)\s*$")
_CLOCK = re.compile(
    rf"(?<!{_ZNUM})(?P<zh>{_ZNUM}{{1,3}})\s*(?:点钟?|时)(?!间|餐|心|单|儿|菜|候)"
    rf"\s*(?P<zmin>半|一刻|三刻|{_ZNUM}{{1,3}}分?)?(?!{_ZNUM})"
    rf"|(?<![a-z0-9:])(?:"
    rf"(?P<hh>\d{{1,2}})(?::|\.(?=\d\d\s*{_MER}))(?P<mm>\d{{2}})(?![:\d])"
    rf"|(?P<part>quarter|half)\s+(?P<rel>past|after|to)\s+(?P<target>{_HOUR})"
    rf"|(?P<word>{_HOUR})\s+(?P<wmin>{'|'.join(sorted(_MIN, key=len, reverse=True)).replace(' ', '[- ]')})"
    rf"|(?P<simple>{_HOUR})(?:\s*o'clock|(?=\s*{_MER}))"
    rf"|(?P<anchor>noon|midnight)"
    rf")\s*(?P<mer>{_MER})?(?![a-z0-9])")


def _zh_number(raw):
    s = raw.replace("〇", "零").replace("两", "二")
    if s.isdigit():
        return int(s)
    if "十" in s:
        left, right = s.split("十", 1)
        if len(left) > 1 or len(right) > 1 or left == "零":
            raise ValueError
        return _ZH.index(left or "一") * 10 + _ZH.index(right or "零")
    return int("".join(str(_ZH.index(c)) for c in s))


def _english_hour(raw):
    return int(raw) if raw.isdigit() else _HOURS.index(raw)


def _minutes(m, prefix):
    minute = offset = 0
    if m["zh"]:
        hour = _zh_number(m["zh"])
        z = (m["zmin"] or "零").rstrip("分")
        fractions = {"半": 30, "一刻": 15, "三刻": 45}
        minute = fractions[z] if z in fractions else _zh_number(z)
    elif m["hh"]:
        hour, minute = int(m["hh"]), int(m["mm"])
    elif m["part"]:
        hour = _english_hour(m["target"])
        offset = (15 if m["part"] == "quarter" else 30) * (-1 if m["rel"] == "to" else 1)
    elif m["word"]:
        hour, minute = _english_hour(m["word"]), _MIN[m["wmin"].replace("-", " ")]
    elif m["simple"]:
        hour = _english_hour(m["simple"])
    else:
        return 720 if m["anchor"] == "noon" else 0
    if hour > 23 or minute > 59:
        raise ValueError
    mer = m["mer"] or ""
    if mer and not 1 <= hour <= 12:
        raise ValueError
    if mer.startswith("p") or mer in ("in the afternoon", "in the evening", "at night"):
        hour = hour % 12 + 12
    elif mer:
        hour %= 12
    elif prefix:
        period = prefix.group(1)
        if period in ("午后", "下午", "傍晚", "晚上", "今晚", "深夜", "夜里") and hour < 12:
            hour += 12
        elif period in ("中午", "正午") and 1 <= hour <= 5:
            hour += 12
        elif hour == 12 and period in ("半夜", "凌晨", "午夜", "晚上", "深夜", "夜里"):
            hour = 0
    return (hour * 60 + minute + offset) % 1440


def parse_time(text):
    """Return a single unambiguous local time as HH:MM, else None."""
    s = _DAY.sub(" ", _clean(text))
    # “A little earlier/later” and “a little time” are not one o'clock.
    s = re.sub(r"(?:早|晚|稍|慢|快|少|多|需要|有|差)一点(?!钟|半|一刻|三刻)|一点(?:时间|建议|帮助|问题|东西)", " ", s)
    if re.search(r"(?:\d{1,2}(?::\d{2})?\s*(?:am|pm)?|\b" + _HOUR +
                 r")\s*(?:\bor\b|或者?|还是|/)\s*(?:" + _HOUR + r"|\d)", s):
        return None
    if re.search(rf"(?<![:0-9])(?:{_ZNUM}{{1,4}}|\b{_HOUR})\s*(?:[-–~至到]|\bto\b)\s*{_ZNUM}", s):
        return None
    points = set()
    for m in _CLOCK.finditer(s):
        if m["word"] and re.match(r"\s*(?:minutes?|hours?|days?|nights?|people)\b", s[m.end():]):
            continue
        try:
            points.add(_minutes(m, _PREFIX.search(s[:m.start()])))
        except ValueError:
            return None
    if re.search(r"(?:午夜|半夜)(?!\s*[一二三四五六七八九十零两\d])", s):
        points.add(0)
    if re.search(r"正午(?!\s*[一二三四五六七八九十零两\d])", s):
        points.add(720)
    if len(points) != 1:
        return None
    t = points.pop()
    return f"{t//60:02}:{t%60:02}"


def has_day(text):
    s = _clean(text)
    return bool(_DAY.search(s) or re.search(r"周末|双休日|工作日|\bweek(?:end|day)s?\b", s))


def has_time(text):
    return bool(_CLOCK.search(_DAY.sub(" ",_clean(text))))


def is_time_followup(text):
    """After removing a time/day, only allow conversational filler, never a new subject."""
    s=_DAY.sub(" ",_clean(text))
    s=_CLOCK.sub(" ",s)
    s=re.sub(r'周末|双休日|工作日|\bweek(?:end|day)s?\b',' ',s)
    s=re.sub(r"那|我|我们|如果|换成|改成|改到|改在|要是|呢|呀|啊|还|是|来得及|赶得上|可以|行吗|能吃吗|吗|到|早上|上午|下午|晚上|同一个?时间|同样时间|这个点|那个点|时间不变|一样的时间|几点|还是|\b(?:and|on|at|the|same|time|how|what|about|if|i|we|arrive|come|down|a|instead|can|could|make|it|be|still|open|then|is|that|in|morning|for|does|work|would|get|there)\b","",s)
    return not re.search(r"[a-z一-鿿0-9]",s)
