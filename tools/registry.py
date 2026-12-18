"""Shared checks for the human corpus and the agent exports."""
from hashlib import sha256
import json
from pathlib import Path
import re
from urllib.parse import parse_qs

from public_web import check_url, fetch

ROOT = Path(__file__).resolve().parents[1]
LANGS = ("vi", "en", "zh", "ru", "fr", "es")


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def by_id(rows):
    indexed = {}
    for row in rows:
        key = row["id"]
        require(re.fullmatch("[a-z0-9]+(?:-[a-z0-9]+)*", key), "Invalid ID")
        require(key not in indexed, "Duplicate ID: " + key)
        indexed[key] = row
    return indexed


def read_bytes(base, path):
    if base.startswith("https://"):
        p = check_url(base)
        require(not p.query and not p.fragment, "Invalid base")
        return fetch(base.rstrip("/") + "/" + path, limit=25_000_000)[0]
    require("://" not in base, "Expected HTTPS or local folder")
    return (Path(base) / path).read_bytes()


def validate_locator(source):
    p = check_url(source["url"])
    loc = source["locator"].strip()
    require(loc.casefold() not in {"", "todo", "unknown", "n/a", "tbd", "-", "?"}, "Missing locator")
    if p.hostname not in {"www.youtube.com", "youtube.com", "youtu.be", "m.youtube.com"}:
        return
    q = parse_qs(p.query)
    m = re.search(r"(?<!\d)(?:(\d+):)?(\d{1,3}):(\d\d)(?!\d)", loc)
    require(m and int(m[3]) < 60 and (not m[1] or int(m[2]) < 60), "Missing/invalid video time")
    seconds = 3600 * int(m[1] or 0) + 60 * int(m[2]) + int(m[3])
    start = q.get("t", q.get("start", [""]))[0]
    require(start.removesuffix("s") == str(seconds), "Timestamp differs from locator")


def get_card(base, key, meta, version=None):
    require(meta["id"] == key and re.fullmatch("[a-z0-9-]+", key), "Invalid ID")
    require(version is None or version == meta["version"], "Requested version unavailable")
    payload = read_bytes(base, f"techniques/{key}.json")
    require(sha256(payload).hexdigest() == meta["hash"], "SHA256 mismatch: " + key)
    card = json.loads(payload)
    for field in ["id", "version", "person"]:
        require(card[field] == meta[field], "Manifest mismatch: " + field)
    validate_locator(card["source"])
    return card


def load_index(base, lang):
    require(lang in LANGS, "Unsupported language")
    manifest = json.loads(read_bytes(base, "manifest.json"))
    index = json.loads(read_bytes(base, f"index/{lang}/search.json"))
    registry = by_id(manifest["techniques"])
    require(registry.keys() == by_id(index).keys(), "Incomplete or stale index")
    for row in index:
        entry = registry[row["id"]]
        require(row["person"] == entry["person"], "Invalid author")
        require(row.get("version",entry["version"]) == entry["version"], "Stale search index")
    return manifest, index


def validate(root=ROOT, dist=None):
    from jsonschema import Draft202012Validator, FormatChecker

    def load(name):
        schema = read_json(root / "schemas" / f"{name}.schema.json")
        Draft202012Validator.check_schema(schema)
        records = read_json(root / "data" / f"{name}.json")
        error = next(Draft202012Validator(schema, format_checker=FormatChecker()).iter_errors(records), None)
        if error:
            raise ValueError(f"{name}{error.json_path}: {error.message[:200]}")
        return by_id(records)

    people, cards = load("people"), load("techniques")
    for person in people.values():
        for link in person["links"]:
            check_url(link["url"])
    for key, card in cards.items():
        require(card["person"] in people, key + ": unknown person")
        source = card["source"]
        validate_locator(source)
        require(source["lang"] in card["text"], key + ": missing original")
        for tool in card["tools"]:
            check_url(tool["url"])
    if dist:
        manifest_schema = read_json(root / "schemas" / "manifest.schema.json")
        Draft202012Validator(manifest_schema, format_checker=FormatChecker()).validate(
            read_json(Path(dist) / "manifest.json"))
        validators = {}
        for name in ("person","technique"):
            schema = read_json(Path(dist) / "schemas" / (name + ".schema.json"))
            Draft202012Validator.check_schema(schema)
            validators[name] = Draft202012Validator(schema, format_checker=FormatChecker())
        for profile in people:
            validators["person"].validate(read_json(Path(dist) / "people" / profile / "profile.json"))
        revisions = by_id(read_json(Path(dist) / "manifest.json")["techniques"])
        exports = {}
        for entry in revisions.values():
            card = get_card(str(dist), entry["id"], entry)
            validators["technique"].validate(card)
            orig = cards[entry["id"]]
            require(all(card.get(k) == v for k, v in orig.items()), "Stale export: " + entry["id"])
            exports[entry["id"]] = card
        for lang in LANGS:
            manifest, index = load_index(str(dist), lang)
            require(by_id(manifest["people"]).keys() == people.keys(), "Manifest people mismatch")
            require(cards.keys() == by_id(index).keys(), "Index missing techniques")
            for row in index:
                card = exports[row["id"]]
                effective = lang if card["translations"].get(lang, {}).get("current") else card["source"]["lang"]
                txt = card["text"][effective]
                require(row["title"] == txt["title"], row["id"] + ": stale localized title")
    return {"people": len(people), "techniques": len(cards), "validated_exports": bool(dist)}
