"""Public X permalinks from HN submissions. Validate by oEmbed author, queue for PR review."""
import argparse
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".experz" / "x-posts"
STATUS = re.compile(r"https?://(?:www\.|mobile\.)?(?:twitter|x)\.com/(\w+)/status/(\d{15,20})(?:[/?#].*)?$", re.I)


class Body(HTMLParser):
    def __init__(self):
        super().__init__()
        self.content = []
        self.signature = None
        self.active = False
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == "p":
            self.active = True
            self.lang = dict(attrs).get("lang")
        if not self.active and tag == "a" and self.content:
            self.signature = STATUS.fullmatch(dict(attrs).get("href") or "")
        if self.active and tag == "br":
            self.content.append("\n")
        if self.active and tag == "a":
            self.anchor = len(self.content), dict(attrs).get("href")

    def handle_data(self, text):
        if self.active:
            self.content.append(text)

    def handle_endtag(self, tag):
        if tag == "p":
            self.active = False
        if self.active and tag == "a":
            start, href = self.anchor
            label = "".join(self.content[start:])
            if label and href and href.startswith("https://"):
                self.links.append({"label": label, "url": href})


def get(url):
    with urlopen(Request(url, headers={"User-Agent": "ExperzBot/1.0"}), timeout=9) as r:
        return json.loads(r.read(5_000_000))


def discover(person):
    for link in person["links"]:
        match = re.fullmatch(r"https://x.com/(\w+)/?", link["url"])
        if not match:
            continue
        name = match[1]
        for page in range(5):
            params = {"query": name + " status", "tags": "story", "page": page,
                      "hitsPerPage": 200, "typoTolerance": "false", "restrictSearchableAttributes": "url"}
            try:
                data = get("https://hn.algolia.com/api/v1/search_by_date?" + urlencode(params))
            except Exception as e:
                print(name, str(e))
                break
            for row in data["hits"]:
                found = STATUS.fullmatch(row.get("url") or "")
                if found and found[1].lower() == name.lower():
                    yield person["id"], name, found[2]
            if page + 1 >= data["nbPages"]:
                break


def verify(row):
    person, name, number = row
    path = OUT / (number + ".json")
    if path.exists() and time.time() - path.stat().st_mtime < 7*86400 and json.loads(path.read_text(encoding="utf8")).get("signed_status") == number:
        return
    url = f"https://x.com/{name}/status/{number}"
    try:
        data = get("https://publish.x.com/oembed?url=" + url)
        actual = STATUS.fullmatch(data["url"])
        if (not actual or actual[2] != number or actual[1].lower() != name.lower()
                or data["author_url"].lower() != ("https://x.com/" + name.lower())):
            return
        parsed = Body()
        parsed.feed(data["html"])
        if not parsed.signature or parsed.signature[1].lower() != name.lower() or parsed.signature[2] != number:
            return
        date = datetime.fromtimestamp(((int(number) >> 22) + 1288834974657) / 1000, timezone.utc)
        item = dict(person=person, url=url, date=date.date().isoformat(),
                    signed_status=number, lang=parsed.lang, text="".join(parsed.content), links=parsed.links)
        if item["text"]:
            path.write_text(json.dumps(item, ensure_ascii=False), encoding="utf8")
    except Exception as e:
        print(number, str(e))
    finally:
        time.sleep(.35)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--new", action="store_true", help="Check up to 50 unseen URLs, newest first")
    args = parser.parse_args()
    OUT.mkdir(exist_ok=True, parents=True)
    people = json.loads((ROOT / "data/people.json").read_text(encoding="utf8"))
    with ThreadPoolExecutor(max_workers=3) as pool:
        rows = set(r for group in pool.map(lambda p: list(discover(p)), people) for r in group)
        known = {post["url"].split("/")[-1]
                 for f in (ROOT / "data").glob("posts-*.json")
                 for post in json.loads(f.read_text(encoding="utf8"))
                 if STATUS.fullmatch(post["url"])}
        candidates = sorted(rows, key=lambda r: -int(r[2]))
        if args.new:
            candidates = [r for r in candidates if r[2] not in known][:50]
        print(len(candidates), "permalinks")
        list(pool.map(verify, candidates))
    review = []
    for _, _, number in candidates:
        path = OUT / (number + ".json")
        if path.exists() and number not in known:
            row = json.loads(path.read_text(encoding="utf8"))
            if row.get("signed_status") != number:
                continue
            review.append({k: row[k] for k in ("person", "date", "url", "lang")})
    (OUT.parent / "x-review.json").write_text(json.dumps(review, indent=2), encoding="utf8")
    print(len(list(OUT.glob("*.json"))), "for editorial review")
