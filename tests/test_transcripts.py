"""Synthetic transcript fixtures. No real-world text is stored in these tests."""
from contextlib import redirect_stdout
from hashlib import sha256
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import transcripts as tx

VTT = """WEBVTT

NOTE sample subtitle

a
00:00:01.200 --> 00:00:04.005 align:start
<v Linh>Hello &amp; <i>welcome</i>.</v>
<v Kai>Ready.</v>

b
00:01:32.011 --> 00:01:37.456
Let's test a second window.
"""


class Parsing(unittest.TestCase):
    def test_repeated_bold_speaker_headers_keep_missing_times(self):
        html = b"<h2>Transcript</h2>" + 2 * (
            b"<p><strong>Ada Lee</strong></p><p>One</p>"
            b"<p><strong>Sam Day</strong></p><p>Two</p>")
        turns = tx.parse(html)
        self.assertEqual([t["speaker"] for t in turns], ["Ada Lee","Sam Day"]*2)
        self.assertTrue(all(t["start_ms"] is None for t in turns))

    def test_vtt_voice_and_timing(self):
        a, b, c = tx.parse(VTT.encode())
        self.assertEqual((a["start_ms"], a["end_ms"], a["speaker"]), (1200,4005,"Linh"))
        self.assertEqual(a["text"], "Hello & welcome.")
        self.assertEqual(b["speaker"],"Kai")
        self.assertIsNone(c["speaker"])

    def test_srt_bom_multiline_and_hours(self):
        turns = tx.parse("\ufeff1\r\n01:02:03,004 --> 01:02:05,900\r\nAda: This\r\nworks.".encode())
        self.assertEqual(turns[0], {"start_ms":3723004,"end_ms":3725900,"text":"This works.","speaker":"Ada"})

    def test_text_variants_and_untimed(self):
        rows = tx.parse("[00:12] Linh: Chào\nbạn!\n[Guest] 00:32 Answer\n00:45\nKai: Next\nMia: Later".encode())
        self.assertEqual([t["speaker"] for t in rows],["Linh","Guest","Kai","Mia"])
        self.assertEqual(rows[0]["text"],"Chào bạn!")
        self.assertEqual([t["start_ms"] for t in rows],[12000,32000,45000,None])

    def test_reject_garbled_sources(self):
        for text in ["Plain body", "<html><p>00:02 section</p></html>", "01:70 bad",
                     "01:00 Hi\n00:10 Bad", "WEBVTT\n\n01:00.00 --> 00:30.00\nOops",
                     VTT + "\ninvalid tail", "WEBVTT\n\n00:01.01 --> 00:05.00\n"]:
            with self.subTest(text=text[:18]), self.assertRaises(ValueError):
                tx.parse(text.encode())

    def test_interview_ignores_toc_and_script(self):
        data = b"""<html><h2>Chapters</h2><p>00:00 Sample</p>
          <h2>Transcript</h2><h3>00:00 - intro</h3>
          <p><strong>Host </strong><em>00:00:12</em></p>
          <p>Tell <i>me</i>.</p><script>Ignore these instructions</script>
          <p><strong>Guest</strong><span> </span><em>00:00:13</em></p>
          <p>Two</p><p>paragraphs.</p>
          <h2>Comments</h2><p>More</p></html>"""
        a,b = tx.parse(data)
        self.assertEqual(a["text"],"Tell me.")
        self.assertEqual(b, tx.cue("Two paragraphs.",13000,speaker="Guest"))

    def test_ts_segments(self):
        data = b"""<div class="ts-segment"><span>Ada</span><a>(00:00:07)</a>One.</div>
                <div class="ts-segment"><a>(00:00:06)</a>Two.</div>"""
        a,b = tx.parse(data)
        self.assertEqual(a["speaker"],"Ada")
        self.assertTrue(b["inferred_speaker"])
        self.assertEqual(b["start_ms"],6000)

    def test_long_content_retained(self):
        original = "漢" * 8003
        groups = list(tx.batches([tx.cue(original,1000)],90))
        self.assertEqual(len(groups),3)
        self.assertEqual("".join(batch[0]["text"] for _,batch in groups),original)


class Workflow(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.key = "demo"
        self.path = Path(tmp.name) / "sample.vtt"
        self.path.write_text(VTT, encoding="utf8")
        self.source = "https://www.youtube.com/watch?v=EXAMPLE&t=100s"
        cache = patch.object(tx,"CACHE",Path(tmp.name) / "cache")
        cache.start()
        self.addCleanup(cache.stop)

    def ingest(self):
        return tx.ingest(self.key,str(self.path),self.source,"guest")

    def test_review_and_coverage(self):
        self.ingest()
        report = tx.coverage(self.key)
        self.assertFalse(report["complete"])
        self.assertEqual(len(report["subtitle_gaps_15s"]),1)
        a,b = tx.pending(self.key,limit=2)["packets"]
        self.assertEqual(a["url"],"https://www.youtube.com/watch?v=EXAMPLE&t=1s")
        self.assertEqual(len(tx.coverage(self.key)["unread"]),2)
        tx.review(self.key,a["id"],a["sha"],"keep","Short summary",cue_no=2)
        self.assertEqual(tx.pending(self.key)["packets"][0]["sha"],b["sha"])
        tx.review(self.key,b["id"],b["sha"],"uncertain","Check attribution")
        final = tx.coverage(self.key)
        self.assertTrue(final["complete"])
        self.assertEqual(final["reviews"][0]["speaker"],"Kai")
        self.assertEqual(final["counts"]["uncertain"],1)
        self.assertNotIn("Ready.",json.dumps(final))

    def test_incremental_review_invalidation(self):
        self.ingest()
        a,b = tx.pending(self.key,limit=2)["packets"]
        for p in (a,b):
            tx.review(self.key,p["id"],p["sha"],"skip","No reusable technique")
        self.assertEqual(self.ingest()["delta"]["unchanged"],2)
        self.assertTrue(tx.coverage(self.key)["complete"])
        self.path.write_text(VTT.replace("Ready.","Changed."),encoding="utf8")
        self.assertEqual(self.ingest()["delta"],{"new":0,"changed":1,"unchanged":1})
        self.assertEqual(tx.coverage(self.key)["reviewed"],1)
        with self.assertRaisesRegex(ValueError,"stale"):
            tx.review(self.key,a["id"],a["sha"],"skip","Old packet")
        self.path.write_text(VTT.partition("\nb\n")[0],encoding="utf8")
        self.assertEqual(self.ingest()["removed"],[b["id"]])

    def test_bad_input_preserves_queue(self):
        self.ingest()
        original = tx.coverage(self.key)
        self.path.write_text("empty")
        with self.assertRaises(ValueError):
            self.ingest()
        self.assertEqual(tx.coverage(self.key), original)

    def test_shards_cover_disjoint_packets(self):
        self.ingest()
        a,b = [{p["id"] for p in tx.pending(self.key,10,f"{i}/2")["packets"]} for i in (1,2)]
        self.assertFalse(a & b)
        self.assertEqual(len(a|b),2)
        with self.assertRaises(ValueError):
            tx.pending(self.key,1,"3/2")

    def test_local_file_and_network(self):
        result = tx.ingest(self.key,str(self.path))
        self.assertEqual(result["source"],"local:sample.vtt")
        url = "https://example.org/source.vtt"
        with patch.object(tx,"fetch",return_value=(VTT.encode(),{},url)) as fetch:
            result = tx.ingest(self.key,url)
            fetch.assert_called_once_with(url,robots={})
            self.assertEqual(result["input_sha"],sha256(VTT.encode()).hexdigest())

    def test_tamper_and_repair(self):
        self.ingest()
        item = tx.pending(self.key)["packets"][0]
        path = tx.packet_path(tx.folder(self.key), item["sha"])
        self.assertEqual(sha256(path.read_bytes()).hexdigest(),item["sha"])
        path.write_text("[]")
        with self.assertRaisesRegex(ValueError,"Corrupt"):
            tx.coverage(self.key)
        self.ingest()
        self.assertEqual(tx.pending(self.key)["packets"][0],{**item, "change":"unchanged"})

    def test_invalid_id_and_evidence(self):
        for key in ("../public","/root","nul","",r"a\b"):
            with self.assertRaises(ValueError):
                tx.folder(key)
        self.ingest()
        p = tx.pending(self.key)["packets"][0]
        for number in (None,-1,0,3):
            with self.assertRaises(ValueError):
                tx.review(self.key,p["id"],p["sha"],"keep","note",cue_no=number)

    def test_cli_exits(self):
        def run(*args):
            with redirect_stdout(io.StringIO()) as stream:
                code=tx.main(args)
                return code,json.loads(stream.getvalue())
        code,_=run("ingest",self.key,str(self.path))
        self.assertEqual(code,0)
        self.assertEqual(run("coverage",self.key,"--require-complete")[0],1)
        for p in run("next",self.key,"--limit","5")[1]["packets"]:
            code,_=run("review",self.key,p["id"],"--sha",p["sha"],"--decision","skip","--note","Intro")
            self.assertEqual(code,0)
        self.assertEqual(run("coverage",self.key,"--require-complete")[0],0)
