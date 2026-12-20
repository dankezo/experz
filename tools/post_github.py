"""Stage public pull requests from exact profile owners for editorial review."""
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parents[1]
PROFILE = re.compile(r"https://github\.com/([a-zA-Z0-9-]+)/?")


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def candidate(person, login, issue):
    url = issue["html_url"]
    if not (issue.get("pull_request")
            and issue["user"]["login"].casefold() == login.casefold()
            and issue["user"]["type"] == "User"
            and re.fullmatch(r"https://github\.com/[\w.-]+/[\w.-]+/pull/[0-9]+", url)
            and not issue.get("draft")
            and issue["title"].strip()):
        return None
    return dict(person=person, authorLogin=issue["user"]["login"], url=url, date=issue["created_at"][:10],
                title=issue["title"], lang="en")


def collect(fetch, now):
    since = (now - timedelta(days=30)).date().isoformat()
    known = {post["url"] for path in (ROOT / "data").glob("posts-*.json")
             for post in read(path)}
    rows, status = [], {}
    for profile in read(ROOT / "data/people.json"):
        for link in profile["links"]:
            match = PROFILE.fullmatch(link["url"])
            if not match:
                continue
            login = match[1]
            try:
                result = fetch(login, since)
                found = [candidate(profile["id"], login, item) for item in result["items"]]
                rows.extend(p for p in found if p and p["url"] not in known)
                status[login] = dict(total=result["total_count"], scanned=len(found),
                                     partial=result["incomplete_results"] or result["total_count"] > len(found))
            except Exception as exc:
                status[login] = {"error": type(exc).__name__}
                print(login, type(exc).__name__, file=sys.stderr)
    return dict(checked=now.isoformat(), since=since, accounts=status,
                items=sorted(rows, key=lambda p: p["date"], reverse=True))


def request_page(login, since, page):
    params = urlencode(dict(q=f"is:pr is:public author:{login} created:>={since}",
                            page=page, per_page=100, sort="created", order="desc"))
    headers = {"User-Agent": "Experz-public-review", "Accept": "application/vnd.github+json"}
    if os.environ.get("GH_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GH_TOKEN"]
    req = urllib.request.Request("https://api.github.com/search/issues?" + params, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as response:
        return json.load(response)


def query(login, since):
    result = request_page(login, since, 1)
    for page in range(2, 4):
        if len(result["items"]) >= result["total_count"]:
            break
        more = request_page(login, since, page)
        result["items"].extend(more["items"])
        result["incomplete_results"] |= more["incomplete_results"]
    result["items"] = list({item["html_url"]: item for item in result["items"]}.values())
    return result


if __name__ == "__main__":
    report = collect(query, datetime.now(timezone.utc))
    output = ROOT / ".experz/github-review.json"
    output.parent.mkdir(exist_ok=True)
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf8")
    print(len(report["items"]), "new public PRs to review")
    if any("error" in check for check in report["accounts"].values()):
        sys.exit(1)
