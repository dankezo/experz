"""Experz editorial tools and read-only agent client."""
import argparse
import http.client
import json
import os
from pathlib import Path
import re
import sys
from xml.etree.ElementTree import ParseError

from discovery import discover, draft
from public_web import check_url, request_once
from registry import ROOT, LANGS, read_json, require, validate
from retrieval import evaluate, get, search, study, sync

STATUSES = ("pending", "researching", "review", "published", "rejected")


def queue_api(args):
    base, token = os.getenv("EXPERZ_API", "").rstrip("/"), os.getenv("EXPERZ_TOKEN", "")
    require(base and token, "Set EXPERZ_API and EXPERZ_TOKEN")
    p = check_url(base)
    require(not p.query and not p.fragment, "Invalid API root")
    path, method, body = "/requests", "GET", None
    if args.command == "request":
        check_url(args.url)
        method = "POST"
        body = {"url": args.url, "name": args.name, "reason": args.reason}
    elif args.id or args.status:
        require(args.id and args.status and re.fullmatch("[A-Za-z0-9_-]{1,128}", args.id),
                "Supply --id and --status together")
        path += "/" + args.id
        method, body = "PATCH", {"status": args.status}
    code, _, payload = request_once(base + path, method, json.dumps(body).encode() if body else None,
                                    {"Authorization": "Bearer " + token, "Content-Type": "application/json"})
    require(200 <= code < 300, f"Queue HTTP {code}")
    return json.loads(payload) if payload else {"ok": True}


def parser():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="command", required=True)
    c = sub.add_parser("queue", help="Read the editorial queue, or update one status")
    c.add_argument("--id")
    c.add_argument("--status", choices=STATUSES)
    c = sub.add_parser("request", help="Submit a public URL to the shared queue")
    c.add_argument("url")
    c.add_argument("--name", required=True)
    c.add_argument("--reason", default="")
    c = sub.add_parser("validate", help="Validate the source and optionally the static exports")
    c.add_argument("--dist", type=Path)
    c = sub.add_parser("discover", help="Find new and changed watchlist entries")
    c.add_argument("--watchlist", type=Path, default=ROOT / "tools/watchlist.json")
    c.add_argument("--state", type=Path, default=Path(".experz/state.json"))
    c = sub.add_parser("draft", help="Gather a private, unverified source preview")
    c.add_argument("url")
    c.add_argument("--name", required=True)
    c.add_argument("--out", type=Path, default=Path(".experz/drafts"))
    c = sub.add_parser("study", help="Find a study or chapter and retrieve reviewed notes")
    c.add_argument("--base", default="dist")
    group = c.add_mutually_exclusive_group(required=True)
    group.add_argument("query", nargs="?")
    group.add_argument("--id")
    c.add_argument("--person")
    c.add_argument("--lang", choices=("en","vi"), default="en")
    c.add_argument("--version")
    c.add_argument("--top", type=int, choices=range(1,21), default=5)
    for command in ("search", "get", "sync", "eval"):
        c = sub.add_parser(command)
        c.add_argument("--base", default="dist")
        if command != "eval":
            c.add_argument("--lang", choices=LANGS, default="en")
        if command == "get":
            c.add_argument("id")
            c.add_argument("--version")
        elif command == "search":
            c.add_argument("query")
            c.add_argument("--top", type=int, choices=range(1, 21), default=5)
        elif command == "sync":
            c.add_argument("--cache", type=Path, default=Path(".experz/cache"))
        else:
            c.add_argument("--cases", type=Path, default=ROOT / "eval/questions.json")
    return p


def run(a):
    actions = {
        "validate": lambda: validate(dist=a.dist),
        "discover": lambda: discover(a.watchlist, a.state),
        "draft": lambda: draft(a.url, a.name, a.out),
        "search": lambda: search(a.base, a.query, a.lang, a.top),
        "study": lambda: study(a.base, a.query, a.person, a.top, a.id, a.version, lang=a.lang),
        "get": lambda: get(a.base, a.id, a.version, a.lang),
        "sync": lambda: sync(a.base, a.lang, a.cache),
        "eval": lambda: evaluate(a.base, read_json(a.cases)),
        "request": lambda: queue_api(a),
        "queue": lambda: queue_api(a),
    }
    return actions[a.command]()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    args = parser().parse_args()
    try:
        result = run(args)
        print(json.dumps(result, ensure_ascii=False, indent=2))
        if args.command == "eval" and not result["pass"]:
            sys.exit(1)
        if args.command == "discover" and result["errors"]:
            sys.exit(1)
    except (OSError, http.client.HTTPException, ValueError, KeyError, ParseError, ImportError) as error:
        print(json.dumps({"error": str(error)}), file=sys.stderr)
        sys.exit(2)
