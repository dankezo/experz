"""Find public announcement permalinks in LKML and Marquette's Zuckerberg Files."""
import json
import re
from datetime import datetime, timedelta, timezone
from html import unescape
from http.client import HTTPException

from discovery import save
from public_web import fetch
from registry import ROOT, read_json

MARQUETTE = "https://epublications.marquette.edu/zuckerberg_files_transcripts/"
LKML = "https://lkml.iu.edu/hypermail/linux/kernel/"


def author_index(html):
    for number, platform, title in re.findall(
        r'href="https://epublications\.marquette\.edu/zuckerberg_files_transcripts/(\d+)/?"\s*>'
        r'Zuckerberg (Facebook|Threads|Instagram) (posts? [^<]+)</a>', html
    ):
        yield {"person": "mark-zuckerberg", "via": MARQUETTE + number + "/",
               "platform": platform, "subject": unescape(title)}


def linux_posts(week, html):
    for title, page, date in re.findall(
        r'<li><strong>(Linux \d+\.\d+(?:-rc\d+)?)</strong>\s*<ul><li>'
        r'<a [^>]*href="(\d+\.html)">Linus Torvalds</a><em>\(\w+ (\w+ \d+ \d{4})', html
    ):
        yield {"person": "linus-torvalds", "url": LKML + week + "/" + page,
               "date": datetime.strptime(date, "%b %d %Y").date().isoformat(),
               "title": title, "lang": "en"}


def main():
    seen = {p[k] for file in (ROOT / "data").glob("posts-*.json")
            for p in read_json(file) for k in ("via", "url") if k in p}
    robots, errors, queue = {}, {}, []

    def page(url):
        try:
            return fetch(url, robots=robots)[0].decode("utf8", errors="replace")
        except (HTTPException, OSError, ValueError, KeyError) as error:
            errors[url] = str(error)[:120]
            return ""

    queue.extend(p for p in author_index(page(MARQUETTE)) if p["via"] not in seen)
    today = datetime.now(timezone.utc).date()
    weeks = {f"{d:%y%m}.{min(3, (d.day - 1) // 7)}" for offset in range(10)
             for d in [today - timedelta(days=offset)]}
    for week in sorted(weeks, reverse=True):
        html = page(LKML + week + "/subject.html")
        queue.extend(p for p in linux_posts(week, html) if p["url"] not in seen)
    save(ROOT / ".experz/post-index-review.json", {"items": queue, "errors": errors})
    print(json.dumps({"candidates": len(queue), "errors": errors}))


if __name__ == "__main__":
    main()
