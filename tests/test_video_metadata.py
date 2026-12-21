import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from video_metadata import inspect_leads, publisher_info


def body(vid):
    data = {"videoDetails": {"videoId": vid, "title": "Talk", "author": "Publisher",
                             "channelId": "UC" + "a" * 22, "lengthSeconds": "150",
                             "shortDescription": "0:00 Intro\n1:01 Detail\n1:01 Repeat\n2:05 End\n2:59 Late"},
            "playabilityStatus": {"playableInEmbed": False}}
    return ("var ytInitialPlayerResponse = " + json.dumps(data) + ";").encode()


class WatchMetadata(unittest.TestCase):
    def test_publisher_is_not_the_submitter(self):
        vid = "a" * 11
        result = publisher_info(body(vid), vid)
        self.assertEqual(result["possible_chapters"], [0, 61, 125])
        self.assertFalse(result["embed_flag"])
        self.assertNotIn("shortDescription", result)
        with self.assertRaises(ValueError):
            publisher_info(body(vid), "b" * 11)

    def test_fair_bounded_review_without_promoting_leads(self):
        rows = [{"person": who, "video": key * 11, "status": "verify_identity", "title": "HN"}
                for who, key in [("a", "A"), ("a", "B"), ("c", "C"), ("d", "C")]]
        calls = []

        def fetch(url, robots):
            vid = url[-11:]
            calls.append(vid)
            return body(vid), {}, url
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "cache.json"
            self.assertEqual(inspect_leads(rows, path, 2, get=fetch), [])
            self.assertEqual(calls, ["A" * 11, "C" * 11])
            self.assertEqual(rows[3]["metadata_review"]["publisher"]["title"], "Talk")
            self.assertEqual(rows[3]["title"], "HN")
            self.assertEqual(rows[3]["status"], "verify_identity")
            inspect_leads(rows, path, 1, get=fetch)
            self.assertEqual(calls[-1], "B" * 11)

    def test_stop_on_rate_limit(self):
        def busy(url, robots):
            raise ValueError("HTTP 429")
        with tempfile.TemporaryDirectory() as tmp:
            rows = [{"person":"a","video":ch * 11,"status":"verify_identity"} for ch in "abc"]
            errors = inspect_leads(rows, Path(tmp) / "cache.json", 3, get=busy)
            self.assertEqual(len(errors), 1)
            self.assertNotIn("metadata_review", rows[1])
