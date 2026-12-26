"""Read-only daily briefing. Requires a fresh local build. Never modifies tracked data."""
import argparse
from datetime import datetime, timezone, timedelta
import json
from pathlib import Path
import subprocess
import sys
import tempfile

from registry import ROOT, read_json
from study_audit import assemble

REPO = "dankezo/experz"


def latest():
    listing = subprocess.check_output([
        "gh", "run", "list", "--repo", REPO, "--workflow", "discover.yml",
        "--branch", "main", "--limit", "15", "--json", "databaseId,conclusion,createdAt"
    ], text=True, encoding="utf8")
    rows = json.loads(listing)
    good = next((r for r in rows if r["conclusion"] == "success"), None)
    if not good:
        raise ValueError("No successful discovery in the latest 15 runs")
    run = str(int(good["databaseId"]))
    print(f"Review https://github.com/{REPO}/actions/runs/{run} · {good['createdAt']}", flush=True)
    if rows[0] != good:
        print("Warning: a newer scan has not succeeded. Report this gap.", flush=True)
    if datetime.now(timezone.utc) - datetime.fromisoformat(good["createdAt"]) > timedelta(hours=48):
        print("Warning: discovery is more than 48 hours old. Check the schedule.", flush=True)
    directory = Path(tempfile.mkdtemp(prefix=run+"-", dir=ROOT / ".experz" / "daily"))
    subprocess.run(["gh", "run", "download", run, "--repo", REPO, "--name",
                    "discovery-review", "--dir", str(directory)], check=True)
    return directory


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dir", type=Path, help="Use an already downloaded discovery-review artifact")
    args = parser.parse_args()
    if not (ROOT / ".experz/study-audit/review.json").is_file():
        raise ValueError("Run npm run build on the current checkout first")
    (ROOT / ".experz/daily").mkdir(parents=True, exist_ok=True)
    directory = args.dir.resolve() if args.dir else latest()
    if not directory.is_dir() or not any(directory.glob("*.json")):
        raise ValueError("Expected discovery-review JSON files")
    print("Local review only ·", directory, flush=True)
    result = subprocess.check_output(["node", "scripts/freshness.mjs", "--dir", str(directory)],
                                     cwd=ROOT, text=True, encoding="utf8")
    (directory / "freshness.md").write_text(result, encoding="utf8")
    print(result)
    if (directory / "study-health.json").is_file():
        assemble(ROOT / "dist", directory)
    else:
        print("This artifact has no Learn probes. Use .experz/study-audit/review.json for structural QA.")
    for key in ("candidates", "health", "video-queue", "press-review"):
        file = directory / (key + ".json")
        if not file.exists():
            print("Missing", file.name)
            continue
        report = read_json(file)
        if key == "press-review":
            print(len(report["items"]), "press candidates ·", len(report["errors"]), "warnings")
        print(file.name, report.get("checked_at", "") if isinstance(report, dict) else "",
              "· review locally")
    print("Next · read DOT.md, compare open PRs and verify primary sources.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        print("Briefing incomplete ·", exc, file=sys.stderr)
        print("Fallback · use .experz/study-audit/review.json and report missing discovery access.", file=sys.stderr)
        sys.exit(1)
