"""Discover third-party coverage. All hits stay in the review queue."""
from datetime import datetime, timezone, timedelta
import json
import re
import time
from urllib.parse import urlencode, urlsplit
from http.client import HTTPException

from discovery import canonical, feed_entries, now, save
from public_web import fetch
from registry import ROOT, read_json

FEEDS = (
    "https://techcrunch.com/feed/",
    "https://www.theverge.com/rss/index.xml",
    "https://feeds.arstechnica.com/arstechnica/index",
    "https://www.phoronix.com/rss.php",
    "https://www.theguardian.com/technology/rss",
    "https://www.wired.com/feed/rss",
    "https://www.geekwire.com/feed/",
    "https://www.cnbc.com/id/19854910/device/rss/rss.html",
    "https://feeds.npr.org/1019/rss.xml",
)


def matches(person, title):
    # Search APIs also match commenters, partial names and unrelated handles.
    name = person["name"].replace("-", " ")
    variants = [name]
    if person["id"] == "linus-torvalds":
        variants += ["Torvalds"]
    if person["id"] == "mark-zuckerberg":
        variants += ["Zuckerberg"]
    normalized = re.sub(r"[-–—\s]+", " ", title)
    return any(re.search(r"(?<!\w)" + re.escape(n) + r"(?!\w)", normalized, re.I) for n in variants)


def proposal(person, title, url, via):
    if not title or not url or not matches(person, title):
        return
    try:
        link = canonical(url)
    except ValueError:
        return
    return dict(person=person["id"], title=title[:300], url=link, via=via,
                status="verify_subject_publisher_date")


def run():
    people = read_json(ROOT / "data/people.json")
    already = {row[key] for row in read_json(ROOT / "data/press.json")
               for key in ("url", "original") if key in row}
    results, errors, robots = {}, [], {}
    for feed in FEEDS:
        try:
            data = fetch(feed, robots=robots)[0]
            for item in feed_entries(data, feed):
                if item["url"] in already:
                    continue
                for p in people:
                    row = proposal(p, item["title"], item["url"], feed)
                    if row:
                        results[(row["person"], row["url"])] = row
        except (OSError, HTTPException, ValueError, KeyError, SyntaxError) as exc:
            errors.append([urlsplit(feed).hostname, str(exc)[:100]])
    since = int((datetime.now(timezone.utc)-timedelta(days=30)).timestamp())
    for p in people:
        time.sleep(0.5)
        params = urlencode(dict(query=p["name"], tags="story", hitsPerPage=50,
                                numericFilters=f"created_at_i>{since},points>4"))
        try:
            raw = fetch("https://hn.algolia.com/api/v1/search?"+params, robots=robots)[0]
            for h in json.loads(raw)["hits"]:
                if h.get("url") in already or not str(h.get("objectID","")).isdigit():
                    continue
                row = proposal(p,h.get("title"),h.get("url"),"HN")
                if not row:
                    continue
                row["discussion"] = dict(url="https://news.ycombinator.com/item?id="+h["objectID"],
                                         submitted=h["created_at"], points=h["points"],
                                         comments=h.get("num_comments"))
                key = (row["person"], row["url"])
                if results.get(key,{}).get("discussion",{}).get("points",0) <= h["points"]:
                    results[key] = row
        except (OSError, HTTPException, ValueError, KeyError, TypeError) as exc:
            errors.append([p["id"], str(exc)[:100]])
            if "429" in str(exc):
                errors.append(["HN","Rate limited. Remaining profiles skipped."])
                break
    ordered = sorted(results.values(), key=lambda row: row.get("discussion",{}).get("points",0), reverse=True)
    save(ROOT / ".experz/press-review.json", dict(checked_at=now(), items=ordered, errors=errors))
    print(f"Coverage · {len(ordered)} candidates · {len(errors)} warnings. Check publication dates separately from discussion timestamps.")


if __name__ == "__main__":
    run()
