import { existsSync, readFileSync } from "node:fs";
import { collectPosts } from "./posts.mjs";
import { recentDate } from "../src/bulletinRows.mjs";
const today = new Date().toISOString().slice(0, 10);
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
  const file = ".experz/" + key + ".json";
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
for (const p of people.sort((a, b) => a.last.localeCompare(b.last)))
  console.log(
    `| ${p.name} | ${p.last || "—"} | ${p.week} | ${p.month || "**0**"} | ${p.queue} |`,
  );
