from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from recording_watch import feed_items, match_rows


class RecordingWatch(unittest.TestCase):
    def test_wrong_channel_is_not_an_empty_success(self):
        with self.assertRaises(ValueError):
            list(feed_items("<feed><channelId>other</channelId></feed>", "expected"))

    def test_preserve_leads_even_when_next_scan_is_incomplete(self):
        people = [{"id": "lauren-tan", "name": "Lauren Tan"},
                  {"id": "anthony-fu", "name": "Anthony Fu"}]
        row = dict(url="https://www.youtube.com/watch?v=12345678901",
                   title="Poteto and Anthony Fu", description="Lauren Tan")
        hits, stats = match_rows(people, [("talks", [row], [])], {}, "day1")
        self.assertEqual(stats["talks"]["matches"], 2)
        again, stats = match_rows(people, [("talks", [row], [])], hits, "day2")
        self.assertEqual(len(again), 2)
        for r in again.values():
            self.assertEqual((r["first_seen"], r["last_seen"]), ("day1", "day2"))
        preserved, stats = match_rows(people, [("talks", [], ["offline"])], again, "day3")
        self.assertEqual(preserved, again)
        self.assertEqual(stats["talks"]["videos"], 0)
        self.assertEqual(stats["talks"]["warnings"], ["offline"])

    def test_match_description_and_respect_word_boundaries(self):
        people = [{"id": "anthony-fu", "name": "Anthony Fu"}]
        rows = [dict(url="a", title="Anthony Fuller"), dict(url="b", title="Vue", description="@antfu")]
        hits, _ = match_rows(people, [("vue", rows, [])], {}, "day1")
        self.assertEqual(list(hits), ["anthony-fu|b"])
        self.assertEqual(hits["anthony-fu|b"]["matched_in"], "description")
