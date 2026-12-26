"""Collect leads for manual review. Neither discoveries nor requests publish anything."""
from datetime import datetime, timezone
from hashlib import sha256
from html.parser import HTMLParser
from http.client import HTTPException
import json
import re
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit
import xml.etree.ElementTree as ET

from public_web import check_url, fetch


def save(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def fingerprint(data):
    return sha256(data).hexdigest()


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def canonical(url):
    p = check_url(url)
    return urlunsplit(("https", p.netloc.lower(), p.path or "/", p.query, ""))


class Article(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = 0
        self.parts = []
        self.title = []
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        if tag in {"script", "style", "noscript", "svg", "template", "iframe"}:
            self.skip += 1
        if tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag in {"script", "style", "noscript", "svg", "template", "iframe"}:
            self.skip = max(0, self.skip - 1)
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if not self.skip and data.strip():
            (self.title if self.in_title else self.parts).append(" ".join(data.split()))


def parse_page(data, headers, url):
    mime = headers.get("content-type", "").split(";")[0]
    if mime not in {"text/html", "application/xhtml+xml", "text/plain", "text/markdown"}:
        raise ValueError("Only HTML, Markdown or plain text supported")
    parser = Article()
    parser.feed(data.decode("utf-8-sig", "replace"))
    parser.close()
    text = "\n".join(parser.parts)
    if urlsplit(url).hostname == "github.com":
        # GitHub renders the profile owner's clock on every request.
        text = re.sub(r"(?m)^\d\d:\d\d\n\(UTC [+-]\d\d:\d\d\)$", "", text)
    if not text:
        raise ValueError("No readable content")
    title = " ".join(parser.title)[:240] or urlsplit(url).hostname
    return {"title": title, "url": canonical(url), "hash": fingerprint((title + "\n" + text).encode())}, text


def feed_entries(data, url, *, include_summary=False):
    raw = data.decode("utf-8-sig")
    if "<!DOCTYPE" in raw or "<!ENTITY" in raw:
        raise ValueError("DTD disabled")
    root = ET.fromstring(raw)
    if root.tag.split("}")[-1] not in {"rss", "feed", "RDF"}:
        raise ValueError("Expected RSS or Atom")
    for node in root.findall(".//{*}item") + root.findall("{*}entry"):
        title = node.findtext("{*}title", "").strip()
        links = [link.get("href") or link.text for link in node.findall("{*}link")
                 if link.get("rel", "alternate") == "alternate"]
        if not links or not links[0]:
            continue
        u = urljoin(url, links[0].strip())
        if urlsplit(u).scheme == "http" and urlsplit(u).hostname == urlsplit(url).hostname:
            u = "https:" + u[5:]
        try:
            u = canonical(u)
        except ValueError:
            continue
        content = [node.findtext("{*}" + field, "") for field in
                   ["title", "description", "content", "encoded", "summary", "updated", "pubDate"]]
        row = {"url": u, "title": title[:240], "hash": fingerprint("\n".join(content).encode())}
        if include_summary:
            # Transient matching only. Never save the article body to a queue.
            row["summary"] = re.sub(r"<[^>]*>", " ", (content[1] or content[4] or content[2] or content[3])[:3000])
        yield row


def channel_entries(data, url, channel_id):
    """Extract video IDs and titles only, from an allowed public channel page."""
    if urlsplit(url).hostname != "www.youtube.com":
        raise ValueError("Unexpected channel host")
    marker = "var ytInitialData = "
    _, found, body = data.decode("utf-8").partition(marker)
    if not found:
        raise ValueError("Missing channel metadata")
    page, _ = json.JSONDecoder().raw_decode(body)
    meta = page["metadata"]["channelMetadataRenderer"]
    if not channel_id or meta["externalId"] != channel_id:
        raise ValueError("Channel ID changed")

    def walk(node):
        if isinstance(node, list):
            for child in node:
                yield from walk(child)
        elif isinstance(node, dict):
            if "lockupViewModel" in node:
                card = node["lockupViewModel"]
                title = card.get("metadata", {}).get("lockupMetadataViewModel", {}).get("title", {})
                yield card.get("contentId", ""), title.get("content", "")
            elif "videoRenderer" in node:
                card = node["videoRenderer"]
                text = "".join(t.get("text", "") for t in card.get("title", {}).get("runs", []))
                yield card.get("videoId", ""), text
            else:
                for child in node.values():
                    yield from walk(child)

    for vid, title in walk(page["contents"]):
        if title and re.fullmatch("[A-Za-z0-9_-]{11}", vid):
            yield {"url": "https://www.youtube.com/watch?v=" + vid, "title": title[:240],
                   "hash": fingerprint(title.encode()), "channel": meta["title"]}


def select_entries(entries, feed):
    include = [word.casefold() for word in feed.get("include", [])]
    exclude = [word.casefold() for word in feed.get("exclude", [])]
    urls = set()
    for item in entries:
        title = item["title"].casefold()
        if include and not any(w in title for w in include):
            continue
        if any(w in title for w in exclude) or item["url"] in urls:
            continue
        urls.add(item["url"])
        yield item


def discover(watchlist, state_path):
    watch = json.loads(watchlist.read_text(encoding="utf-8"))
    state = json.loads(state_path.read_text(encoding="utf-8")) if state_path.exists() else {}
    cursors = state.setdefault("cursors", {})
    seen = state.setdefault("seen", {})
    skipped = state.setdefault("skipped", {})
    out = {"checked_at": now(), "candidates": [], "errors": [], "warnings": []}
    robots = {}
    for feed in watch:
        url = feed["url"]
        key = feed["person"] + "|" + url
        try:
            cursor = cursors.get(key, {})
            policy = fingerprint(json.dumps(feed,sort_keys=True).encode())
            if cursor.get("policy") != policy:
                cursor = {}
            headers = {k: cursor[k] for k in ("If-None-Match", "If-Modified-Since") if k in cursor}
            data, response, final = fetch(url, robots=robots, validators=headers)
            if data is None:
                continue
            if feed["type"] == "page":
                entries = [parse_page(data, response, final)[0]]
            elif feed["type"] == "feed":
                entries = list(feed_entries(data, final))
                if not entries and not feed.get("allow_empty"):
                    raise ValueError("No usable public HTTPS entries")
            elif feed["type"] == "channel":
                entries = list(channel_entries(data, final, feed["channel_id"]))
                if not entries:
                    raise ValueError("No videos found on channel")
            else:
                raise ValueError("Unknown watch type")
            for item in select_entries(entries,feed):
                item_key = feed["person"] + "|" + item["url"]
                previous = seen.get(item_key)
                if previous == item["hash"] or item_key in skipped:
                    continue
                seen[item_key] = item["hash"]
                out["candidates"].append({**item, "person_hint": feed["person"], "via": url,
                                          "relation": feed.get("relation","author"),
                                          "change": "updated" if previous else "new", "status": "unverified"})
            cursors[key] = {"checked_at": now(), "hash": fingerprint(data), "policy":policy}
            for k, v in [("If-None-Match", "etag"), ("If-Modified-Since", "last-modified")]:
                if v in response:
                    cursors[key][k] = response[v]
        except (OSError, HTTPException, ValueError, ET.ParseError, KeyError, TypeError, AttributeError, RecursionError) as e:
            bucket = "warnings" if feed.get("optional") else "errors"
            out[bucket].append({"url": url, "error": str(e)})
    if watch and len(out["warnings"]) == len(watch):
        out["errors"].append({"error":"No sources available"})
    save(state_path.parent / "candidates.json", out)
    save(state_path, state)
    return out


def draft(url, name, out):
    data, headers, final = fetch(url, robots={})
    page, content = parse_page(data, headers, final)
    record = {"status": "unverified", "person_hint": name, "source": page,
              "fetched_at": now(), "input_url": url,
              "passages": [{"locator": "block-" + str(i), "preview": p[:220]}
                           for i, p in enumerate(content.splitlines(), 1) if len(p) >= 60][:12],
              "review": ["confirm author and rights", "select relevant method and exact locator",
                         "verify attribution, steps and limitations", "approve before publication"]}
    path = out / (fingerprint((name + "|" + final).encode())[:24] + ".json")
    save(path, record)
    return {"file": str(path), "source": page, "status": "unverified"}
