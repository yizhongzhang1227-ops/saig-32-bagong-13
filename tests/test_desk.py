import unittest
from concurrent.futures import ThreadPoolExecutor
from desk import Desk, MAX_MESSAGES, safe_text


class DeskTest(unittest.TestCase):
    def setUp(self):
        self.now = 10000
        self.d = Desk(clock=lambda: self.now, capacity=2)
        self.t = self.d.create("opaque-A", "en", "breakfast")
        self.code = self.t["id"]

    def test_poll_accept_reply_close(self):
        self.assertEqual(self.t["status"], "waiting")
        self.assertEqual(self.d.list(), [self.t])
        self.d.guest("opaque-A", "Two coffees, please.")
        self.assertEqual(self.d.staff(self.code, "accept")["status"], "active")
        self.d.staff(self.code, "reply", "Of course. Anything else?")
        item = self.d.get("opaque-A")
        self.assertEqual(item["messages"][-1]["text"], "Of course. Anything else?")
        self.d.guest("opaque-A", "That's all.")
        self.d.staff(self.code, "close", "Thank you.")
        t = self.d.get("opaque-A")
        self.assertEqual(t["status"], "closed")
        self.assertEqual([m["role"] for m in t["messages"]], ["guest","staff"] * 2)
        self.assertEqual(self.d.staff(self.code, "close"), t)
        with self.assertRaises(ValueError):
            self.d.guest("opaque-A", "more")
        self.assertNotEqual(self.d.create("opaque-A", "en", "wifi")["id"], self.code)

    def test_no_leak_or_mutable_reference(self):
        self.assertIsNone(self.d.get("opaque-B"))
        self.t["status"] = "closed"
        self.d.list()[0]["messages"].append("corrupt")
        self.d.get("opaque-A")["messages"].append("corrupt")
        with self.assertRaises(ValueError):
            self.d.cancel("opaque-B")
        with self.assertRaises(ValueError):
            self.d.guest("opaque-B", "unwanted")
        self.assertEqual(self.d.get("opaque-A")["status"], "waiting")
        self.assertFalse(self.d.list()[0]["messages"])
        self.assertNotIn("opaque-A", str(self.d.list()))

    def test_cancel_erases(self):
        self.d.staff(self.code, "reply", "欢迎")
        self.d.guest("opaque-A", "谢谢")
        t = self.d.cancel("opaque-A")
        self.assertEqual(t["status"], "cancelled")
        self.assertEqual(self.d.cancel("opaque-A"), t)
        self.assertEqual(self.d.list()[0]["messages"], [])
        with self.assertRaises(ValueError):
            self.d.staff(self.code, "reply", "您好")

    def test_concurrent_create_and_reply_are_idempotent(self):
        with ThreadPoolExecutor(max_workers=8) as pool:
            requests = list(pool.map(lambda _: self.d.create("other", "zh", "other"), range(32)))
            list(pool.map(lambda _: self.d.staff(self.code, "reply", "Hi"), range(32)))
        self.assertEqual(len({t["id"] for t in requests}), 1)
        self.assertEqual(len(self.d.list()), 2)
        self.assertEqual(len(self.d.get("opaque-A")["messages"]), 1)
        self.now += 6
        self.assertEqual(len(self.d.staff(self.code, "reply", "Hi")["messages"]), 2)

    def test_expiry_and_capacity(self):
        self.d.create("other", "zh", "other")
        with self.assertRaisesRegex(ValueError, "desk_full"):
            self.d.create("third", "en", "other")
        self.d.cancel("other")
        self.d.create("third", "en", "other")
        self.assertIsNone(self.d.get("other"))
        self.d.cancel("third")
        self.now += 600
        self.assertIsNone(self.d.get("third"))
        self.assertEqual(len(self.d.list()), 1)
        self.now += 6600
        self.assertEqual(self.d.list(), [])

    def test_valid_text_and_identifiers(self):
        self.assertEqual(safe_text("  Hello!  "), "Hello!")
        self.assertEqual(safe_text("最晚 12:00 吗？"), "最晚 12:00 吗？")
        for query in ["Is a passport required?", "Can I check in with my passport only?",
                      "Does the hotel accept passport copies?"]:
            self.assertEqual(safe_text(query), query)
        for text in ["My passport is E00000000", "０００ ００００ ００００", "test@example.invalid",
                     "000-000-0000", "００００００００００００００００００", "AB1234YY",
                     "P<UTOEXAMPLE", "零零零零零零零零零", "0\u200b0000000"]:
            with self.subTest(text=text), self.assertRaises(ValueError):
                self.d.guest("opaque-A", text)
        self.assertEqual(self.d.get("opaque-A")["messages"], [])

    def test_invalid_reply_preserves_state(self):
        for text in [None, "", " ", "a" * 501, "a@example.invalid", "\x00"]:
            with self.assertRaises(ValueError):
                self.d.staff(self.code, "reply", text)
        self.assertEqual(self.d.get("opaque-A"), self.t)

    def test_message_limit(self):
        for n in range(MAX_MESSAGES):
            self.d.guest("opaque-A", "question %d" % n)
        with self.assertRaisesRegex(ValueError, "message_limit"):
            self.d.guest("opaque-A", "more")
        self.assertEqual(self.d.staff(self.code, "close")["status"], "closed")

    def test_bad_requests(self):
        for args in [("", "zh", "wifi"), ([], "en", "wifi"), ("X", "fr", "wifi"),
                     ("X", "en", "free text"), ("X", "en", {})]:
            with self.assertRaises(ValueError):
                self.d.create(*args)
        with self.assertRaises(ValueError):
            self.d.staff("missing", "accept")
        with self.assertRaises(ValueError):
            self.d.staff(self.code, "unknown")


if __name__ == "__main__":
    unittest.main()
