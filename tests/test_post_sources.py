from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from post_indexes import author_index, linux_posts
from post_x import Body, STATUS


class PostSources(unittest.TestCase):
    def test_x_embedded_links_keep_display_text(self):
        parser = Body()
        parser.feed('<blockquote><p lang="en">One &amp; two<br><br>'
                    '<a href="https://t.co/example">pic.twitter.com/AbC</a></p>'
                    'Other text</blockquote>')
        self.assertEqual("".join(parser.content), "One & two\n\npic.twitter.com/AbC")
        self.assertEqual(parser.links, [{"label": "pic.twitter.com/AbC", "url": "https://t.co/example"}])
        self.assertFalse(STATUS.fullmatch("https://example.org/poteto/status/2097732320606507506"))
        self.assertEqual(STATUS.fullmatch("https://twitter.com/poteto/status/2097732320606507506?s=20")[1], "poteto")

    def test_repost_signature_is_not_the_account_in_the_envelope(self):
        parser = Body()
        parser.feed('<blockquote><p lang="en">Post</p> &mdash; Original '
                    '<a href="https://x.com/original/status/2134040401988227159?ref_src=twsrc">Date</a></blockquote>')
        self.assertEqual(parser.signature.groups(), ("original", "2134040401988227159"))

    def test_subject_indexes_do_not_confuse_other_authors(self):
        html = '<li><strong>Linux 7.0</strong>\n<ul><li><a name="07399" href="07399.html">Linus Torvalds</a><em>(Sun Apr 12 2026 - 17:06:55 EST)</em></ul>'
        self.assertEqual(list(linux_posts("2604.1", html))[0]["date"], "2026-04-12")
        self.assertEqual(list(linux_posts("2604.1", html.replace("Linus", "Other"))), [])
        item = '<a href="https://epublications.marquette.edu/zuckerberg_files_transcripts/2239" >Zuckerberg Facebook post announcing the launch of Meta Compute</a>'
        self.assertEqual(list(author_index(item))[0]["platform"], "Facebook")
        self.assertEqual(list(author_index(item.replace("Zuckerberg", "Other"))), [])
