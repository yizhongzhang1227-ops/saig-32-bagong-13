import json
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from bulletin import Bulletin


def template(**fields):
    data = dict(kind="offer", topic="dining", live=True, zh="巴公小酒馆", en="Le Marchand",
                bodyZh="2026-12-19 早餐时段 07:00–10:30。", bodyEn="19 Dec 2026, 07:00–10:30.")
    return dict(data, **fields)


class BulletinTest(TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path = Path(self.tmp.name) / "sub" / "hotel.json"
        self.seed = [template(id="welcome"), template(id="private", live=False)]
        self.board = Bulletin(self.path, self.seed)

    def test_read_starts_in_memory_and_filters(self):
        self.assertFalse(self.path.parent.exists())
        self.assertEqual(len(self.board.read(staff=True)["items"]), 2)
        data = self.board.read()["items"]
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]["rev"], 1)
        data[0]["zh"] = "伪造"
        self.assertEqual(self.board.read()["items"][0]["zh"], "巴公小酒馆")
        self.assertFalse(self.path.parent.exists())

    def test_publish_edit_unpublish_reopen(self):
        draft = self.board.save(template(live=False, id="", rev=0, kind="event", topic="tea",
                                          extra="not persisted"))["items"][0]
        self.assertFalse(draft["live"])
        self.assertNotIn("extra", draft)
        self.assertEqual(len(self.board.read()["items"]), 1)
        live = self.board.save(dict(draft, live=True, zh="茶馆导览", stamp="1990-01-01"))["items"][0]
        self.assertEqual(live["stamp"], date.today().isoformat())
        self.assertEqual(live["rev"], 2)
        self.assertEqual(Bulletin(self.path, []).read()["items"][0], live)
        updated = self.board.save(dict(live, live=False))["items"][0]
        self.assertEqual(updated["rev"], 3)
        self.assertEqual(len(self.board.read()["items"]), 1)
        with self.assertRaisesRegex(ValueError, "conflict"):
            self.board.save(dict(live, zh="覆盖修改"))

    def test_competing_writers(self):
        old = self.board.read()["items"][0]
        def try_update(n):
            try:
                Bulletin(self.path, self.seed).save(dict(old, bodyZh="测试第 %d 条" % n))
                return "ok"
            except ValueError as exc:
                return str(exc)
        with ThreadPoolExecutor(max_workers=8) as pool:
            results = list(pool.map(try_update, range(16)))
        self.assertEqual(results.count("ok"), 1)
        self.assertEqual(results.count("conflict"), 15)
        self.assertEqual(self.board.read()["items"][0]["rev"], 2)

    def test_privacy_and_links(self):
        for item in ("https://test.invalid", "test@example.invalid", "test.example.com",
                     "000-0000-0000", "000 0000 0000", "０００００００００００",
                     "E00000000", "身份证", "微信号 testguest", "mailto:host"):
            with self.subTest(item=item), self.assertRaisesRegex(ValueError,"private_data"):
                self.board.save(template(bodyZh=item))
        self.assertFalse(self.path.exists())

    def test_invalid_and_limits(self):
        for change in ({"zh":" "}, {"en":"a"*81}, {"bodyZh":"字"*281}, {"bodyEn":"a"*601},
                       {"kind":"other"}, {"topic":"external"}, {"live":1}, {"rev":True},
                       {"bodyZh":"<script>"}, {"zh":"foo\nbar"}, {"bodyEn":"zero\u200bwidth"}):
            with self.subTest(change=change), self.assertRaisesRegex(ValueError,"invalid"):
                self.board.save(template(**change))
        self.board.save(template(zh="中"*32, en="B"*80, bodyZh="文"*280, bodyEn="a"*600))
        self.assertEqual(len(self.board.read()["items"][0]["bodyEn"]),600)

    def test_max_items_and_top(self):
        full = Bulletin(self.path,[template(id=str(i)) for i in range(60)])
        with self.assertRaisesRegex(ValueError, "limit"):
            full.save(template())
        full.save(template(id="59",rev=1))
        self.assertEqual(full.read()["items"][0]["id"], "59")

    def test_interrupt_and_corruption(self):
        self.board.save(template())
        initial = self.path.read_bytes()
        with patch("bulletin.os.replace", side_effect=OSError()), self.assertRaisesRegex(ValueError,"invalid"):
            self.board.save(template())
        self.assertEqual(initial,self.path.read_bytes())
        self.assertEqual(list(self.path.parent.glob("*.tmp")),[])
        self.path.write_text("{",encoding="utf-8")
        with self.assertRaisesRegex(ValueError,"invalid"):
            self.board.save(template())
        self.assertEqual(self.path.read_bytes(),b"{")
