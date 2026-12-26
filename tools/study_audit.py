"""Check the built bilingual reader and write an internal review queue."""
import argparse
import hashlib
import json
from pathlib import Path
import re
from collections import Counter
from datetime import datetime, timezone

from registry import ROOT, read_json, by_id, require, check_url


def inspect_edition(row, lang, dist, all_rows):
    key = row["id"]
    expected = f"studies/{key}{'.en' if lang == 'en' else ''}.md"
    require(row["url"] == expected, f"{key} · wrong file for {lang}")
    data = (dist / expected).read_bytes()
    require(hashlib.sha256(data).hexdigest() == row["hash"], f"Stale Markdown {expected}")
    text = data.decode()
    require(row["source"] in text and "v" + row["version"] in text, f"Source/version missing {key}")
    check_url(row["source"])
    if row.get("transcript"):
        check_url(row["transcript"])
        require(row["transcript"] in text, f"Missing transcript {key}")
    for chapter in row["chapters"]:
        anchor = f'{row["video"]}&t={chapter["time"]}s'
        require(anchor in text and chapter["note"] in text, f"Lost chapter {key}")
    for section in row["sections"]:
        title, body = section["heading"], section["body"]
        require(title and body.strip() and "## " + title + "\n" in text, f"Missing section {key}")
        require(not re.search(r"@source|\]\(#read/|@[ael]\b", body), f"Unresolved reference {key}")
        lines = body.split("\n")
        if len(lines) > 1 and all(" / " in line for line in lines):
            require(len({line.count(" / ") for line in lines}) == 1, f"Uneven table {key}")
            require(all("| " + line.replace(" / ", " | ") + " |" in text for line in lines),
                    f"Lost table {key}")
        else:
            require(body in text, f"Different body {key}")
        for dest, clock in re.findall(r"#read/([a-z0-9-]+)(?:/(\d+))?", body):
            require(dest in all_rows, f"Unknown reference {key} -> {dest}")
            if clock:
                require(int(clock) in {c["time"] for c in all_rows[dest]["chapters"]},
                        f"Unregistered time {key} -> {dest}/{clock}")
    return expected


def audit(dist):
    ei = read_json(dist / "studies/index.en.json")
    vi = read_json(dist / "studies/index.json")
    en, vn = by_id(ei["items"]), by_id(vi["items"])
    require(en.keys() == vn.keys() and ei["version"] == vi["version"], "Edition mismatch")
    guides = read_json(ROOT / "data/english/guides.json")
    require(guides.keys() == en.keys(), "English guide census differs from the index")
    tasks = []
    for key, a in en.items():
        b = vn[key]
        require(guides[key]["challenge"] == [a["sections"][-1]["heading"], a["sections"][-1]["body"]],
                f"English challenge changed since build {key}")
        require(len(a["sections"]) == len(guides[key].get("sections", [None, None])) + 1,
                f"English sections changed since build {key}")
        for f in ("person", "source", "locator", "video", "transcript", "recap", "related"):
            require(a.get(f) == b.get(f), f"Edition mismatch {key} {f}")
        times = [c["time"] for c in a["chapters"]]
        require(times == sorted(set(times)) == [c["time"] for c in b["chapters"]],
                f"Chapter mismatch {key}")
        paths = [inspect_edition(a, "en", dist, en), inspect_edition(b, "vi", dist, vn)]
        actions = []
        if a["video"]:
            if not a.get("transcript"):
                actions.append("verify_recording" if a.get("recap") else "find_transcript")
            if not times:
                actions.append("check_chapters")
        if not guides[key].get("sections"):
            actions.append("expand_english")
        tasks.append(dict(id=key, person=a["person"], source=a["source"], en=paths[0], vi=paths[1],
                          version_en=a["version"], version_vi=b["version"], chapters=len(times),
                          video=a.get("video"), transcript=a.get("transcript"), actions=actions))
    return tasks, ei["version"]


def health_notes(tasks, directory):
    report = read_json(directory / "study-health.json")
    checked = datetime.fromisoformat(report["checked_at"])
    require(checked.utcoffset() is not None, "Missing timezone")
    indexed = {row["id"]: row for row in tasks}
    status = Counter()
    for check in report["checks"]:
        for key, field in check["references"]:
            if field not in ("transcript", "source", "video") or key not in indexed:
                continue
            row = indexed[key]
            url = row[field]
            if not url or (url.split("#")[0] != check["url"] and not (
                    field == "source" and url.startswith("https://www.youtube.com/watch?")
                    and row["video"] == check["url"])):
                continue
            result = check["status"]
            if result not in ("responded", "unverified", "unavailable", "empty"):
                continue
            if result != "responded" and "recheck_link" not in row["actions"]:
                row["actions"].insert(0, "recheck_link")
            row.setdefault("probes", {})[field] = result
            status[result] += 1
    return {"as_of": checked.isoformat(), "reference_counts": dict(status)}


def assemble(dist, review_dir=None):
    tasks, version = audit(dist)
    target = ROOT / ".experz" / ("handoff" if review_dir else "study-audit")
    target.mkdir(parents=True, exist_ok=True)
    health = health_notes(tasks, review_dir) if review_dir else None
    tasks.sort(key=lambda t: (len(t["actions"]) == 0, "recheck_link" not in t["actions"],
                              not any(x in t["actions"] for x in ("find_transcript","check_chapters","verify_recording")),
                              t["person"], t["id"]))
    counts = Counter(action for t in tasks for action in t["actions"])
    meta = dict(schema=1, version=version, built_utc=datetime.now(timezone.utc).isoformat(),
                scope="Learn only. Checks are structural. A response does not verify evidence or playback.",
                studies=len(tasks), videos=sum(bool(t["video"]) for t in tasks),
                action_counts=dict(counts), availability=health, items=tasks)
    (target / "review.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False)+"\n", encoding="utf8")
    lines = ["# Experz · Learn QA", "", f"Build {version} · {len(tasks)} studies · {meta['videos']} recordings.",
             "Checks cover both editions, paths, hashes, source identity across editions, tables, chapter links and related study targets.",
             "A dash means no automatic flag. It does not certify facts, rights, speaker identity or playback.", "",
             "Use review.json for the task list. Counts overlap.", ""]
    lines.extend(f"- {action} · {count}" for action, count in sorted(counts.items()))
    if health:
        lines.extend(["", "Source availability snapshot · " + health["as_of"],
                      "Only matching URLs are included. A failed probe needs a manual check."])
    lines.extend(["", "| Study | Person | Chapters | Next checks |", "|---|---|---:|---|"])
    for t in tasks:
        lines.append(f"| [{t['id']}](https://dankezo.github.io/experz/#read/{t['id']}) | {t['person']} | {t['chapters']} | {', '.join(t['actions']) or '—'} |")
    (target / "QA.md").write_text("\n".join(lines)+"\n", encoding="utf8")
    print(f"{len(tasks)} studies · {len(tasks)*2} editions · {dict(counts)} · {target}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--review-dir", type=Path)
    args = parser.parse_args()
    assemble(args.dist, args.review_dir)
