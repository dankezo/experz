from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from post_feeds import ACCOUNTS, candidate, facets, scan
from registry import ROOT, read_json


class PublicFeeds(unittest.TestCase):
    def test_reviewed_post_translations(self):
        for item in read_json(ROOT / "data/posts-open.json"):
            if item.get("text"):
                self.assertLessEqual(len(item["text"].split()), 25)
            translations = item["translations"]
            for language in ("vi", "fr", "es"):
                self.assertNotRegex(translations.get(language, ""), "[А-Яа-яЁё]")
            for translation in translations.values():
                for link in item.get("links", []):
                    self.assertIn(link["label"], translation)

    person = "anthony-fu"
    handle, did = ACCOUNTS[person]

    def setUp(self):
        self.account = {"did": self.did, "handle": self.handle}
        self.post = {
            "uri": f"at://{self.did}/app.bsky.feed.post/3mnninc6ztp2i",
            "cid": "revision1",
            "record": {"text": "An example", "$type": "app.bsky.feed.post",
                       "createdAt": "2025-02-03T00:00:00+02:00"},
            "author": self.account,
        }

    def test_identity_and_replies(self):
        self.assertIsNone(candidate(self.person, {"post": self.post, "reason": "repost"}))
        self.post["record"]["reply"] = {"parent": {}}
        self.assertIsNone(candidate(self.person, {"post": self.post}))
        del self.post["record"]["reply"]
        self.post["uri"] = self.post["uri"].replace(self.did, "did:plc:someone")
        with self.assertRaises(ValueError):
            candidate(self.person, {"post": self.post})
        with patch("post_feeds.query", return_value=self.account):
            with self.assertRaises(ValueError):
                scan(self.person, {"another.example"}, {})
            with self.assertRaises(ValueError):
                scan("bill-gates", {self.handle}, {})

    def test_labels_use_byte_offsets_not_codepoints(self):
        link = {"$type": "app.bsky.richtext.facet#link", "uri": "https://example.org"}
        record = {"text": "🗂 docs", "facets": [{"index": {"byteStart": 5, "byteEnd": 9},
                                              "features": [link]}]}
        self.assertEqual(facets(record), [{"label": "docs", "url": link["uri"]}])
        link["uri"] = "javascript:alert(1)"
        self.assertEqual(facets(record), [])

    def test_cursor_loop_dedup_and_timezone(self):
        page = {"feed": [{"post": self.post}], "cursor": "next"}
        with patch("post_feeds.query", side_effect=[self.account, page, page]) as query:
            items, status = scan(self.person, {self.handle}, {})
            self.assertEqual(query.call_args.kwargs["cursor"], "next")
            self.assertEqual(status, "repeated_cursor")
            self.assertEqual(len(items), 1)
            self.assertEqual(items[0]["date"], "2025-02-02")
