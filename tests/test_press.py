import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from unittest.mock import patch
from press import matches, proposal, review_window, scan_feed


class CoverageReview(unittest.TestCase):
    def test_alias_in_summary_never_persists_feed_text(self):
        p = {"id": "robert-shiller", "name": "Robert Shiller"}
        link = "https://example.org/post"
        rss = b'<rss><channel><item><title>Market survey</title><link>https://example.org/post</link><description>By Robert J. Shiller on markets</description></item></channel></rss>'
        with patch("press.fetch", side_effect=[TimeoutError(), (rss, {}, link)]), patch("press.time.sleep"):
            items, error = scan_feed(link)
        self.assertIsNone(error)
        row = proposal(p, items[0]["title"], items[0]["url"], link, items[0]["summary"])
        self.assertEqual(row["matched"], "summary")
        self.assertNotIn("summary", row)
        self.assertIsNone(proposal(p, "Market survey", link, link, "Shiller index"))

    def test_window_preserves_age_drops_published_removed_and_expired(self):
        stamp = "2026-12-20T10:00:00+00:00"
        old = {"checked_at": stamp, "items": [
            {"person": "p", "url": "a"}, {"person": "p", "url": "b"},
            {"person": "removed", "url": "c"}, {"person": "p", "url": "d"},
            {"person": "p", "url": "e", "first_seen": "2026-11-01T10:00:00+00:00"}]}
        new = {("p", "a"): {"person": "p", "url": "a", "title": "updated"}}
        rows = review_window(new, old, {"p"}, {"b"}, "2026-12-25T11:00:00+00:00")
        self.assertEqual([r["url"] for r in rows], ["a", "d"])
        self.assertEqual(rows[0]["first_seen"], stamp)
        self.assertEqual(rows[0]["title"], "updated")

    def test_partial_names_and_handles_are_not_subjects(self):
        p = {"id": "bill-gates", "name": "Bill Gates"}
        self.assertFalse(matches(p, "New bill passes in Gates County"))
        self.assertFalse(matches(p, "New Gates foundation report"))
        self.assertFalse(matches(p, "Bill GatesFan"))
        self.assertTrue(matches(p, "Q&A with Bill Gates"))

    def test_review_candidates_are_public_links_without_inferred_dates(self):
        p = {"id": "tim-berners-lee", "name": "Tim Berners-Lee"}
        title = "Tim Berners Lee on the web"
        self.assertIsNone(proposal(p, title, "http://localhost/", "HN"))
        row = proposal(p, title, "https://example.org/report#top", "HN")
        self.assertEqual(row["url"], "https://example.org/report")
        self.assertEqual(row["status"], "verify_subject_publisher_date")
        self.assertNotIn("date", row)
