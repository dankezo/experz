"""Prepare local evidence packets for reviewed author directories. Never export article bodies."""

import argparse
import hashlib
from http.client import HTTPException
import re
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit

from discovery import now, save
from public_web import fetch
from registry import ROOT, read_json


def segments(text, size=2400):
    for start in range(0, len(text), size):
        excerpt = text[start : start + size]
        yield {
            "start": start,
            "end": start + len(excerpt),
            "text": excerpt,
            "sha256": hashlib.sha256(excerpt.encode()).hexdigest(),
        }


def process(batch, reuse=False):
    from trafilatura import extract

    robots = {}
    output = []
    for row in batch:
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", row["id"]):
            raise ValueError("Invalid article ID")
        path = ROOT / ".experz" / "articles" / (row["id"] + ".json")
        cached = read_json(path) if path.exists() else {}
        if cached.get("url") != row["url"]:
            cached = {}
        record = {"id": row["id"], "url": row["url"], "person": row["person"]}
        # Respect the publisher's request to keep this blog out of AI archives.
        if urlsplit(row["url"]).hostname == "jvns.ca":
            output.append({**record, "status": "link_only"})
            continue
        if reuse and cached.get("chunks") and cached.get("sha256"):
            record.update(
                sha256=cached["sha256"],
                chunks=len(cached["chunks"]),
                status="needs_review",
            )
            output.append(record)
            continue
        try:
            data, headers, final = fetch(
                row["url"], robots=robots, validators=cached.get("validators", {})
            )
            if data is not None:
                if urlsplit(final).hostname != urlsplit(row["url"]).hostname:
                    raise ValueError("Redirect to different publication")
                text = extract(
                    data,
                    include_tables=True,
                    include_comments=False,
                    output_format="markdown",
                    include_links=True,
                    url=final,
                )
                if not text or len(text) < 100:
                    raise ValueError("Empty or short extraction")
                digest = hashlib.sha256(text.encode()).hexdigest()
                validators = {
                    k: headers[v]
                    for k, v in [
                        ("If-None-Match", "etag"),
                        ("If-Modified-Since", "last-modified"),
                    ]
                    if headers.get(v)
                }
                cached = {
                    **record,
                    "captured": now(),
                    "sha256": digest,
                    "validators": validators,
                    "chunks": list(segments(text)),
                }
                save(path, cached)
            record.update(
                sha256=cached["sha256"],
                chunks=len(cached["chunks"]),
                status="needs_review",
            )
        except (ValueError, OSError, HTTPException, KeyError, RuntimeError) as e:
            record.update(status="retry", error=str(e))
        output.append(record)
        time.sleep(0.65)
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--person")
    parser.add_argument(
        "--reuse",
        action="store_true",
        help="Use existing snapshots and fetch only missing ones",
    )
    args = parser.parse_args()
    sources = {}
    queue = read_json(ROOT / "data/library.json")
    for path in (ROOT / "data/activity").glob("*.json"):
        for entry in read_json(path):
            if entry["kind"] in ("post", "talk") and urlsplit(
                entry["url"]
            ).hostname in {
                "www.no.lol",
                "www.tmaker.io",
                "scale.com",
                "borischerny.com",
                "hyperbo.la",
                "karpathy.github.io",
                "www.gatesfoundation.org",
                "news.harvard.edu",
                "about.fb.com",
                "arxiv.org",
                "www.w3.org",
                "saasclub.io",
            }:
                queue.append({**entry, "kind": "writing"})
    for row in queue:
        if row["kind"] == "writing" and (
            not args.person or row["person"] == args.person
        ):
            sources.setdefault(urlsplit(row["url"]).hostname, []).append(row)
    if not sources:
        parser.error("No articles configured")
    with ThreadPoolExecutor(max_workers=4) as pool:
        queue = [
            r
            for batch in pool.map(
                lambda group: process(group, args.reuse), sources.values()
            )
            for r in batch
        ]
    target = (
        ROOT
        / ".experz"
        / ("article-queue" + ("-" + args.person if args.person else "") + ".json")
    )
    save(target, {"items": queue})
    print(
        len(queue),
        "articles,",
        sum(r.get("chunks", 0) for r in queue),
        "segments,",
        sum(r["status"] == "retry" for r in queue),
        "to retry",
    )
