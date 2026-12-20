"""Match the full roster against independent public channels. Never auto-publish."""
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
import re
import xml.etree.ElementTree as ET

from discovery import channel_entries, now, save
from public_web import fetch
from registry import ROOT, read_json

ALIASES = {
    "lauren-tan": ["poteto", "pstack"],
    "andrej-karpathy": ["Karpathy"],
    "tibo-louis-lucas": ["Tibo Maker", "Tibo Louis Lucas", "Thibault Louis-Lucas"],
    "tim-berners-lee": ["Tim Berners Lee"],
    "george-hotz": ["geohot"],
    "jacky-zhao": ["jackyzha0"],
    "anthony-fu": ["antfu"],
    "ryan-lopopolo": ["Lopopolo"],
    "matt-deitke": ["Matthew Deitke"],
}


def feed_items(body, expected):
    root = ET.fromstring(body)
    if root.findtext("{*}channelId") != expected:
        raise ValueError("Channel ID mismatch")
    for item in root.findall("{*}entry"):
        vid = item.findtext("{*}videoId", "")
        if item.findtext("{*}channelId") != expected or not re.fullmatch(r"[\w-]{11}", vid, re.ASCII):
            continue
        yield {"url": "https://www.youtube.com/watch?v=" + vid,
               "title": item.findtext("{*}title", "")[:240],
               "description": item.findtext(".//{*}description", "")[:2500],
               "date": item.findtext("{*}published", "")[:10]}


def channel(pair):
    handle, cid = pair
    if not re.fullmatch(r"UC[\w-]{22}", cid) or not re.fullmatch(r"[\w.-]+", handle):
        raise ValueError("Check video_channels.json")
    sources = ["https://www.youtube.com/feeds/videos.xml?channel_id=" + cid,
               "https://www.youtube.com/channel/" + cid + "/videos",
               "https://www.youtube.com/@" + handle + "/videos"]
    errors = []
    for i, url in enumerate(sources):
        try:
            data, _, final = fetch(url, robots=robots.copy())
            rows = list(channel_entries(data, final, cid) if i else feed_items(data, cid))
            if not rows:
                raise ValueError("Empty channel")
            return handle, rows, errors
        except (HTTPException, OSError, ValueError, KeyError, ET.ParseError, TypeError) as exc:
            errors.append(str(exc)[:140])
            if "429" in str(exc):
                break
    return handle, [], errors


robots = {}


def match_rows(people, channels, prior, stamp):
    terms = {}
    for p in people:
        names = [p["name"], *ALIASES.get(p["id"], [])]
        terms[p["id"]] = re.compile(r"(?<!\w)(?:" + "|".join(map(re.escape, names)) + r")(?!\w)", re.I)
    retained = {k: v for k, v in prior.items() if v["person"] in terms}
    stats = {}
    for handle, videos, errors in channels:
        stats[handle] = {"videos": len(videos), "warnings": errors, "matches": 0}
        for video in videos:
            for pid, term in terms.items():
                where = next((s for s in ("title", "description") if term.search(video.get(s, ""))), None)
                if not where:
                    continue
                stats[handle]["matches"] += 1
                key = pid + "|" + video["url"]
                retained[key] = dict(person=pid, url=video["url"], channel=handle,
                                     title=video["title"], matched_in=where,
                                     first_seen=retained.get(key, {}).get("first_seen", stamp),
                                     last_seen=stamp)
    return retained, stats


def scan(path):
    from public_web import require_permission
    prior = read_json(path)["candidates"] if path.exists() else {}
    sources = read_json(ROOT / "tools/video_channels.json")
    people = read_json(ROOT / "data/people.json")
    stamp = now()
    try:
        require_permission("https://www.youtube.com/", robots)
    except HTTPException as exc:
        raise ValueError(str(exc)) from exc
    with ThreadPoolExecutor(max_workers=2) as pool:
        found, stats = match_rows(people, pool.map(channel, sources.items()), prior, stamp)
    save(path, {"checked": stamp, "candidates": found, "channels": stats})
    return list(found.values()), stats
