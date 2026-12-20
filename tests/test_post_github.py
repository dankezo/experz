from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import post_github


class PullReview(unittest.TestCase):
    def test_owner_is_the_author_not_repository(self):
        item = dict(html_url="https://github.com/other/project/pull/3",
                    user={"login": "Example", "type": "User"},
                    pull_request={"url": "example"}, title="Fix slow parsing",
                    created_at="2026-12-16T01:20:00Z")
        def match(**updates):
            return post_github.candidate("owner", "example", {**item, **updates})

        self.assertEqual(match()["authorLogin"], "Example")
        self.assertEqual(match()["date"], "2026-12-16")
        self.assertIsNone(match(user={"login": "someone", "type": "User"}))
        self.assertIsNone(match(user={"login": "Example", "type": "Bot"}))
        self.assertIsNone(match(draft=True))
        self.assertIsNone(match(pull_request=None))
        self.assertIsNone(match(html_url="https://github.com.example/test/project/pull/2"))

    @patch("post_github.request_page")
    def test_pagination_overlap_and_incomplete_search(self, request):
        def page(*ids, partial=False):
            return dict(total_count=3, incomplete_results=partial,
                        items=[{"html_url": str(item)} for item in ids])

        request.side_effect = [page(1, 2), page(2, 3, partial=True)]
        result = post_github.query("owner", "2026-12-01")
        self.assertTrue(result["incomplete_results"])
        self.assertEqual([row["html_url"] for row in result["items"]], ["1", "2", "3"])
