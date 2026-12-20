"""Read bounded public watch-page metadata for triage, never a transcript or media."""
from collections import defaultdict
from http.client import HTTPException
from itertools import zip_longest
from urllib.parse import urlsplit
import json
import re

from discovery import now, save
from public_web import fetch
from registry import read_json


def publisher_info(body, vid):
    _, sep, raw = body.decode("utf-8").partition("var ytInitialPlayerResponse = ")
    if not sep:
        raise ValueError("No player metadata")
    doc, _ = json.JSONDecoder().raw_decode(raw)
    data = doc["videoDetails"]
    if data["videoId"] != vid or not re.fullmatch(r"UC[\w-]{22}", data["channelId"], re.ASCII):
        raise ValueError("Watch page identity mismatch")
    length = int(data["lengthSeconds"])
    if length <= 0:
        raise ValueError("Not a completed recording")
    # Keep language and origin only. Signed caption URLs expire and must stay private.
    tracks = []
    renderer = doc.get("captions", {}).get("playerCaptionsTracklistRenderer", {})
    for track in renderer.get("captionTracks", []):
        lang = track.get("languageCode", "")
        if not re.fullmatch(r"[a-zA-Z]{2,3}(?:-[A-Za-z0-9]{2,8})*", lang):
            continue
        origin = "asr" if track.get("kind") == "asr" else "uploaded"
        label = track.get("name", {})
        name = label.get("simpleText") or " ".join(x.get("text", "") for x in label.get("runs", []))
        if re.search(r"\bchat\b", name, re.I) or (origin == "uploaded" and
                re.search(r"chat added as subtitles|Twitch Chat", data.get("shortDescription", ""), re.I)):
            continue
        tracks.append({"lang": lang, "kind": origin})
    stamps = []
    for line in data.get("shortDescription", "").splitlines():
        found = re.match(r"^\s*[(\[]?(?:(\d{1,3}):)?(\d{1,2}):([0-5]\d)\b", line)
        if not found:
            continue
        h, m, s = found.groups()
        t = int(h or 0) * 3600 + int(m) * 60 + int(s)
        if (h and int(m) >= 60) or t >= length or (stamps and stamps[-1] >= t):
            continue
        stamps.append(t)
    return {
        "title": data["title"][:240],
        "channel": data["author"][:120],
        "channel_id": data["channelId"],
        "date": doc.get("microformat", {}).get("playerMicroformatRenderer", {}).get("publishDate", "")[:10],
        "duration": length,
        "embed_flag": doc.get("playabilityStatus", {}).get("playableInEmbed"),
        # Seconds only, as hints. A description may contain unrelated time codes.
        "tracks": tracks,
        "possible_chapters": stamps[:80] if len(stamps) >= 3 else [],
    }


def inspect_leads(rows, path, budget, get=fetch):
    """Prefer unseen leads across people, then periodically recheck stale records."""
    prior = read_json(path) if path.exists() else {}
    groups = defaultdict(list)
    checked = now()
    robots = {}
    errors = []
    leads = [r for r in rows if r["status"] in ("verify_identity", "unavailable", "unresolved", "find_transcript", "captions_only") and
             re.fullmatch(r"[A-Za-z0-9_-]{11}", r["video"])]
    for row in leads:
        groups[row["person"]].append(row["video"])
    # Rotate people even with a budget smaller than the roster and on repeated failures.
    def last(vid):
        return prior.get(vid, {}).get("checked", "")
    ordered = [sorted(dict.fromkeys(g), key=last) for g in groups.values()]
    ordered.sort(key=lambda g: last(g[0]))
    ids = dict.fromkeys(v for batch in zip_longest(*ordered) for v in batch if v)
    for vid in list(ids)[:budget]:
        try:
            raw, _, url = get("https://www.youtube.com/watch?v=" + vid, robots=robots)
            if urlsplit(url).hostname != "www.youtube.com":
                raise ValueError("Redirected away from publisher")
            result = publisher_info(raw, vid)
            prior[vid] = {"checked": checked, "publisher": result}
        except (HTTPException, OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
            prior[vid] = {"checked": checked, "error": str(exc)[:120]}
            if "429" in str(exc) or "robots" in str(exc).lower() or "videoDetails" in str(exc):
                break
    save(path, prior)
    for row in leads:
        vid = row["video"]
        if vid in prior:
            row["metadata_review"] = prior[vid]
            if "error" in prior[vid]:
                errors.append({"video": vid, "error": prior[vid]["error"]})
    return errors
