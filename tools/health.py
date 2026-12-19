"""Probe published anchors. Report changes for editorial review, never auto-correct."""
from collections import defaultdict
from hashlib import sha256
from html.parser import HTMLParser
from http.client import HTTPException
import json
from pathlib import Path
from urllib.parse import urldefrag, urlsplit, parse_qs, unquote
from discovery import now, save
from public_web import fetch
from registry import ROOT, read_json


class Anchors(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.words = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1
        self.ids.update(v for k, v in attrs if k in ("id", "name") and v)

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip = max(0, self.skip - 1)

    def handle_data(self, data):
        if not self.skip:
            self.words.extend(data.split())


def run(folder=Path(".experz")):
    previous = folder / "health-cache.json"
    cache = read_json(previous) if previous.exists() else {}
    items, robots, groups = [], {}, defaultdict(list)
    for card in read_json(ROOT / "data/techniques.json"):
        url, fragment = urldefrag(card["source"]["url"])
        p = urlsplit(url)
        if p.hostname == "www.youtube.com" and "v" in parse_qs(p.query):
            url = "https://www.youtube.com/watch?v=" + parse_qs(p.query)["v"][0]
        groups[url].append((card["id"], unquote(fragment)))
    for url, refs in groups.items():
        item = {"url": url, "techniques": [k for k, _ in refs]}
        try:
            payload, _, final = fetch(url, robots=robots)
            page = Anchors()
            page.feed(payload.decode("utf-8", errors="replace"))
            digest = sha256(" ".join(page.words).encode()).hexdigest()
            missing = []
            plain = " ".join(page.words).casefold()
            for key, fragment in refs:
                anchor, _, phrase = fragment.partition(":~:text=")
                if (anchor and anchor not in page.ids) or (phrase and phrase.casefold() not in plain):
                    missing.append(key)
            state = "baseline" if url not in cache else "stable" if digest == cache[url] else "changed"
            item.update(status=state, final=final, missing_anchors=missing, sha256=digest)
            cache[url] = digest
        except (OSError, HTTPException, ValueError, KeyError) as err:
            item.update(status="unavailable" if str(err) in ("HTTP 404", "HTTP 410") else "unverified", reason=str(err))
        items.append(item)
    save(previous, cache)
    save(folder / "health.json", {"checked_at": now(), "sources": items})
    return items


if __name__ == "__main__":
    print(json.dumps(run(), indent=2))
