"""Local regression probes, separate from the guest20 evaluation."""
import unittest
from urllib.parse import urlparse

from knowledge import SOURCES, TOPICS, answer, by_id


class Knowledge(unittest.TestCase):
    def check_many(self, key, phrases, previous=""):
        for q in phrases:
            with self.subTest(q=q):
                for lang in ("zh", "en"):
                    self.assertEqual(answer(q, lang, previous)["id"], key)

    def test_colloquial_checkout(self):
        self.check_many("checkout", (
            "房间几点得退呀", "最晚什么时候交卡", "明天几点要腾房？",
            "When must I vacate my room?", "What’s the latest check-out time?",
        ))
        self.check_many("late", (
            "能不能多住一会儿再退", "房间可以多留一个小时吗", "我想晚点退房",
            "Can we check out a little later?", "Could we stay a few more hours?",
        ))
        self.assertTrue(by_id("late")["handoff"])
        for lang in ("zh", "en"):
            self.assertIn("12:00", by_id("late", lang)["text"])

    def test_late_arrival(self):
        self.check_many("arrival", (
            "航班晚点，凌晨还能办入住吗", "我们夜里抵达，酒店前台有人值班吗",
            "我们晚上十一点到可以入住吗", "过了半夜到店需要注意什么",
            "My flight lands at 1 am. Can I still get in?", "Is late check-in possible?",
            "I expect to arrive around 02:30", "Please advise on a red-eye flight arrival",
        ))
        for lang in ("zh", "en"):
            self.assertIn("24", by_id("arrival", lang)["text"])

    def test_transit_despite_luggage(self):
        self.check_many("airport", (
            "带着行李箱从机场怎么来", "我们有行李，想去天河机场",
            "How do I reach the airport with luggage?", "Two bags. From Tianhe to the hotel?",
            "Can I get here from WUH with a suitcase?", "Airport to hotel with bags and a child",
        ))
        self.check_many("luggage", (
            "我去机场前能不能寄放行李", "Can you store my bags before I leave for the airport?",
            "Could I leave my bags after check-out?",
        ))
        self.assertIn("taxi", by_id("airport", "en")["text"])
        self.assertIn("地铁", by_id("metro")["text"])

    def test_no_duplicate_address(self):
        for q in ("请发我地址，我得给司机看", "The hotel address, for my taxi driver please"):
            with self.subTest(q=q):
                for lang in ("zh", "en"):
                    d = answer(q, lang)
                    self.assertEqual("taxi", d["id"])
                    self.assertEqual(1, d["text"].count("洞庭街"))
                    self.assertNotIn("\n\n", d["text"])

    def test_origins(self):
        self.check_many("history", (
            "这栋楼一直是宾馆吗？", "是谁盖的这栋楼", "它原先是干什么的？",
            "Has this always been a hotel?", "Was the house originally a residence?",
            "What was here before it became a hotel?", "Who built this place?",
        ))
        out = by_id("history", "en")
        for term in ("apartment", "1910", "Banov", "2024", "hotel"):
            self.assertIn(term, out["text"])

    def test_followups_and_topic_switches(self):
        self.check_many("breakfast", ("周六呢？", "那周末呢", "And on weekends?", "What about Sundays?"), "breakfast")
        self.check_many("early", ("What about earlier?", "可以提前吗？"), "checkin")
        self.check_many("late", ("Can we stay later?", "那能晚点吗？"), "checkout")
        self.check_many("history", ("谁建的？", "How old is it?"), "architecture")
        self.check_many("airport", ("我去机场呢", "Which metro goes to the airport?"), "history")
        self.check_many("unknown", ("周末呢？", "What about Sundays?"))

    def test_multiple_issues(self):
        for prompt in ("说说历史和早餐时间", "Tell me about the history and breakfast"):
            d = answer(prompt, "en")
            self.assertIn("1910", d["text"])
            self.assertIn("07:00", d["text"])
            urls = [s["url"] for s in d["sources"]]
            self.assertEqual(len(urls), len(set(urls)))
            self.assertIn(SOURCES["listing"][2], urls)
            self.assertIn(SOURCES["house"][2], urls)

    def test_sources_and_labels(self):
        keys = {p["id"] for p in TOPICS}
        self.assertEqual(len(TOPICS), len(keys))
        for lang in ("en", "zh"):
            for topic in TOPICS:
                with self.subTest(topic=topic["id"], lang=lang):
                    d = answer(topic[lang], lang)
                    self.assertEqual(d, by_id(topic["id"], lang))
                    if topic["id"] in {"tea", "architecture", "history", "heritage", "restoration"}:
                        self.assertTrue(d["sources"])
                    for source in d["sources"]:
                        self.assertEqual("https", urlparse(source["url"]).scheme)
                        self.assertTrue(source["title"])
                    for label in d["suggestions"]:
                        self.assertIn(answer(label, lang)["id"], keys)

    def test_unknown_and_privacy(self):
        self.check_many("unknown", (
            "编一个不存在的景点", "这附近有医院吗", "Weather forecast for tomorrow?",
            "Where is the nearest pharmacy?", "Who won the football match?",
        ))
        for text in ("Do you need my passport?", "能上传身份证吗？", "Example12345678"):
            d = answer(text)
            self.assertEqual("privacy", d["id"])
            self.assertNotIn(text, str(d))
            self.assertTrue(d["handoff"])
        for bad in ("unknown", "invented", "", [], None):
            self.assertEqual("unknown", by_id(bad)["id"])
            self.assertTrue(by_id(bad)["handoff"])


if __name__ == "__main__":
    unittest.main()
