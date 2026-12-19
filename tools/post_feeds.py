"""Build a review queue from verified public Bluesky feeds. Never auto-publish."""

from datetime import datetime, timezone
from http.client import HTTPException
import json
import re
from urllib.parse import urlencode

from discovery import now, save
from public_web import check_url, fetch
from registry import ROOT, read_json

# Domain handles must match the person's own site in people.json. Bluesky-hosted
# handles must carry a valid verification badge. Pin the DID in both cases.
ACCOUNTS = {
    "anthony-fu": ("antfu.me", "did:plc:2pdiyh6lip2aomv7kia3f2jo"),
    "jacky-zhao": ("jzhao.xyz", "did:plc:2jpflw6cyk27tp34il2tud7o"),
    "tim-berners-lee": ("timbl.bsky.social", "did:plc:jkmcb2wiljucyjjjzwhfuyb3"),
    "bill-gates": ("billgates.bsky.social", "did:plc:mi6ksagk5h63opm4caifofuf"),
    "boris-cherny": ("bcherny.bsky.social", "did:plc:pnadan6drac5qlqsmwl7b6ef"),
}
API = "https://public.api.bsky.app/xrpc/app.bsky."


def query(robots, method, **params):
    url = API + method + "?" + urlencode(params)
    return json.loads(fetch(url, robots=robots)[0])


def facets(record):
    """Keep link labels as displayed, even when a URL was shortened."""
    raw = record["text"].encode("utf-8")
    links = []
    for facet in record.get("facets", []):
        index = facet["index"]
        start, end = index["byteStart"], index["byteEnd"]
        if not 0 <= start < end <= len(raw):
            raise ValueError("Invalid Bluesky facet range")
        label = raw[start:end].decode("utf-8")
        for feature in facet["features"]:
            if feature["$type"] == "app.bsky.richtext.facet#link":
                url = feature["uri"]
            elif feature["$type"] == "app.bsky.richtext.facet#mention":
                url = "https://bsky.app/profile/" + feature["did"]
            else:
                continue
            try:
                check_url(url)
            except ValueError:
                continue
            links.append({"label": label, "url": url})
    return links


def candidate(person, row):
    handle, did = ACCOUNTS[person]
    post = row["post"]
    record = post["record"]
    if (row.get("reason") or row.get("reply") or record.get("reply")
            or post["author"]["did"] != did or post["author"]["handle"] != handle
            or record.get("$type") != "app.bsky.feed.post"
            or post.get("labels") or not record.get("text", "").strip()):
        return None
    prefix = f"at://{did}/app.bsky.feed.post/"
    key = post["uri"].removeprefix(prefix)
    if not re.fullmatch("[a-z2-7]{13}", key) or post["uri"] != prefix + key:
        raise ValueError("Unexpected post URI")
    at = datetime.fromisoformat(record["createdAt"].replace("Z", "+00:00"))
    if at.tzinfo is None:
        raise ValueError("Missing time zone")
    return {
        "person": person, "uri": post["uri"], "cid": post["cid"],
        "url": f"https://bsky.app/profile/{handle}/post/{key}",
        "date": at.astimezone(timezone.utc).date().isoformat(),
        "lang": (record.get("langs") or ["und"])[0],
        "text": record["text"], "links": facets(record),
    }


def scan(person, domains, robots, page_limit=12):
    handle, did = ACCOUNTS[person]
    account = query(robots, "actor.getProfile", actor=handle)
    verified = (account.get("verification", {}).get("verifiedStatus") == "valid"
                if handle.endswith(".bsky.social") else handle in domains)
    if not verified or account["did"] != did or account["handle"] != handle or account.get("labels"):
        raise ValueError("Check identity and account labels before ingesting")
    items, cursors = {}, set()
    params = dict(actor=did, limit=100, filter="posts_no_replies")
    for _ in range(page_limit):
        response = query(robots, "feed.getAuthorFeed", **params)
        for row in response["feed"]:
            item = candidate(person, row)
            if item:
                items.setdefault(item["uri"], item)
        cursor = response.get("cursor")
        if not cursor:
            return list(items.values()), "end"
        if cursor in cursors:
            return list(items.values()), "repeated_cursor"
        cursors.add(cursor)
        params["cursor"] = cursor
    return list(items.values()), "page_limit"


def main():
    people = read_json(ROOT / "data/people.json")
    domains = {p["id"]: {check_url(link["url"]).hostname for link in p["links"]} for p in people}
    published = ROOT / "data/posts-open.json"
    known = {p["uri"]: p for p in read_json(published)} if published.exists() else {}
    robots, status, queue = {}, {}, []
    for person in ACCOUNTS:
        try:
            items, stop = scan(person, domains[person], robots)
            for item in items:
                previous = known.get(item["uri"])
                if previous and previous.get("cid") == item["cid"]:
                    continue
                item["review"] = "revision" if previous else "new"
                queue.append(item)
            status[person] = {"count": len(items), "stop": stop}
        except (HTTPException, OSError, KeyError, ValueError, TypeError) as exc:
            status[person] = {"error": str(exc)[:150]}
    save(ROOT / ".experz/post-candidates.json", {"at": now(), "accounts": status, "items": queue})
    print(json.dumps(status))
    if all("error" in state for state in status.values()):
        raise SystemExit("No public Bluesky feeds available")


if __name__ == "__main__":
    main()
