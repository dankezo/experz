import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from press import matches, proposal


class CoverageReview(unittest.TestCase):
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
