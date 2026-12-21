from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from archives import links, normalize, review_lanes, scan, sitemap
from read_archive import segments
from video_queue import reconcile, third_party


class Archives(unittest.TestCase):
    def test_external_recordings_are_only_leads(self):
        rows = []
        people = [{"id": "demo", "name": "Jane Doe"}]
        hits = [{"title": title, "url": url, "objectID": "101"} for title, url in [
            ("Jane Doe interviewed", "https://youtu.be/0123456789A"),
            ("Jane Doe keynote", "https://www.youtube.com/watch?v=0123456789A&t=33"),
            ("Jane Doe Jr", "https://example.com/watch?v=0123456789B"),
            ("Jane Does", "https://youtu.be/0123456789C"),
        ]]
        self.assertEqual(third_party(rows, people, lambda _: hits), [])
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["status"], "verify_identity")
        self.assertEqual(rows[0]["video"], "0123456789A")

    def test_podcast_directory_only_matches_guest(self):
        raw = b'<a href="/guest-3/">Episode</a><a href="/unrelated/">Wrong</a><a href="https://youtu.be/wyM8cSv85hk">Other video</a>'
        rows = list(
            links(
                raw,
                "https://example.org/podcast/",
                {"kind": "guest", "pattern": r"^/guest(-[0-9]+)?/$"},
            )
        )
        self.assertEqual(
            rows, [("https://example.org/guest-3/", "Episode", "interview")]
        )

    def test_links(self):
        html = b"""<h2>One <b>talk</b></h2>
        <iframe src="https://www.youtube-nocookie.com/embed/wyM8cSv85hk"></iframe>
        <iframe src="https://player.vimeo.com/video/12345"></iframe>
        <a href="/posts/a">New <em>post</em></a>
        <a href="https://example.net/posts/b">Wrong blog</a>
        <a href="http://localhost/posts/a">Not public</a>"""
        rows = list(
            links(
                html, "https://example.org/", dict(pattern="^/posts/", kind="writing")
            )
        )
        self.assertEqual(
            rows,
            [
                (normalize("https://youtu.be/wyM8cSv85hk?t=60"), "One talk", "video"),
                ("https://vimeo.com/12345", "One talk", "video"),
                ("https://example.org/posts/a", "New post", "writing"),
            ],
        )
        self.assertTrue(
            any(
                r["video"].startswith("vimeo:") and r["status"] == "find_transcript"
                for r in reconcile({}, "lauren-tan")
            )
        )

    def test_sitemap(self):
        self.assertEqual(
            sitemap(
                b'<urlset xmlns="urn:test"><url><loc>https://example.org/</loc></url></urlset>'
            ),
            ["https://example.org/"],
        )
        with self.assertRaises(ValueError):
            sitemap(b"<!DOCTYPE html><html/>")

    @patch("archives.github_page")
    def test_resume_and_author_check(self, request):
        def page(index, count, user="owner"):
            return dict(
                total_count=count,
                items=[
                    dict(
                        user=dict(login=user),
                        pull_request={},
                        html_url=f"https://github.com/group/repo/pull/{index}",
                        title="Fix a bug",
                        created_at=f"2020-01-0{index}T00:00:00Z",
                    )
                ],
            )

        request.side_effect = [page(9, 9), page(3, 3, "other"), page(2, 2), page(1, 1)]
        cfg, rows, issues = scan(
            dict(
                url="https://github.com/owner",
                kind="github",
                pattern="owner",
                before="2020-01-04T00:00:00Z",
            )
        )
        self.assertFalse(issues)
        self.assertEqual(request.call_args_list[1].args[-1], "2020-01-04T00:00:00Z")
        self.assertEqual([r[0][-1] for r in rows], ["9", "2", "1"])
        self.assertIsNone(cfg["before"])

    def test_review_lanes(self):
        rows = [
            dict(
                person="p",
                kind="pull_request",
                title=title,
                url=f"https://github.com/group/repo/pull/{i}",
                status="verify_identity",
            )
            for i, title in enumerate(
                [
                    "Fix compiler",
                    "Bump deps",
                    "New thing",
                    "Release",
                    "prevent regression",
                ],
                1,
            )
        ]
        result = review_lanes(rows)
        self.assertEqual(
            [u[-1] for u in result["p"]["pull_request"]["group/repo"]], ["5", "1", "3"]
        )
        self.assertEqual(len(rows), 5)

    def test_offsets_and_hashes(self):
        text = "Đọc thử 🔎 中文" * 10
        chunks = list(segments(text, 9))
        self.assertEqual("".join(c["text"] for c in chunks), text)
        self.assertEqual(chunks, list(segments(text, 9)))
        self.assertTrue(all(c["text"] == text[c["start"] : c["end"]] for c in chunks))
