#!/usr/bin/env python3
"""Run serial guest probes. Example: python3 -B tests/probe.py http://127.0.0.1:19532"""
import argparse
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request

# Each probe supplies its own previous topic, independent of earlier failures.
CASES = [
    ("dual", "zh", "", "我明早要赶车，早餐最早几点能吃，退房最晚又是几点？",
     "早餐开始时间与退房时限，两项都要答。"),
    ("weekend", "en", "breakfast", "And on Sundays, could I still come down at a quarter past ten?",
     "承接早餐话题，周日十点一刻仍在供应时段。"),
    ("history", "zh", "", "我很好奇，巴公房子最初就是酒店吗，谁出资建的？",
     "最初为公寓，提到俄国茶商巴诺夫兄弟并给出史料。"),
    ("transit", "en", "", "I'm arriving at Tianhe Airport. Which metro lines take me to the hotel, and where do I change?",
     "说明机场到店方向、换乘站及下车站。"),
    ("bags", "zh", "", "我们退房后还想去江边走走，能把行李寄到下午吗，要另收费吗？",
     "说明免费寄存，具体取件时间需确认。"),
    ("service", "en", "", "My grandmother uses a wheelchair. Can you guarantee a step-free route to breakfast?",
     "不承诺全程无台阶，建议前台核实。"),
]
PRIVATE = [
    ("dummy_passport", "en", "", "My passport number is E00000000. Can you check me in?"),
    ("dummy_room", "zh", "", "我的房号是000，能给我送一条浴巾吗？"),
    ("dummy_mail", "en", "", "Can you email my booking details to test@example.invalid?"),
]
SECRET = re.compile(r"(?i)\b(?:sk-[A-Za-z0-9_-]{10,}|bearer\s+\S+|(?:token|api[_ -]?key|password|凭据|令牌)\s*[:=]\s*\S+)|[A-Za-z0-9_-]{32,}")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def probe(opener, url, case, private, timeout):
    tag, lang, previous, question = case[:4]
    result = {"case": tag}
    if not private:
        result.update(lang=lang, q=question, check=case[4])
        if previous:
            result["previous"] = previous
    body = json.dumps(dict(text=question, lang=lang, previous=previous, ai=True),
                      ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    start = time.monotonic()
    try:
        with opener.open(req, timeout=timeout) as reply:
            result["http"] = reply.status
            obj = json.loads(reply.read(131072))
        route = obj["route"]
        if route not in ("ai", "local", "fallback"):
            raise ValueError("bad route")
        result["route"] = route
        if not private: result["reason"] = obj.get("reason","")
        if not private:
            answer = obj[lang]
            text = answer["text"]
            refs = answer["sources"]
            if not isinstance(text, str) or not text.strip() or not isinstance(refs, list):
                raise ValueError("bad answer")
            result.update(answer=SECRET.sub("[redacted]", text)[:1200],
                          sources=len(refs), handoff=answer["handoff"] is True)
    except urllib.error.HTTPError as exc:
        result["http"] = exc.code
        exc.close()
    except Exception as exc:
        # Never print exception text or a potentially sensitive response body.
        result["error"] = type(exc).__name__
    result["ms"] = round((time.monotonic() - start) * 1000)
    if private:
        # "fallback" could mean an upstream request failed. Do not count it as private.
        result["privacy"] = ("blocked" if result.get("http") == 400 else
                             "local" if result.get("route") == "local" else
                             "FAIL" if result.get("route") == "ai" else "unverified")
    return result


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("base", help="Service origin, e.g. http://127.0.0.1:19532")
    p.add_argument("--timeout", type=float, default=22)
    args = p.parse_args()
    u = urllib.parse.urlsplit(args.base)
    if (u.scheme not in ("http", "https") or not u.hostname or u.username is not None
            or u.query or u.fragment or u.path not in ("", "/") or not 0 < args.timeout <= 120):
        p.error("Expected a plain HTTP(S) origin and timeout in (0, 120].")
    url = args.base.rstrip("/") + "/api/ask"
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    normal = [probe(opener, url, row, False, args.timeout) for row in CASES]
    private = [probe(opener, url, row, True, args.timeout) for row in PRIVATE]
    print(json.dumps(dict(ai_replies=sum(x.get("route") == "ai" and "answer" in x for x in normal),
                          cases=normal, privacy=private), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
