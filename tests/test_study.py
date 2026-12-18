import sys
from pathlib import Path
import unittest
from unittest.mock import patch
from hashlib import sha256
import json

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from video_queue import video_id, reconcile
from retrieval import study


class Studies(unittest.TestCase):
    def test_watchlist_and_video_notes(self):
        self.assertEqual(video_id("https://youtu.be/wyM8cSv85hk?t=61"), "wyM8cSv85hk")
        self.assertIsNone(video_id("https://example.org/watch?v=wyM8cSv85hk"))
        with patch("transcripts.CACHE", Path("missing-test-queue")):
            rows = reconcile({"seen": {
                "lauren-tan|https://www.youtube.com/watch?v=wyM8cSv85hk": "hash",
                "lauren-tan|https://www.youtube.com/watch?v=ZZZZZZZZZZZ": "hash",
            }}, "lauren-tan")
        self.assertEqual(sum(r["video"]=="wyM8cSv85hk" for r in rows), 1)
        self.assertEqual(next(r for r in rows if r["video"]=="ZZZZZZZZZZZ")["status"], "verify_identity")
        self.assertFalse(any(r["person"] != "lauren-tan" for r in rows))

    def test_chapter_lookup_and_hash(self):
        row = dict(id="alpha", version="v1", url="studies/alpha.md", person="person",
                   title="Demo", summary="case", source="https://example.com",
                   hash=sha256(b"example").hexdigest(), video="https://www.youtube.com/watch?v=wyM8cSv85hk",
                   locator="p.2", sections=[dict(heading="Example", body="blind comparison")],
                   chapters=[dict(time=42, title="ordered tokens", note="count tokens")])
        index = json.dumps(dict(items=[row], locale="vi", version="v2")).encode()
        with patch("retrieval.read_bytes", return_value=index):
            self.assertEqual(study("dist", "ordered tokens")["results"][0]["seconds"],42)
            section=study("dist","blind comparison")["results"][0]
            self.assertTrue(section["editorial"])
            self.assertEqual(section["locator"], "p.2")
            self.assertEqual(study("dist","outofscope")["status"],"insufficient_evidence")
            with self.assertRaisesRegex(ValueError,"version mismatch"):
                study("dist",None,key="alpha",version="wrong")
            with self.assertRaisesRegex(ValueError,"hash mismatch"):
                study("dist",None,key="alpha")
        with patch("retrieval.read_bytes",side_effect=[index,b"example"]):
            self.assertEqual(study("dist",None,key="alpha")["markdown"],"example")
