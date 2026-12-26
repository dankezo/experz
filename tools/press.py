"""Discover third-party coverage. All hits stay in the review queue."""
from datetime import datetime, timezone, timedelta
import json
import re
import time
from urllib.parse import urlencode
from http.client import HTTPException
from concurrent.futures import ThreadPoolExecutor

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
    "https://www.theguardian.com/business/economics/rss",
    "https://www.lemonde.fr/economie/rss_full.xml",
    "https://www.ft.com/markets?format=rss",
    "https://www.cnbc.com/id/100003114/device/rss/rss.html",
    "https://www.nngroup.com/feed/rss/",
    "https://www.smashingmagazine.com/feed/",
    "https://www.quantamagazine.org/feed/",
    "https://thequantuminsider.com/feed/",
    "https://phys.org/rss-feed/physics-news/quantum-physics/",
    "https://news.mit.edu/rss/research",
    "https://www.theguardian.com/science/rss",
    "https://www.sciencedaily.com/rss/top/science.xml",
    "https://www.linux.com/feed/",
    "https://www.securityweek.com/feed/",
    "https://www.bleepingcomputer.com/feed/",
    "https://www.marketingdive.com/feeds/news/",
    "https://blog.hubspot.com/marketing/rss.xml",
    "https://www.ama.org/marketing-news/feed/",
    "https://www.theguardian.com/society/health/rss",
)


def matches(person, title):
    # Search APIs also match commenters, partial names and unrelated handles.
    name = person["name"].replace("-", " ")
    variants = [name]
    variants += {
        "jim-simons": ["James Simons", "James Harris Simons"],
        "don-norman": ["Donald Norman", "Donald A. Norman"],
        "robert-shiller": ["Robert J. Shiller"],
    }.get(person["id"], [])
    if person["id"] == "linus-torvalds":
        variants += ["Torvalds"]
    if person["id"] == "mark-zuckerberg":
        variants += ["Zuckerberg"]
    normalized = re.sub(r"[-–—\s]+", " ", title)
    return any(re.search(r"(?<!\w)" + re.escape(n) + r"(?!\w)", normalized, re.I) for n in variants)


def proposal(person, title, url, via, summary=""):
    if not title or not url:
        return
    where = "headline" if matches(person,title) else "summary"
    if where == "summary" and not matches(person,summary):
        return
    try:
        link = canonical(url)
    except ValueError:
        return
    return dict(person=person["id"], title=title[:300], url=link, via=via, matched=where,
                status="verify_subject_publisher_date")


def scan_feed(feed):
    robots = {}
    for attempt in range(2):
        try:
            raw, _, final = fetch(feed, robots=robots)
            entries = list(feed_entries(raw, final, include_summary=True))
            if not entries:
                raise ValueError("No usable entries")
            return entries, None
        except (OSError, HTTPException) as exc:
            if attempt:
                return [], str(exc)[:100]
            time.sleep(2)
        except (ValueError, KeyError, SyntaxError) as exc:
            return [], str(exc)[:100]


def review_window(current, previous, people, already, checked):
    """Keep unreviewed links across short RSS windows, without changing their age."""
    cutoff = (datetime.fromisoformat(checked) - timedelta(days=30)).isoformat(timespec="seconds")
    merged = {}
    for row in previous.get("items", []):
        seen = row.get("first_seen") or previous.get("checked_at", "")
        if (row["person"] in people and row["url"] not in already
                and cutoff < seen <= checked):
            merged[(row["person"], row["url"])] = {**row, "first_seen": seen}
    for key, row in current.items():
        if row["url"] in already:
            continue
        old = merged.get(key, {})
        merged[key] = {**old, **row, "first_seen": old.get("first_seen", checked),
                       "last_seen": checked}
    return sorted(merged.values(), key=lambda r: (
        r.get("last_seen", "") == checked, r.get("discussion", {}).get("points", 0),
        r["first_seen"]), reverse=True)


def run():
    people = read_json(ROOT / "data/people.json")
    already = {row[key] for row in read_json(ROOT / "data/press.json")
               for key in ("url", "original") if key in row}
    results, errors, robots = {}, [], {}
    counts = {}
    with ThreadPoolExecutor(4) as pool:
        for feed, (entries, error) in zip(FEEDS, pool.map(scan_feed, FEEDS)):
            if error:
                errors.append([feed, error])
                continue
            counts[feed] = len(entries)
            for item in entries:
                if item["url"] in already:
                    continue
                for p in people:
                    row = proposal(p, item["title"], item["url"], feed, item["summary"])
                    if row:
                        results[(row["person"], row["url"])] = row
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
    path = ROOT / ".experz/press-review.json"
    checked = now()
    previous = read_json(path) if path.exists() else {}
    ordered = review_window(results, previous, {p["id"] for p in people}, already, checked)
    save(path, dict(checked_at=checked, items=ordered, errors=errors, feeds=counts))
    print(f"RSS · {len(counts)}/{len(FEEDS)} feeds · {sum(counts.values())} entries checked")
    print(f"Coverage · {len(ordered)} candidates · {len(errors)} warnings. Check publication dates separately from discussion timestamps.")


if __name__ == "__main__":
    run()
