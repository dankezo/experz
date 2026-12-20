"""Reconcile published notes, the incremental watchlist and private transcript reviews."""

from pathlib import Path
from urllib.parse import parse_qs, urlsplit, urlencode
from urllib.request import Request, urlopen
import argparse
import json
import re
import sys

from discovery import save
from public_web import fetch
from http.client import HTTPException
from registry import ROOT, read_json, require
import transcripts


def video_id(url):
    p = urlsplit(url)
    if p.hostname not in (
        "www.youtube.com",
        "youtube.com",
        "youtu.be",
        "m.youtube.com",
        "www.youtube-nocookie.com",
    ):
        return None
    if p.hostname == "youtu.be":
        key = p.path.strip("/")
    elif p.path == "/watch":
        key = parse_qs(p.query).get("v", [""])[0]
    elif p.path.startswith(("/embed/", "/live/", "/shorts/")):
        key = p.path.rstrip("/").split("/")[-1]
    else:
        return None
    return key if re.fullmatch(r"[-a-zA-Z_0-9]{11}", key) else None


def third_party(rows, people, search):
    """Only propose public videos for editorial review. A title match proves no role."""
    known = {(row["person"], row["video"]) for row in rows}
    errors = []
    for p in people:
        name = p["name"]
        try:
            hits = search(name)
        except (OSError, ValueError, KeyError) as e:
            errors.append({"person": p["id"], "error": str(e)[:160]})
            continue
        for hit in hits:
            title = hit.get("title") or ""
            vid = video_id(hit.get("url") or "")
            key = (p["id"], vid)
            if not vid or key in known or not re.search(r"(?<!\w)" + re.escape(name) + r"(?!\w)", title, re.I):
                continue
            known.add(key)
            rows.append(dict(person=p["id"], video=vid, title=title[:240],
                             url="https://www.youtube.com/watch?v=" + vid,
                             via="https://news.ycombinator.com/item?id=" + str(hit["objectID"]),
                             status="verify_identity", chapter_notes=0, lessons=[]))
    return errors


def search_videos(name):
    query = urlencode({"query": name, "tags": "story", "restrictSearchableAttributes": "title",
                       "hitsPerPage": 100})
    req = Request("https://hn.algolia.com/api/v1/search_by_date?" + query,
                  headers={"User-Agent": "ExperzBot/1.0"})
    with urlopen(req, timeout=8) as r:
        return json.loads(r.read(4000000))["hits"]


# Public indexes only. An exact video ID in a sitemap is a lead, never proof of speech.
CATALOGS = {
    "https://realalpha.app/sitemaps/episodes.xml": r"https://realalpha[.]app/v/([a-zA-Z0-9_-]{11})/",
    "https://www.usetranscribe.io/sitemaps/transcripts.xml": r"https://www[.]usetranscribe[.]io/yt/([a-zA-Z0-9_-]{11})/[a-zA-Z0-9_-]+",
    "https://blumify.io/sitemaps/transcripts.xml": r"https://blumify[.]io/t/youtube/([a-zA-Z0-9_-]{11})/[a-zA-Z0-9_-]+",
}


def discover_texts(rows, get=fetch):
    pending = {}
    for row in rows:
        if row["status"] in ("find_transcript", "captions_only", "catalog_only", "written_only", "translation_only"):
            pending.setdefault(row["video"], []).append(row)
    errors = []
    if not pending:
        return errors
    robots = {}
    for sitemap, pattern in CATALOGS.items():
        try:
            data, _, url = get(sitemap, robots=robots)
            if urlsplit(url).hostname != urlsplit(sitemap).hostname:
                raise ValueError("Unexpected catalog redirect")
            entries = re.findall(r"<loc>([^<>]{1,512})</loc>", data.decode("utf-8"))
            if not entries:
                raise ValueError("No catalog records")
            for link in entries:
                found = re.fullmatch(pattern, link)
                if found:
                    for row in pending.get(found[1], []):
                        if link == row.get("availability", {}).get("text", {}).get("url"):
                            continue
                        candidates = row.setdefault("transcript_candidates", [])
                        if link not in candidates and len(candidates) < 6:
                            candidates.append(link)
        except (HTTPException, OSError, ValueError) as exc:
            errors.append({"catalog": sitemap, "error": str(exc)[:120]})
    return errors


def apply_review(rows, decisions, index):
    """Keep rejected identities out of discovery and retry inconclusive checks."""
    checked = {(r["person"], r["video"]): r for r in decisions}
    for row in rows:
        key = row["person"], row["video"]
        decision = checked.get(key)
        if row["status"] == "verify_identity" and decision:
            if decision["decision"] in ("excluded", "duplicate", "unresolved", "unavailable"):
                row.update(status=decision["decision"], reason=decision["reason"])
        if row["status"] != "find_transcript":
            continue
        source_id = row.get("study") or row.get("source_id")
        match = index.get(source_id)
        if match and key == (match["person"], match["video"]):
            row.update(status=match["status"], availability=match)
        if source_id and "local_review" not in row and (transcripts.folder(source_id) / "index.json").exists():
            review = transcripts.coverage(source_id)
            row["local_review"] = {
                "total": review["segments"],
                "unread": len(review["unread"]),
                "uncertain": review["counts"]["uncertain"],
                "complete": review["complete"],
            }


def reconcile(state, person=None):
    data = ROOT / "data"
    recordings = read_json(data / "recordings.json")
    sources = {}
    for path in (
        "chapters.json",
        "extra-chapters.json",
        "talk-chapters.json",
        "lectures.json",
    ):
        for key, value in read_json(data / path).items():
            require(key not in sources, "Duplicate study " + key)
            sources[key] = value
    videos = {}

    def row(pid, vid):
        return videos.setdefault(
            (pid, vid),
            {
                "person": pid,
                "video": vid,
                "url": "https://www.youtube.com/watch?v=" + vid,
                "lessons": [],
                "status": "verify_identity",
                "chapter_notes": 0,
            },
        )

    for item in read_json(data / "library.json"):
        if item["kind"] != "video":
            continue
        vid = video_id(item["url"])
        if not vid and re.fullmatch(r"https://vimeo\.com/\d+", item["url"]):
            vid = "vimeo:" + item["url"].rsplit("/", 1)[1]
        if vid:
            row(item["person"], vid).update(
                url=item["url"],
                title=item["title"],
                source_id=item["id"],
                recording=item.get("recording", {}),
                status="find_transcript",
            )
    # Retain retryable leads even when a channel or search rotates them out.
    for r in read_json(data / "video-review.json")["items"]:
        if r["decision"] in ("unavailable", "unresolved"):
            row(r["person"], r["video"])["title"] = r["title"]
    for identity in state.get("seen", {}):
        pid, url = identity.split("|", 1)
        vid = video_id(url)
        if vid:
            row(pid, vid)
    for t in read_json(data / "techniques.json"):
        vid = video_id(t["source"]["url"])
        if vid:
            info = row(t["person"], vid)
            info["lessons"].append(t["id"])
            info["status"] = "lesson_only"
    for path in sorted((data / "activity").glob("*.json")):
        for item in read_json(path):
            key = item["id"]
            vid = recordings.get(key, {}).get("video") or video_id(item["url"])
            if not vid:
                continue
            info = row(item["person"], vid)
            evidence = sources.get(key, {})
            info.update(
                study=key,
                title=item["title"],
                transcript=evidence.get("transcript"),
                chapter_notes=len(evidence.get("chapters", [])),
                status="partial_notes"
                if evidence.get("transcript")
                else "find_transcript",
            )
            if (transcripts.folder(key) / "index.json").exists():
                review = transcripts.coverage(key)
                # Never put transcript text, private notes or local paths into CI artifacts.
                info["local_review"] = {
                    "total": review["segments"],
                    "unread": len(review["unread"]),
                    "uncertain": review["counts"]["uncertain"],
                    "complete": review["complete"],
                }
    return [videos[k] for k in sorted(videos) if not person or k[0] == person]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--state", type=Path, default=ROOT / ".experz/state.json")
    parser.add_argument("--out", type=Path, default=ROOT / ".experz/video-queue.json")
    parser.add_argument("--person")
    parser.add_argument("--catalogs", action="store_true", help="Match public transcript directories by exact video ID")
    parser.add_argument("--channels", action="store_true", help="Check the multi-person channel watchlist")
    parser.add_argument("--third-party", action="store_true", help="Queue independent video leads from public HN submissions")
    parser.add_argument("--metadata-limit", type=int, default=0,
                        help="Maximum number of public watch pages to check (0-100)")
    args = parser.parse_args()
    if not 0 <= args.metadata_limit <= 100:
        parser.error("--metadata-limit must be between 0 and 100")
    state = read_json(args.state) if args.state.exists() else {}
    archives = args.state.parent / "archives.json"
    if archives.exists():
        for row in read_json(archives)["items"]:
            if row["kind"] == "video":
                state.setdefault("seen", {})[row["person"] + "|" + row["url"]] = True
    rows = reconcile(state, args.person)
    errors = []
    if args.third_party:
        people = read_json(ROOT / "data/people.json")
        errors = third_party(rows, [p for p in people if not args.person or p["id"] == args.person], search_videos)
    if args.channels:
        from recording_watch import scan
        try:
            leads, stats = scan(args.state.parent / "channel-review.json")
            known = {(r["person"], r["video"]) for r in rows}
            for lead in leads:
                key = lead["person"], video_id(lead["url"])
                if key in known or not key[1] or (args.person and args.person != key[0]):
                    continue
                known.add(key)
                rows.append(dict(**lead, video=key[1], status="verify_identity", lessons=[], chapter_notes=0))
            errors.extend({"channel": h, "error": str(x["warnings"])} for h, x in stats.items() if not x["videos"])
        except (OSError, ValueError) as exc:
            errors.append({"channel": "watchlist", "error": str(exc)})
    apply_review(rows, read_json(ROOT / "data/video-review.json")["items"],
                 read_json(ROOT / "data/transcript-sources.json")["items"])
    if args.catalogs:
        errors.extend(discover_texts(rows))
    if args.metadata_limit:
        from video_metadata import inspect_leads
        errors.extend(inspect_leads(rows, args.state.parent / "video-metadata.json", args.metadata_limit))
    save(args.out, {"items": rows, "errors": errors})
    if errors:
        print("::warning::Video discovery incomplete. See errors in video-queue.json")
    sys.stdout.reconfigure(encoding="utf-8")
    print(
        json.dumps(
            {
                status: sum(r["status"] == status for r in rows)
                for status in sorted({r["status"] for r in rows})
            }
        )
    )
