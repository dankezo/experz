import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from video_queue import apply_review, discover_texts, reconcile
from video_metadata import publisher_info
from registry import ROOT, read_json


class Review(unittest.TestCase):
    def test_all_audited_rows_match_an_actual_recording(self):
        rows = reconcile({})
        records = read_json(ROOT / "data/transcript-sources.json")["items"]
        review = read_json(ROOT / "data/video-review.json")["items"]
        mapping = {(r["person"], r["video"]): r for r in rows}
        self.assertEqual(len(mapping), len(rows))
        self.assertEqual(len({(r["person"], r["video"]) for r in review}), len(review))
        apply_review(rows, review, records)
        for item in review:
            if item["decision"] in ("indexed", "clip"):
                row = mapping[item["person"], item["video"]]
                self.assertEqual(row["source_id"], item["source_id"])
                self.assertEqual(bool(row["recording"].get("clip")), item["decision"] == "clip")
                self.assertIn(row["source_id"], records)
            else:
                self.assertTrue(item["reason"].strip())
        for key, source in records.items():
            row = mapping[source["person"], source["video"]]
            self.assertIn(key, [row.get("study"), row.get("source_id")])
            self.assertEqual(row["status"], source["status"])
            text = source.get("text", {})
            self.assertEqual(source["status"] == "text_ready",
                             text.get("kind") in ("author_notes", "publisher", "third_party"))
            if text:
                self.assertTrue(text["url"].startswith("https://"))
                self.assertIn(text["lang"], ("en", "ar", "es", "vi", "zh", "fr", "ru"))
            if source["status"] == "captions_only":
                self.assertTrue(source["tracks"])
            for track in source.get("tracks", []):
                self.assertEqual(set(track), {"kind", "lang"})
                if source.get("chat_excluded"):
                    self.assertEqual(track["kind"], "asr")

    def test_decisions_do_not_leak_across_people_or_changed_videos(self):
        rows = [dict(person=p, video="a", status="verify_identity") for p in ["A", "B"]]
        rows.append(dict(person="A", video="b", source_id="id", status="find_transcript"))
        apply_review(rows, [dict(person="A", video="a", decision="duplicate", reason="test")],
                     {"id": dict(person="A", video="a", status="text_ready")})
        self.assertEqual([r["status"] for r in rows], ["duplicate", "verify_identity", "find_transcript"])

    def test_chat_and_signed_urls_never_exported(self):
        sample = {"videoDetails": {"videoId": "a", "channelId": "UC" + "x"*22,
                                   "title": "Talk", "author": "Channel", "lengthSeconds": 99},
                  "captions": {"playerCaptionsTracklistRenderer": {"captionTracks": [
                      {"name": {"simpleText": "Twitch Chat"}, "languageCode": "en"},
                      {"kind":"asr", "languageCode": "en-US", "baseUrl":"secret"},
                  ]}}}
        meta = publisher_info(("var ytInitialPlayerResponse = " + json.dumps(sample)).encode(), "a")
        self.assertEqual(meta["tracks"], [{"lang": "en-US", "kind": "asr"}])
        self.assertNotIn("secret", json.dumps(meta))

    def test_sitemaps_only_generate_exact_unreviewed_candidates(self):
        vid = "x"*11
        rows = [dict(person=str(i), video=vid, status="captions_only") for i in range(2)]
        rows.append(dict(person="C", video=vid, status="partial_notes"))
        link = "https://realalpha.app/v/" + vid + "/"

        def get(url, robots):
            if "blumify" in url:
                raise ValueError("timeout")
            links = [link, link, link+"extra", link.replace("app/", "app.invalid/")]
            return "".join("<loc>"+x+"</loc>" for x in links).encode(), {}, url
        self.assertEqual(len(discover_texts(rows, get)), 1)
        for r in rows[:2]:
            self.assertEqual(r["transcript_candidates"], [link])
            self.assertEqual(r["status"], "captions_only")
        self.assertNotIn("transcript_candidates", rows[2])
