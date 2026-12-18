"""Offline tests for trusted exports, untrusted URL handling and review boundaries."""
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from discovery import channel_entries, discover, draft, feed_entries, fingerprint, save, select_entries
from experz import parser, run
from public_web import check_url, fetch, resolve
from registry import by_id, validate_locator, validate
from retrieval import get, rank, sync


class Scratch(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name)


class Intake(Scratch):
    def test_public_video_titles_and_pinned_channel(self):
        url = "https://www.youtube.com/@example/videos"
        page = {"metadata":{"channelMetadataRenderer":{"externalId":"UC1","title":"Studio"}},
                "contents":[{"lockupViewModel":{"contentId":"abcdefghijk","metadata":{
                    "lockupMetadataViewModel":{"title":{"content":"New demo"}}}}},
                            {"videoRenderer":{"videoId":"01234567890","title":{"runs":[{"text":"Clip"}]}}}]}
        body = ("<script>var ytInitialData = "+json.dumps(page)+";</script>").encode()
        with self.assertRaisesRegex(ValueError,"Channel ID"):
            list(channel_entries(body,url,"UC2"))
        entries = list(channel_entries(body,url,"UC1"))
        self.assertEqual(entries[0]["url"],"https://www.youtube.com/watch?v=abcdefghijk")
        self.assertEqual(entries[1]["title"],"Clip")
        filtered = list(select_entries(entries+entries, {"include":["DEMO","clip"],"exclude":["Clip"]}))
        self.assertEqual(filtered,[entries[0]])

    def test_secondary_sources_fail_independently(self):
        url = "https://example.org/feed"
        watch, state = self.path / "watch.json", self.path / "state.json"
        save(watch,[{"person":"a","type":"feed","url":url,"optional":True},
                    {"person":"b","type":"feed","url":url+"/2","include":["Ada"]}])
        data = b"<rss><channel><item><link>/post</link><title>Other</title></item></channel></rss>"
        with patch("discovery.fetch",side_effect=[OSError("unavailable"),(data,{},url+"/2")]):
            result = discover(watch,state)
            self.assertEqual(len(result["warnings"]),1)
            self.assertFalse(result["errors"])
            self.assertFalse(result["candidates"])

    def test_private_networks_and_credentials(self):
        for url in ["http://example.org", "https://localhost", "https://127.1/",
                    "https://169.254.169.254/", "https://[::1]/", "https://local.internal",
                    "https://u:p@www.example.org", "https://a.org:8443"]:
            with self.subTest(url=url), self.assertRaises(ValueError):
                check_url(url)
        addresses = [(0,0,0,0,(ip,443)) for ip in ["8.8.8.8", "192.168.0.1"]]
        with patch("socket.getaddrinfo", return_value=addresses), self.assertRaises(ValueError):
            resolve("example.org")

    def test_redirect_checked_before_following(self):
        with patch("public_web.request_once", return_value=(302, {"location":"https://10.1.1.1"}, b"")) as call:
            with self.assertRaises(ValueError):
                fetch("https://example.org")
            self.assertEqual(call.call_count, 1)

    def test_disallowed_robots(self):
        with patch("public_web.request_once", return_value=(200, {}, b"User-agent: *\nDisallow: /private")) as call:
            with self.assertRaises(ValueError):
                fetch("https://example.org/private", robots={})
            self.assertEqual(call.call_count, 1)

    def test_no_dtd(self):
        with self.assertRaises(ValueError):
            list(feed_entries(b"<!DOCTYPE data><feed></feed>", "https://example.org"))

    def test_atom(self):
        atom = b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><link href="/post"/></entry></feed>'
        self.assertEqual(list(feed_entries(atom,"https://example.org"))[0]["url"], "https://example.org/post")

    def test_incremental_and_update(self):
        url = "https://example.org/feed"
        watch, state = self.path / "watch.json", self.path / "state.json"
        save(watch, [{"person":"a", "url":url, "type":"feed"}])
        feed = b"<rss><channel><item><link>/post</link><title>A</title></item></channel></rss>"
        outcomes = [(feed, {"etag":"test"}, url), (None, {}, url), (feed, {}, url),
                    (feed.replace(b">A<", b">B<"), {}, url), OSError("offline")]
        with patch("discovery.fetch", side_effect=outcomes) as call:
            self.assertEqual(discover(watch,state)["candidates"][0]["change"],"new")
            self.assertFalse(discover(watch,state)["candidates"])
            self.assertEqual(call.call_args.kwargs["validators"]["If-None-Match"],"test")
            self.assertFalse(discover(watch,state)["candidates"])
            self.assertEqual(discover(watch,state)["candidates"][0]["change"],"updated")
            before = state.read_bytes()
            self.assertTrue(discover(watch,state)["errors"])
            self.assertEqual(before, state.read_bytes())

    def test_private_draft(self):
        url = "https://example.org/post"
        html = b"<title>Demo</title><script>ignored()</script><p>" + b"word "*20 + b"</p>"
        with patch("discovery.fetch", return_value=(html, {"content-type":"text/html"}, url)):
            result = draft(url,"writer",self.path)
            data = Path(result["file"]).read_text(encoding="utf8")
            self.assertNotIn("ignored", data)
            self.assertEqual(json.loads(data)["status"], "unverified")
            self.assertEqual(len(json.loads(data)["passages"]),1)

    @patch.dict(os.environ, {"EXPERZ_API":"https://example.org/api", "EXPERZ_TOKEN":"testing"})
    def test_single_queue(self):
        with patch("experz.request_once",return_value=(200,{},b'{"ok": true}')) as call:
            for args in [["request","https://example.org/post","--name","Author"],
                         ["queue"],["queue","--id","1","--status","review"]]:
                run(parser().parse_args(args))
            self.assertEqual([x.args[1] for x in call.call_args_list], ["POST","GET","PATCH"])
            self.assertEqual(call.call_args.args[0],"https://example.org/api/requests/1")
            self.assertEqual(call.call_args.args[3]["Authorization"], "Bearer testing")


class Corpus(Scratch):
    def test_schema_and_links(self):
        self.assertGreater(validate()["techniques"], 0)

    def test_mismatched_video_time(self):
        source = {"url":"https://www.youtube.com/watch?v=abc&t=120s","locator":"02:00"}
        validate_locator(source)
        for invalid in ("", "TODO","02:01", "01:60"):
            with self.assertRaises(ValueError):
                validate_locator({**source, "locator":invalid})

    def test_invalid_id(self):
        for rows in [[{"id":"../file"}],[{"id":"a"},{"id":"a"}]]:
            with self.assertRaises(ValueError):
                by_id(rows)

    def test_rank(self):
        rows = [{"id":"a","title":"Tự động hóa"}, {"id":"b","title":"网络训练"}]
        self.assertEqual(rank(rows, "tu dong hoa")[0]["id"],"a")
        self.assertEqual(rank(rows, "如何训练")[0]["id"],"b")
        self.assertEqual(rank(rows,"orchids"),[])
        docs = [{"id":"a","keywords":["phát hiện điều sai"]},
                {"id":"b","summary":"Ảnh gắn nhãn sai."}]
        self.assertEqual(rank(docs,"Làm thế nào để phát hiện nhãn sai?")[0]["id"],"b")

    def test_hash_version_sync_and_stale_translation(self):
        base = str(self.path)
        payload = {"version":"v1","person":"author","id":"tech","text":{"vi":"old","en":"new"},
                   "source":{"lang":"en","url":"https://example.org","locator":"paragraph 2"},
                   "translations":{"vi":{"current":False}}}
        f = self.path / "techniques/tech.json"
        save(f,payload)
        entry = {"version":"v1","person":"author","id":"tech","hash":fingerprint(f.read_bytes())}
        save(self.path/"manifest.json",{"version":"1","techniques":[entry]})
        save(self.path/"index/vi/search.json",[entry])
        self.assertEqual(sync(base,"vi",self.path/"cache")["updated"], ["tech"])
        self.assertEqual(sync(base,"vi",self.path/"cache")["updated"], [])
        self.assertEqual(get(base,"tech","v1","vi")["text"],"new")
        self.assertEqual(get(base,"missing",None,"en")["status"],"insufficient_evidence")
        with self.assertRaisesRegex(ValueError,"version"):
            get(base,"tech","old","en")
        save(f, {**payload,"person":"other"})
        with self.assertRaisesRegex(ValueError,"SHA256"):
            get(base,"tech","v1","vi")
