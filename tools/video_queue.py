"""Reconcile published notes, the incremental watchlist and private transcript reviews."""

from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import argparse
import json
import re
import sys

from discovery import save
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
                status="find_transcript",
            )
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
    args = parser.parse_args()
    state = read_json(args.state) if args.state.exists() else {}
    archives = args.state.parent / "archives.json"
    if archives.exists():
        for row in read_json(archives)["items"]:
            if row["kind"] == "video":
                state.setdefault("seen", {})[row["person"] + "|" + row["url"]] = True
    rows = reconcile(state, args.person)
    save(args.out, {"items": rows})
    sys.stdout.reconfigure(encoding="utf-8")
    print(
        json.dumps(
            {
                status: sum(r["status"] == status for r in rows)
                for status in sorted({r["status"] for r in rows})
            }
        )
    )
