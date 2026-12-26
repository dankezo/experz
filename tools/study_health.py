"""Availability hints for editors. No downloaded bodies are saved or published."""
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
from pathlib import Path
from urllib.parse import urldefrag, urlsplit
import json
import time

from discovery import now, save
from public_web import fetch
from registry import read_json


def targets(rows):
    groups = defaultdict(dict)
    for row in rows:
        for field in ("source", "transcript", "video"):
            if not row.get(field):
                continue
            url = urldefrag(row[field]).url
            host = urlsplit(url).hostname
            if host == "www.youtube.com" and row.get("video"):
                url = row["video"]
            groups[host].setdefault(url, []).append([row["id"], field])
    return list(groups.values())


def probe_host(group):
    robots = {}
    results = []
    paused = None
    for i, (url, refs) in enumerate(group.items()):
        if paused:
            results.append({"url": url, "references": refs, "status": "unverified",
                            "reason": "Host paused after " + paused})
            continue
        if i:
            time.sleep(0.6)
        item = {"url": url, "references": refs}
        try:
            payload, _, final = fetch(url, robots=robots)
            item.update(status="responded" if payload else "empty", final=final)
        except (OSError, HTTPException, ValueError, KeyError) as err:
            unavailable = str(err) in ("HTTP 404", "HTTP 410")
            item.update(status="unavailable" if unavailable else "unverified", reason=str(err))
            if str(err).startswith(("HTTP 429", "Cannot verify robots.txt")) or isinstance(err, TimeoutError):
                paused = str(err)
        results.append(item)
    return results


def run(folder=Path(".experz")):
    rows = read_json(folder / "study-targets.json")
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = [result for group in pool.map(probe_host, targets(rows)) for result in group]
    report = {"checked_at": now(), "studies": len(rows), "checks": results}
    save(folder / "study-health.json", report)
    counts = defaultdict(int)
    for item in results:
        counts[item["status"]] += 1
    print(f"Study sources for {len(rows)} studies · {json.dumps(counts)}")
    print("A response does not verify the claim, transcript, author or video playback.")


if __name__ == "__main__":
    run()
