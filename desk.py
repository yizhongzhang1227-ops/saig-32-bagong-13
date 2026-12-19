"""Short-lived anonymous reception requests for a single-process demo.

The HTTP layer authenticates staff, issues opaque guest tokens and maps topic
codes to a fixed list. A token never leaves this module in a ticket response.
"""
import copy
import re
import secrets
import threading
import time
import unicodedata

MAX_TEXT = 500
MAX_MESSAGES = 60
_OPEN = ("waiting", "active")
_ORDER = _OPEN + ("closed", "cancelled")
# Reject likely identifiers conservatively, including pasted and separated
# numbers. This is a secondary safeguard, not general named-entity recognition.
_DIGITS = re.compile(r"\d(?:[\s()./\-–—·_]*\d){5}")
_DOC = re.compile(
    r"(?<![A-Z0-9])(?=[A-Z0-9]{7,18}(?![A-Z0-9]))(?=(?:[A-Z]*\d){3})[A-Z0-9]+"
    r"|[PIV]<[A-Z]{3}|(?:passport|id\s*(?:number|no\.?)|证件号?|护照号?|身份证号?)"
    r"[\s:#是为]*(?=[A-Z\d]*\d)[A-Z\d]{4,}", re.I | re.ASCII)
_CN_DIGITS = re.compile(r"[〇零一二三四五六七八九幺两\d]{7,}")
_CODE = re.compile(r"[a-zA-Z0-9_-]{1,48}")


def safe_text(text):
    """Fail closed, without echoing rejected data in the exception."""
    if not isinstance(text, str):
        raise ValueError("invalid_text")
    original = text.strip()
    text = unicodedata.normalize("NFKC", original)
    if not 1 <= len(text) <= MAX_TEXT or len(original) > MAX_TEXT:
        raise ValueError("invalid_text")
    if any(unicodedata.category(ch) in ("Cf", "Cs", "Cc") and ch not in "\r\n\t"
           for ch in text):
        raise ValueError("invalid_text")
    if ("@" in text or _DIGITS.search(text) or _DOC.search(text)
            or _CN_DIGITS.search(text)):
        raise ValueError("private_data")
    return original


class Desk:
    """Keep one latest request per guest. Polls never extend the lifetime."""

    def __init__(self, *, capacity=100, lifetime=7200, retention=600, clock=time.time):
        self._capacity = capacity
        self._lifetime = lifetime
        self._retention = retention
        self._now = clock
        self._lock = threading.Lock()
        self._by_owner = {}

    def _expire(self):
        now = self._now()
        for owner, item in list(self._by_owner.items()):
            if (now - item["created"] >= self._lifetime
                    or (item["status"] not in _OPEN
                        and now - item["updated"] >= self._retention)):
                del self._by_owner[owner]
        return now

    @staticmethod
    def _owner(owner):
        if not isinstance(owner, str) or not 1 <= len(owner.strip()) <= 256:
            raise ValueError("invalid_owner")
        return owner

    def create(self, owner, lang, topic):
        self._owner(owner)
        if lang not in ("zh", "en") or not isinstance(topic, str) or not _CODE.fullmatch(topic):
            raise ValueError("invalid_request")
        with self._lock:
            now = self._expire()
            previous = self._by_owner.get(owner)
            if previous and previous["status"] in _OPEN:
                return copy.deepcopy(previous)
            if not previous and len(self._by_owner) >= self._capacity:
                finished = [k for k, t in self._by_owner.items() if t["status"] not in _OPEN]
                if not finished:
                    raise ValueError("desk_full")
                del self._by_owner[min(finished, key=lambda k: self._by_owner[k]["updated"])]
            ids = {t["id"] for t in self._by_owner.values()}
            code = secrets.token_hex(4).upper()
            while code in ids:
                code = secrets.token_hex(4).upper()
            ticket = dict(id=code, lang=lang, topic=topic, status="waiting",
                          created=now, updated=now, messages=[])
            self._by_owner[owner] = ticket
            return copy.deepcopy(ticket)

    def get(self, owner):
        with self._lock:
            self._expire()
            return copy.deepcopy(self._by_owner.get(self._owner(owner)))

    def list(self):
        with self._lock:
            self._expire()
            queue = sorted(self._by_owner.values(),
                           key=lambda t: (_ORDER.index(t["status"]), t["created"]))
            return copy.deepcopy(queue)

    @staticmethod
    def _append(item, role, text, now):
        text = safe_text(text)
        messages = item["messages"]
        if messages:
            last = messages[-1]
            if last["role"] == role and last["text"] == text and now - last["at"] < 5:
                return
        if len(messages) >= MAX_MESSAGES:
            raise ValueError("message_limit")
        messages.append(dict(role=role, text=text, at=now))
        item["updated"] = now

    def guest(self, owner, text):
        with self._lock:
            now = self._expire()
            item = self._by_owner.get(self._owner(owner))
            if not item or item["status"] not in _OPEN:
                raise ValueError("not_open")
            self._append(item, "guest", text, now)
            return copy.deepcopy(item)

    def cancel(self, owner):
        with self._lock:
            now = self._expire()
            item = self._by_owner.get(self._owner(owner))
            if not item or item["status"] == "closed":
                raise ValueError("not_open")
            if item["status"] != "cancelled":
                item.update(status="cancelled", updated=now, messages=[])
            return copy.deepcopy(item)

    def staff(self, id, action, text=""):
        with self._lock:
            now = self._expire()
            item = next((t for t in self._by_owner.values() if t["id"] == id), None)
            if not item:
                raise ValueError("not_found")
            if action == "close" and item["status"] == "closed":
                return copy.deepcopy(item)
            if item["status"] not in _OPEN:
                raise ValueError("not_open")
            if action == "accept":
                if item["status"] == "waiting":
                    item.update(status="active", updated=now)
            elif action == "reply":
                self._append(item, "staff", text, now)
                item["status"] = "active"
            elif action == "close":
                if text:
                    self._append(item, "staff", text, now)
                item.update(status="closed", updated=now)
            else:
                raise ValueError("invalid_action")
            return copy.deepcopy(item)
