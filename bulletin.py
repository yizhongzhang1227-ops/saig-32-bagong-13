"""Bilingual hotel notices only, separate from the anonymous reception queue."""

import json
import os
import re
import secrets
import tempfile
import threading
import unicodedata
from contextlib import contextmanager
from datetime import date
from pathlib import Path

_LIMITS = {"zh": 32, "en": 80, "bodyZh": 280, "bodyEn": 600}
_KINDS = ("offer", "event", "notice")
_TOPICS = ("dining", "tea", "breakfast", "gym", "service", "desk")
_ID = re.compile(r"[A-Za-z0-9_-]{1,80}")
_DATE = re.compile(r"(?<!\d)(?:19|20)\d{2}[-./](?:0?[1-9]|1[0-2])[-./](?:0?[1-9]|[12]\d|3[01])(?!\d)")
_TIME = re.compile(r"(?<!\d)(?:[01]?\d|2[0-3]):[0-5]\d(?!\d)")
_LINK = re.compile(
    r"@|://|(?:https?|ftp|www|mailto|tel|javascript|data|weixin)\s*[:.]|"
    r"(?:[a-z0-9-]+\.)+[a-z]{2,}(?![a-z])|\b(?:\d{1,3}\.){3}\d{1,3}\b|"
    r"[\u4e00-\u9fff]+\.(?:cn|com|net|org|中国|公司|网络)", re.I)
_PRIVATE = re.compile(
    r"\d(?:[\s()./\-–—·_]*\d){5}|[〇零一二三四五六七八九幺两\d]{7,}|"
    r"(?<![a-z0-9])(?=[a-z0-9]{7,18}(?![a-z0-9]))(?=(?:[a-z]*\d){3})[a-z0-9]+|"
    r"[piv]<[a-z]{3}|身份证|证件号|护照|passport|id\s*(?:card|number)|"
    r"(?:联系方式|联系电话|电话|手机|微信号?|加我|wechat|whatsapp|phone|call me|房号)\s*[:为是]?\s*[a-z0-9]+",
    re.I | re.ASCII)
_MUTEX = threading.Lock()


def _text(raw, key):
    if not isinstance(raw, str):
        raise ValueError("invalid")
    value = raw.strip()
    normalized = unicodedata.normalize("NFKC", value)
    if not value or max(len(value), len(normalized)) > _LIMITS[key]:
        raise ValueError("invalid")
    allowed = "\r\n" if key.startswith("body") else ""
    if any(unicodedata.category(c) in ("Cc", "Cs", "Cf") and c not in allowed for c in normalized):
        raise ValueError("invalid")
    if _LINK.search(normalized) or _PRIVATE.search(_TIME.sub(" ", _DATE.sub(" ", normalized))):
        raise ValueError("private_data")
    if "<" in normalized or ">" in normalized:
        raise ValueError("invalid")
    return value


def _fields(data):
    if (not isinstance(data, dict) or data.get("kind") not in _KINDS
            or data.get("topic") not in _TOPICS or type(data.get("live")) is not bool):
        raise ValueError("invalid")
    values = {k: _text(data.get(k), k) for k in _LIMITS}
    return dict(values, kind=data["kind"], topic=data["topic"], live=data["live"])


def _validate(rows, seed=False):
    if not isinstance(rows, list) or len(rows) > 60:
        raise ValueError("invalid")
    result, used = [], set()
    for i, row in enumerate(rows):
        fields = _fields(row)
        code = row.get("id") or ("seed-%s" % (i+1) if seed else "")
        rev = row.get("rev", 1 if seed else None)
        stamp = row.get("stamp", date.today().isoformat() if seed else None)
        if (not isinstance(code, str) or not _ID.fullmatch(code) or code in used
                or type(rev) is not int or rev < 1 or not isinstance(stamp, str)):
            raise ValueError("invalid")
        try:
            date.fromisoformat(stamp)
        except ValueError:
            raise ValueError("invalid") from None
        used.add(code)
        result.append(dict(fields, id=code, rev=rev, stamp=stamp))
    return result


@contextmanager
def _writer(path):
    # A persistent sidecar keeps the lock valid across os.replace on the data file.
    with _MUTEX:
        path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        fd = os.open(str(path)+".lock", os.O_CREAT | os.O_RDWR, 0o600)
        try:
            if os.name == "nt":
                import msvcrt
                msvcrt.locking(fd, msvcrt.LK_LOCK, 1)
            else:
                import fcntl
                fcntl.flock(fd, fcntl.LOCK_EX)
            yield
        finally:
            os.close(fd)


class Bulletin:
    """Reads are snapshot-based. The first successful save persists the full set."""

    def __init__(self, path, seed):
        self.path = Path(path)
        self.seed = _validate(seed, seed=True)

    def _load(self):
        try:
            data = json.loads(self.path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return [row.copy() for row in self.seed]
        except (OSError, ValueError, RecursionError):
            raise ValueError("invalid") from None
        if not isinstance(data, dict):
            raise ValueError("invalid")
        return _validate(data.get("items"))

    def read(self, staff=False):
        return {"items": [r for r in self._load() if r["live"] or staff is True]}

    def _persist(self, rows):
        fd, name = tempfile.mkstemp(dir=str(self.path.parent), prefix=".bulletin-", suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump({"items": rows}, f, ensure_ascii=False, indent=2)
                f.flush()
                os.fsync(f.fileno())
            os.replace(name, self.path)
        finally:
            try:
                os.unlink(name)
            except FileNotFoundError:
                pass

    def save(self, data):
        values = _fields(data)
        code, rev = data.get("id", ""), data.get("rev", 0)
        if (not isinstance(code, str) or (code and not _ID.fullmatch(code))
                or type(rev) is not int or rev < 0):
            raise ValueError("invalid")
        try:
            with _writer(self.path):
                rows = self._load()
                if code:
                    pos = next((i for i, r in enumerate(rows) if r["id"] == code), None)
                    if pos is None or rows[pos]["rev"] != rev:
                        raise ValueError("conflict")
                    rows.pop(pos)
                else:
                    if rev:
                        raise ValueError("invalid")
                    if len(rows) >= 60:
                        raise ValueError("limit")
                    code = secrets.token_hex(8)
                    while any(r["id"] == code for r in rows):
                        code = secrets.token_hex(8)
                rows.insert(0, dict(values, id=code, rev=rev+1, stamp=date.today().isoformat()))
                self._persist(rows)
                return {"items": rows}
        except OSError:
            raise ValueError("invalid") from None
