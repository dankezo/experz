"""Inventory professional publications. Metadata is a lead, never proof of authorship."""

import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
import re
import time
import threading
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlencode
from xml.etree import ElementTree

from discovery import canonical, now, save
from public_web import fetch
from registry import ROOT, read_json
from video_queue import video_id


def normalize(raw):
    url = canonical(raw)
    vid = video_id(url)
    if vid:
        return "https://www.youtube.com/watch?v=" + vid
    if urlsplit(url).hostname == "player.vimeo.com":
        match = re.fullmatch(r"/video/(\d+)", urlsplit(url).path)
        if match:
            return "https://vimeo.com/" + match[1]
    return url


class Directory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.target = self.title = self.heading = ""
        self.links = []
        self.h = False
        self.paper_index = None
        self.paper_title = None

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if tag == "dt":
            self.paper_index = None
        if tag == "div" and "list-title" in (props.get("class") or "").split():
            self.paper_title = ""
        if tag == "a":
            self.target, self.title = props.get("href") or "", ""
        if tag in ("h2", "h3", "h4"):
            self.h, self.heading = True, ""
        if tag == "iframe" and props.get("src"):
            self.links.append((props["src"], self.heading, True))

    def handle_data(self, data):
        if self.paper_title is not None:
            self.paper_title += data
        if self.target:
            self.title += data
        if self.h:
            self.heading += data

    def handle_endtag(self, tag):
        if tag == "div" and self.paper_title is not None:
            if self.paper_index is not None:
                href, title, embed = self.links[self.paper_index]
                label = self.paper_title.strip().removeprefix("Title:").strip()
                self.links[self.paper_index] = (href, label or title, embed)
            self.paper_index = self.paper_title = None
        if tag in ("h2", "h3", "h4"):
            self.h = False
        if tag == "a" and self.target:
            if self.target.startswith("/abs/"):
                self.paper_index = len(self.links)
            self.links.append((self.target, self.title, False))
            self.target = ""


def sitemap(data):
    if re.search(rb"<!DOCTYPE|<!ENTITY", data, re.I):
        raise ValueError("DTD not accepted")
    root = ElementTree.fromstring(data.decode("utf-8-sig"))
    return [e.text.strip() for e in root.findall("./*/{*}loc") if e.text]


def links(data, source, cfg):
    doc = Directory()
    doc.feed(data.decode("utf8", "replace"))
    for href, title, embed in doc.links:
        try:
            url = normalize(urljoin(source, href))
        except ValueError:
            continue
        host = urlsplit(url).hostname
        if cfg["kind"] == "guest":
            # A multi-guest podcast index also links to unrelated recordings.
            if host != urlsplit(source).hostname or not re.fullmatch(
                cfg["pattern"], urlsplit(url).path
            ):
                continue
            kind = "interview"
        elif video_id(url) or (host == "vimeo.com" and embed):
            kind = "video"
        elif embed:
            continue
        elif host == urlsplit(source).hostname and re.search(
            cfg["pattern"], urlsplit(url).path
        ):
            kind = cfg["kind"]
        elif cfg["kind"] == "research" and urlsplit(source).hostname != "arxiv.org" and host in {
            "arxiv.org",
            "github.com",
            "gist.github.com",
            "cs.stanford.edu",
        }:
            kind = "research"
        elif cfg["kind"] == "talk" and host == "speakerdeck.com":
            kind = "slides"
        else:
            continue
        yield url, " ".join(title.split())[:180], kind


_rate_lock = threading.Lock()
_last_request = 0.0


def github_page(get, user, before):
    """Serialize searches across people. Anonymous GitHub Search allows 10 per minute."""
    global _last_request
    query = "author:" + user + " is:pr" + (" created:<=" + before if before else "")
    q = urlencode(dict(q=query, per_page=100, sort="created", order="desc"))
    with _rate_lock:
        time.sleep(max(0, 6.3 - (time.monotonic() - _last_request)))
        _last_request = time.monotonic()
        return json.loads(get("https://api.github.com/search/issues?" + q))


def directory_pages(cfg, get, rows):
    """Refresh the front page and resume one bounded window of linked pages."""
    home = cfg["url"]
    template = cfg["next_template"]
    if not template.startswith("/") or template.startswith("//"):
        raise ValueError("Pagination requires a local path")
    number = cfg.get("resume") or cfg["first_next"]
    page = home
    for i in range(6):
        if i:
            time.sleep(0.5)
        raw = get(page)
        rows.extend(links(raw, page, cfg))
        doc = Directory()
        doc.feed(raw.decode("utf8", "replace"))
        # Only request the exact next page linked by this directory. Resumes
        # were already linked on the previous run.
        target = urljoin(home, template.format(number))
        if urlsplit(target).netloc != urlsplit(home).netloc:
            raise ValueError("Pagination changed host")
        if (i or not cfg.get("resume")) and not any(
            urljoin(page, href) == target for href, _, embed in doc.links if not embed
        ):
            cfg["resume"] = None
            return
        cfg["resume"] = number
        page = target
        number += 1


def scan(cfg):
    url, kind = cfg["url"], cfg["kind"]
    rows, warnings, robots = [], [], {}

    def get(target):
        return fetch(target, robots=robots)[0]

    try:
        if kind == "github":
            user = cfg["pattern"]
            for page in range(6):
                # Refresh the newest page, then resume the older window. Overlap timestamps.
                before = cfg.get("before") if page else None
                payload = github_page(get, user, before)
                posts = payload["items"]
                if payload.get("incomplete_results"):
                    warnings.append("Search incomplete, retry this window")
                    break
                for pr in posts:
                    if (
                        pr["user"]["login"].casefold() == user.casefold()
                        and "pull_request" in pr
                        and re.fullmatch(
                            r"https://github\.com/[^/]+/[^/]+/pull/[0-9]+",
                            pr["html_url"],
                        )
                    ):
                        rows.append(
                            (
                                canonical(pr["html_url"]),
                                pr["title"][:180],
                                "pull_request",
                            )
                        )
                if (
                    len(posts) >= payload["total_count"]
                    or not posts
                    or (
                        not before
                        and not cfg.get("before")
                        and all(pr["html_url"] in cfg.get("known", ()) for pr in posts)
                    )
                ):
                    cfg["before"] = None
                    break
                oldest = posts[-1]["created_at"]
                if before and oldest >= before:
                    warnings.append("PR cursor stalled. Inspect identical timestamps.")
                    break
                if page or not cfg.get("before"):
                    cfg["before"] = oldest
            else:
                warnings.append("More PRs pending. Resume on next scan.")
        elif url.endswith(".xml"):
            for child in sitemap(get(url))[:20]:
                if urlsplit(child).hostname not in {
                    "elonmuskarchive.org",
                    "www.elonmuskarchive.org",
                }:
                    continue
                try:
                    for loc in sitemap(get(child)):
                        p = urlsplit(loc)
                        if p.hostname in {
                            "elonmuskarchive.org",
                            "www.elonmuskarchive.org",
                        } and re.match(cfg["pattern"], p.path):
                            rows.append(
                                (
                                    canonical(loc),
                                    p.path.split("/")[-1].replace("-", " "),
                                    kind,
                                )
                            )
                except Exception as err:
                    warnings.append(str(err))
        elif cfg.get("next_template"):
            directory_pages(cfg, get, rows)
        else:
            rows.extend(links(get(url), url, cfg))
    except Exception as err:
        warnings.append(str(err))
    if not rows and not warnings:
        warnings.append("No entries found")
    return cfg, rows, sorted(set(warnings))


def collect(config, previous):
    known = {}
    recordings = read_json(ROOT / "data/recordings.json")
    for path in (ROOT / "data/activity").glob("*.json"):
        for item in read_json(path):
            known[(item["person"], normalize(item["url"]))] = item["id"]
            if item["id"] in recordings:
                vid = recordings[item["id"]]["video"]
                known[(item["person"], "https://www.youtube.com/watch?v=" + vid)] = (
                    item["id"]
                )
    for item in read_json(ROOT / "data/techniques.json"):
        known.setdefault((item["person"], normalize(item["source"]["url"])), item["id"])

    for item in read_json(ROOT / "data/library.json"):
        known[(item["person"], normalize(item["url"]))] = item["id"]
    cursors = previous.get("cursors", {})
    config = [{**cfg, "before": cursors.get(cfg["person"]),
               "resume": cursors.get(cfg["url"])} for cfg in config]
    seen = {(r["person"], r["url"]): r for r in previous.get("items", [])}
    for cfg in config:
        if cfg["kind"] == "github" and cfg["person"] in cursors:
            cfg["known"] = {url for owner, url in seen if owner == cfg["person"]}
    refreshed = {c["url"] for c in config}
    warnings = [r for r in previous.get("warnings", []) if r["via"] not in refreshed]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for cfg, rows, issues in pool.map(scan, config):
            if cfg["kind"] == "github":
                cursors[cfg["person"]] = cfg.get("before")
            if cfg.get("next_template"):
                cursors[cfg["url"]] = cfg.get("resume")
            for message in issues:
                warnings.append({"via": cfg["url"], "message": message})
            for url, title, kind in rows:
                p = cfg["person"]
                if url.startswith("https://www.elonmuskarchive.org/"):
                    url = url.replace(
                        "www.elonmuskarchive.org", "elonmuskarchive.org", 1
                    )
                key = (p, url)
                entry = seen.setdefault(
                    key, dict(person=p, url=url, title=title, kind=kind, via=[])
                )
                if cfg["url"] not in entry["via"]:
                    entry["via"].append(cfg["url"])
                if title and (
                    not entry.get("title")
                    or entry["title"].startswith("arXiv:")
                    or kind == "pull_request"
                    or entry["title"] == "View slides"
                ):
                    entry["title"] = title
    for key, entry in seen.items():
        entry["published_id"] = known.get(key)
        entry["status"] = "indexed" if key in known else "verify_identity"
    items = [seen[k] for k in sorted(seen)]
    return {
        "scanned": now(),
        "cursors": cursors,
        "warnings": warnings,
        "items": items,
        "review": review_lanes(items),
    }


def review_lanes(items):
    """A small, reproducible reading list. Preserve every candidate in items."""
    groups = {}
    for item in items:
        if item["status"] != "verify_identity":
            continue
        who, kind, url = item["person"], item["kind"], item["url"]
        lanes = groups.setdefault(who, {})
        if kind == "pull_request":
            project = urlsplit(url).path.split("/pull/")[0].lstrip("/")
            lane = lanes.setdefault(kind, {}).setdefault(project, [])
            title = item["title"]
            housekeeping = bool(
                re.search(r"\b(bump|deps|chore|typo|release|dependabot)\b", title, re.I)
            )
            signal = bool(
                re.search(
                    r"\b(benchmark|fix|prevent|support|implement|regression|performance|eval|compiler|cache|memory)\b",
                    title,
                    re.I,
                )
            )
            lane.append((housekeeping, not signal, -int(url.rsplit("/", 1)[-1]), url))
        else:
            lanes.setdefault(kind, []).append(url)
    for lanes in groups.values():
        if "pull_request" in lanes:
            lanes["pull_request"] = {
                project: [row[-1] for row in sorted(batch)[:3]]
                for project, batch in lanes["pull_request"].items()
            }
    return groups


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--person")
    cli.add_argument("--out", type=Path, default=ROOT / ".experz/archives.json")
    args = cli.parse_args()
    cfg = [
        c
        for c in read_json(ROOT / "tools/archives.json")
        if not args.person or c["person"] == args.person
    ]
    if not cfg:
        cli.error("No archive configured")
    result = collect(cfg, read_json(args.out) if args.out.exists() else {})
    save(args.out, result)
    for person in sorted({c["person"] for c in cfg}):
        print(
            person, Counter(r["kind"] for r in result["items"] if r["person"] == person)
        )
    print("Warnings:", result["warnings"])
