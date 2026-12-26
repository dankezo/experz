import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { collectPosts } from "./posts.mjs";
import { recentDate } from "../src/bulletinRows.mjs";
const today = new Date().toISOString().slice(0, 10);
const {
  values: { dir },
} = parseArgs({
  options: { dir: { type: "string", default: ".experz" } },
});
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const posts = collectPosts().filter((p) => recentDate(p.date, 0, today));
const known = new Set(posts.map((p) => p.url));
const pending = new Map(),
  missing = [];
for (const key of [
  "post-candidates",
  "x-review",
  "post-index-review",
  "github-review",
]) {
  const file = join(dir, key + ".json");
  if (!existsSync(file)) {
    missing.push(key);
    continue;
  }
  const report = read(file);
  if (
    Object.values(report.accounts || {}).some(
      (row) => row.error || row.partial,
    ) ||
    Object.keys(report.errors || {}).length
  )
    missing.push(key);
  for (const item of report.items || report) {
    if (item.url && !known.has(item.url) && recentDate(item.date, 30, today))
      pending.set(item.url, item.person);
  }
}
console.log("# Độ mới của Posts · " + today + " UTC\n");
console.log(
  "Ngày gốc trong kho và đầu mối chưa biên tập là hai số liệu riêng. Xem tệp discovery-review để đối chiếu trước khi đưa vào PR.\n",
);
if (missing.length)
  console.log("Nguồn thiếu hoặc quét chưa đủ · " + missing.join(", ") + "\n");
console.log(
  "| Hồ sơ | Bài mới nhất trong kho | 7 ngày | 30 ngày | Đầu mối 30 ngày |",
);
console.log("|---|---|---:|---:|---:|");
const people = read("data/people.json").map(({ id, name }) => {
  const rows = posts.filter((p) => p.person === id);
  return {
    id,
    name,
    last: rows[0]?.date || "",
    week: rows.filter((p) => recentDate(p.date, 7, today)).length,
    month: rows.filter((p) => recentDate(p.date, 30, today)).length,
    queue: [...pending.values()].filter((pid) => pid === id).length,
  };
});
const active = people.filter((p) => p.month > 0).length;
const waiting = people.filter((p) => p.queue > 0);
console.log(
  `| **${active}/${people.length} hồ sơ có bài trong 30 ngày** | ${posts[0]?.date || "—"} | ${people.reduce((n, p) => n + p.week, 0)} | ${people.reduce((n, p) => n + p.month, 0)} | ${waiting.reduce((n, p) => n + p.queue, 0)} |`,
);
for (const p of people.sort((a, b) => a.last.localeCompare(b.last)))
  console.log(
    `| ${p.name} | ${p.last || "—"} | ${p.week} | ${p.month || "**0**"} | ${p.queue} |`,
  );

console.log("\n## Video theo hồ sơ\n");
const queuePath = join(dir, "video-queue.json");
const scanPath = join(dir, "channel-review.json");
if (!existsSync(queuePath) || !existsSync(scanPath)) {
  console.log("Thiếu báo cáo dò video. Kiểm tra bước quét kênh.");
} else {
  const { items, errors = [] } = read(queuePath);
  const matches = items.filter((r) => r.transcript_candidates?.length);
  console.log(
    `Có ${matches.length} mục tìm được đường dẫn bản chép chờ kiểm tra trong video-queue.json.\n`,
  );
  const { channels, checked } = read(scanPath);
  const all = Object.entries(channels);
  const failed = all.filter(([, c]) => !c.videos).map(([name]) => name);
  console.log(
    `Quét lúc ${checked} · ${all.length - failed.length}/${all.length} kênh · ${all.reduce((n, [, c]) => n + c.videos, 0)} mục · ${errors.length} lỗi nguồn.\n`,
  );
  if (failed.length) console.log("Chưa đọc được · " + failed.join(", ") + "\n");
  console.log(
    "Các số bên dưới là khối lượng công việc trong hàng chờ. Một kết quả trùng tên cần được kiểm tra trước khi xuất bản.\n",
  );
  console.log(
    "| Hồ sơ | Mới | Cần xác minh lại | Chưa có lời | Chỉ có CC | Bản viết / dịch | Chỉ có hồ sơ | Có bản chép, chờ đọc | Đã ghi chú một phần |",
  );
  console.log("|---|---:|---:|---:|---:|---:|---:|---:|---:|");
  for (const p of people) {
    const count = (status) =>
      items.filter((r) => r.person === p.id && r.status === status).length;
    console.log(
      `| ${p.name} | ${count("verify_identity")} | ${count("unavailable") + count("unresolved")} | ${count("find_transcript")} | ${count("captions_only")} | ${count("written_only") + count("translation_only")} | ${count("catalog_only")} | ${count("text_ready")} | ${count("partial_notes")} |`,
    );
  }
}
