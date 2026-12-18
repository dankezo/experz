"""Build local reading lists from the current source registry and discovery artifacts."""

import argparse
from pathlib import Path
import re
from registry import ROOT, read_json
from archives import review_lanes, normalize

CACHE = ROOT / ".experz"
DATA = ROOT / "data"


def cached(name):
    path = CACHE / (name + ".json")
    return read_json(path) if path.exists() else {}


def clean(value):
    return " ".join(re.sub(r"[<>\[\]|`*\\]", " ", value).split())


def link(label, url):
    address = url.replace("(", "%28").replace(")", "%29")
    return f"[{clean(label)}]({address})"


def generate(base, target):
    target.mkdir(exist_ok=True, parents=True)
    library = read_json(DATA / "library.json")
    headlines = read_json(DATA / "headlines.json")
    events = read_json(DATA / "appearances.json")
    archive = cached("archives")
    videos = cached("video-queue").get("items", [])
    articles = cached("article-queue").get("items", [])
    index = [
        "# Experz · Sổ đọc",
        "Số liệu trên máy sau lần quét gần nhất. Các cột có thể chồng lấp. Video có ghi chú theo mốc vẫn cần kiểm tra phần chưa đọc.",
        "| Hồ sơ | Phân tích | Tài liệu chờ ghi chú | Lượt xuất hiện | Cần transcript | Đầu mối từ danh mục |",
        "|---|---:|---:|---:|---:|---:|",
    ]
    for person in read_json(DATA / "people.json"):
        pid, name = person["id"], person["name"]

        def own(rows):
            return [r for r in rows if r["person"] == pid]

        feed = read_json(DATA / "activity" / (pid + ".json"))
        sources = own(library)
        occurrences = [r for r in feed + sources if r["id"] in events]
        leads = own(archive.get("items", []))
        missing = [r for r in own(videos) if r["status"] == "find_transcript"]
        failed = [r for r in own(articles) if r["status"] == "retry"]
        index.append(
            f"| [{name}]({pid}.md) | {len(feed)} | {len(sources)} | {len(occurrences)} | {len(missing)} | {len(leads)} |"
        )
        page = [
            "# " + name + " · Sổ đọc",
            link("Learn", base + "#person/" + pid)
            + " · "
            + link("Tiểu sử", base + "#person/" + pid + "/8")
            + " · "
            + link("Sự kiện", base + "#person/" + pid + "/9"),
        ]

        def section(title, rows):
            if rows:
                page.extend(
                    [f"## {title} ({len(rows)})", "\n".join("- " + r for r in rows)]
                )

        def reader(r):
            route = "#read/" if r["id"] in headlines else "#original/"
            return (
                link(headlines.get(r["id"], r["title"]), base + route + r["id"])
                + " · "
                + link("Nguồn", r["url"])
            )

        section(
            "Máy chưa đọc được",
            [link(r["id"], r["url"]) + " · " + clean(r["error"]) for r in failed],
        )
        section(
            "Cần tìm bản chép lời",
            [link(r.get("title", r["video"]), r["url"]) for r in missing],
        )
        section(
            "Đã đối chiếu một phần",
            [
                link(r.get("title", r["video"]), base + "#read/" + r["study"])
                + f" · {r['chapter_notes']} mốc"
                for r in own(videos)
                if r["status"] == "partial_notes"
            ],
        )
        section(
            "Lịch sử xuất hiện",
            [
                reader(r)
                for r in sorted(
                    occurrences,
                    key=lambda r: events[r["id"]].get("date") or r.get("date") or "",
                    reverse=True,
                )
            ],
        )
        for kind, label in [
            ("writing", "Tài liệu cần đọc"),
            ("slides", "Slide cần đối chiếu"),
            ("video", "Bản ghi chưa có ghi chú"),
        ]:
            section(label, [reader(r) for r in sources if r["kind"] == kind])
        section("Bài đã biên tập", [reader(r) for r in feed])
        known = {normalize(r["url"]) for r in feed + sources}
        pending = [
            r
            for r in leads
            if r["status"] == "verify_identity" and r["url"] not in known
        ]
        if pending:
            page.extend(
                [
                    "## Đầu mối chờ xác minh",
                    "Kiểm tra tác giả, người nói, phiên bản và thời điểm trước khi sử dụng. Mỗi dự án chỉ liệt kê tối đa ba PR ưu tiên.",
                ]
            )
            lookup = {r["url"]: link(r["title"] or r["url"], r["url"]) for r in pending}
            for kind, group in review_lanes(pending)[pid].items():
                if kind == "pull_request":
                    for project, urls in group.items():
                        section(clean(project), [lookup[url] for url in urls])
                else:
                    section(kind, [lookup[url] for url in group])
        (target / (pid + ".md")).write_text("\n\n".join(page) + "\n", encoding="utf8")
    (target / "index.md").write_text(
        "\n\n".join(index[:2]) + "\n\n" + "\n".join(index[2:]) + "\n", encoding="utf8"
    )


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--base", default="http://127.0.0.1:4321/")
    args = cli.parse_args()
    generate(args.base.rstrip("/") + "/", CACHE / "dossiers")
