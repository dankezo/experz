"""Lexical search over exactly one localized index. No LLM or hosted DB."""
import math
import re
import unicodedata
from collections import Counter

from discovery import save
from registry import by_id, get_card, load_index, read_bytes, require
import json
from hashlib import sha256

STOP = set("""
how why what where should when who which for is do a of the an if that to in with on about i it can my
lam nao sao the gi khi de cho toi la mot cua co duoc cach phai nen khi vao nhu va khong cac can muon
que quel quels quelle quelles sous comment pour la le les et des du au un une en qui ce je sur mon dans de ne pas faut il
como que para el los las al por un una con sin mi se del una puedo es donde cuando cuanto cuanta cuantos cuantas
как мне для на почему ли за или при что по где не и у в из а с от до если я когда зачем
怎样 怎么 如何 哪些 什么 为什么 是否
""".split())


def normalize(s):
    clean = unicodedata.normalize("NFKD", s.casefold().replace("đ", "d"))
    return "".join(c for c in clean if not unicodedata.combining(c))


def tokens(s, prefixes=False):
    # Drop the question phrase as a unit. "bao" alone also occurs in content words.
    clean = re.sub(r"\bbao nhieu\b", " ", normalize(s))
    han = re.findall(r"[\u3400-\u9fff]+", clean)
    parts = re.findall(r"[^\W_]+", re.sub(r"[\u3400-\u9fff]", " ", clean))
    words = {x for x in parts if len(x) > 1 and x not in STOP}
    # Preserve filenames as well as their parts, so AGENTS.md is a precise match.
    words.update(re.findall(r"\b\w+\.\w+\b", clean))
    words.update(seq[i:i+2] for seq in han for i in range(len(seq)-1) if seq[i:i+2] not in STOP)
    # Prefixes provide lower-weight evidence across inflections, e.g. inspect/inspection.
    if prefixes:
        words.update({word[:6]+"*" for word in words if len(word) >= 6})
    return words


def rank(rows, query, top=5):
    q = tokens(query, prefixes=True)
    # A single accidental match cannot support an extended question.
    # Adjacent Han bigrams overlap, so count each at half weight.
    terms = tokens(query)
    ordered = re.findall(r"[^\W_]+", normalize(query))
    phrases = {a + " " + b for a, b in zip(ordered, ordered[1:]) if a in terms and b in terms}
    units = sum(.5 if re.fullmatch(r"[\u3400-\u9fff]{2}", t) else 1 for t in terms)
    # Generic qualifiers can match unrelated fields. Keep the full question
    # length for the evidence threshold, but score only its subject words.
    if units >= 5:
        q = tokens(re.sub(r"\b(?:ly tuong|ideal|optimal|tot nhat)\b", " ", normalize(query)), prefixes=True)
    min_hits = max(1, math.ceil(units / 6))
    docs, freq = [], Counter()
    for row in rows:
        weighted = {}
        for field, boost in (("title", 3.0), ("summary", 2.0), ("keywords", 1.1),
                             ("tools", 1.5), ("name", 1.5), ("topic", 1.0), ("id", 1.0)):
            value = row.get(field, "")
            raw = " ".join(value) if isinstance(value, list) else value
            hits = tokens(raw, prefixes=True) & q
            for term in hits:
                weight = boost * (0.8 if term.endswith("*") else 1)
                weighted[term] = max(weighted.get(term, 0), weight)
            if len(hits) >= 2 and phrases:
                # Preserve adjacent words such as Vietnamese compound nouns.
                words = re.findall(r"[^\W_]+", normalize(raw))
                for phrase in phrases.intersection(a+" "+b for a,b in zip(words,words[1:])):
                    weighted[phrase] = max(weighted.get(phrase, 0), boost * 1.5)
        # Count each term once. An exact long word already covers its own prefix.
        for term in list(weighted):
            if len(term) >= 6 and not term.endswith("*"):
                weighted.pop(term[:6]+"*", None)
        docs.append((row, weighted))
        freq.update(weighted.keys())
    scored = []
    for row, weighted in docs:
        # A lone keyword stem can match unrelated questions across disciplines.
        # Keep inflected title hits and corroborated stems.
        if units >= 4 and len(weighted) == 1:
            term, weight = next(iter(weighted.items()))
            if term.endswith("*") and weight < 1.5:
                continue
        # After folding accents, short isolated syllables are weak evidence
        # in long questions. An adjacent phrase or a longer term still counts.
        required = min_hits
        if units >= 8 and all(len(t) <= 5 and " " not in t and t.isascii() for t in weighted):
            required += 1
        score = sum(w * math.log(1 + len(rows)/freq[t]) for t, w in sorted(weighted.items()))
        # Short folded syllables often overlap between unrelated questions.
        hits = sum(1 / 3 if len(t) < 3 and t.isascii() else 1
                   for t in weighted if " " not in t)
        if (hits >= required or (units == 1 and hits)) and not (
            len(q) >= 4 and all(w.isascii() and len(w) < 3 for w in weighted)
        ):
            scored.append((score, row))
    return [r for _, r in sorted(scored, key=lambda pair: (-pair[0], pair[1]["id"]))[:top]]


def search(base, query, lang, top):
    manifest, index = load_index(base, lang)
    entries = by_id(manifest["techniques"])
    hits = rank(index, query, top)
    return {"status": "matches" if hits else "insufficient_evidence",
            "version": manifest["version"], "lang": lang,
            "results": [{**row, "version": entries[row["id"]]["version"]} for row in hits]}


def study(base, query, person=None, top=5, key=None, version=None, lang="vi"):
    """Locate a study or exact chapter and verify only the selected Markdown."""
    suffix = ".en" if lang == "en" else ""
    index = json.loads(read_bytes(base, "studies/index" + suffix + ".json"))
    entries = by_id(index["items"])
    if key:
        item = entries.get(key)
        if not item or (person and item["person"] != person):
            return {"status": "insufficient_evidence"}
        require(not version or item["version"] == version, "Study version mismatch")
        body = read_bytes(base, "studies/" + key + suffix + ".md")
        require(sha256(body).hexdigest() == item["hash"], "Study hash mismatch")
        return {"id": key, "lang": index["locale"], "version": item["version"],
                "source": item["source"], "markdown": body.decode("utf8")}
    require(query and not version, "Supply a query or --id ID [--version VERSION]")
    rows = []
    for item in entries.values():
        if person and person != item["person"]:
            continue
        common = {k: item[k] for k in ("id", "person", "url", "source", "version")}
        rows.append({**common, "title": item["title"], "summary": item["summary"]})
        for section in item.get("sections", []):
            rows.append({**common, "title": section["heading"], "summary": section["body"],
                         "article": item["title"], "locator": item["locator"], "editorial": True})
        for chapter in item["chapters"]:
            rows.append({**common, "title": chapter["title"], "summary": chapter["note"],
                         "transcript": item.get("transcript"), "recap": item.get("recap"), "seconds": chapter["time"],
                         "jump": item["video"] + "&t=" + str(chapter["time"]) + "s"})
    hits = rank(rows, query, top)
    return {"status": "matches" if hits else "insufficient_evidence",
            "lang": index["locale"], "version": index["version"], "results": hits}


def get(base, key, version, lang):
    entries = by_id(json.loads(read_bytes(base, "manifest.json"))["techniques"])
    if key not in entries:
        return {"status": "insufficient_evidence"}
    card = get_card(base, key, entries[key], version)
    langs = card.pop("text")
    original = card["source"]["lang"]
    effective = lang if lang in langs and card.get("translations", {}).get(lang, {}).get("current", True) else original
    return {**card, "requested_lang": lang, "lang": effective,
            "translated": effective != original, "text": langs[effective]}


def sync(base, lang, cache):
    manifest, index = load_index(base, lang)
    path = cache / lang / "manifest.json"
    prev = by_id(json.loads(path.read_text(encoding="utf8"))["techniques"]) if path.exists() else {}
    current = by_id(manifest["techniques"])
    changed = [k for k, v in current.items() if v != prev.get(k)]
    save(cache / lang / "index" / lang / "search.json", index)
    save(path, manifest)
    return {"version": manifest["version"], "lang": lang, "updated": changed,
            "removed": sorted(prev.keys() - current.keys()), "index_base": str(cache / lang)}


def evaluate(base, cases):
    loaded = {}
    success, missing, refused, negatives = 0, [], 0, 0
    for case in cases:
        lang, target = case["lang"], case["id"]
        if lang not in loaded:
            loaded[lang] = load_index(base, lang)[1]
        hits = [r["id"] for r in rank(loaded[lang], case["query"])]
        if target is None:
            negatives += 1
            refused += int(not hits)
        elif target in hits:
            success += 1
            continue
        if target or hits:
            missing.append({**case, "retrieved": hits})
    n = len(cases) - negatives
    require(n > 0 and negatives > 0, "Need positive and negative questions")
    return {"recall_at_5": round(success / n, 4), "hits": success, "answerable": n,
            "refused": refused, "unanswerable": negatives, "misses": missing,
            "pass": success / n >= .9 and refused == negatives}
