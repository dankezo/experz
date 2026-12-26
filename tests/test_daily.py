import sys
from pathlib import Path
import unittest
import tempfile
import json
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from study_health import targets, probe_host
from study_audit import health_notes


class DailyChecks(unittest.TestCase):
    def test_coalesce_link_without_losing_material(self):
        video = "https://www.youtube.com/watch?v=abcdefghijk"
        groups = targets([dict(id="lesson", source=video+"&t=12s", video=video),
                          dict(id="other", source=video)])
        self.assertEqual(len(groups), 1)
        self.assertEqual(len(groups[0][video]), 3)

    @patch("study_health.fetch", side_effect=ValueError("HTTP 429"))
    def test_rate_limit_is_not_removal(self, fetch):
        data = probe_host({"https://example.org/a": [], "https://example.org/b": []})
        self.assertEqual(fetch.call_count, 1)
        self.assertEqual([x["status"] for x in data], ["unverified", "unverified"])

    @patch("study_health.fetch", side_effect=ValueError("HTTP 410"))
    def test_removed_is_distinct(self, fetch):
        self.assertEqual(probe_host({"https://example.org/a": []})[0]["status"], "unavailable")

    def test_no_old_url_or_arbitrary_text_in_handoff(self):
        url = "https://example.org/new"
        record = dict(id="lesson", source=url, video=None, actions=[])
        check = dict(url=url, references=[["lesson","source"]], status="unverified", reason="PRIVATE")
        with tempfile.TemporaryDirectory() as tmp:
            report = Path(tmp) / "study-health.json"
            for address in ("https://example.org/old", url):
                report.write_text(json.dumps(dict(checked_at="2026-12-20T00:00:00Z",
                                                  checks=[dict(check,url=address)])), encoding="utf8")
                health = health_notes([record], report.parent)
                self.assertNotIn("PRIVATE", str([record,health]))
                self.assertEqual(record["actions"], ["recheck_link"] if address == url else [])
