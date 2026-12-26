// Run after a build. Uses the exact same date and sources as the site's export.
import { readFileSync } from "node:fs";

const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const { profiles, as_of_utc: date } = json("dist/coverage.json");
const people = json("data/people.json");
const watch = json("tools/watchlist.json");
const archives = json("tools/archives.json");
const name = (id) => people.find((p) => p.id === id).name;
const count = (rows, id) => rows.filter((row) => row.person === id).length;
const total = (key) => profiles.reduce((sum, p) => sum + p[key], 0);
const active = profiles.filter((p) => p.posts_30d).length;
const announced = profiles.filter((p) => p.next_announced).length;

console.log("# Public source coverage · " + date + " UTC\n");
console.log(`Of ${profiles.length} profiles, ${active} have an attributed post from the past 30 days and ${announced} have at least one upcoming appearance on file. The archive has ${total("posts").toLocaleString("en-US")} posts and ${total("studies")} Learn studies. ${watch.length} watchlist entries and ${archives.length} archive directories are configured. Some point to the same host.\n`);
console.log("The range covers dated Posts, Learn and library entries through the build date. Early counts sources for the early-life section. Bio counts milestones. Press counts reviewed third-party reports from the last 365 days. Video counts entries per profile, so a recording can appear more than once. Text counts records marked text_ready, including partial transcripts. Watch and Dir count configured inputs, regardless of their latest scan status. A dash means there is no date on file.\n");
console.log("| Person | Early | Bio | First | Latest | Posts 30d | Press | Video | Text | Next announced | Watch | Dir |");
console.log("|---|---:|---:|---|---|---:|---:|---:|---:|---|---:|---:|");
for (const row of profiles.sort((a,b) => (a.latest_source ?? "").localeCompare(b.latest_source ?? ""))) {
  const id = row.person;
  console.log("| " + [
    "["+name(id)+"](https://dankezo.github.io/experz/en/#person/"+id+"/8)",
    row.early_sources, row.events, row.first_source ?? "—", row.latest_source ?? "—",
    row.posts_30d, row.press_365d, row.videos, row.source_text_status.text_ready ?? 0,
    row.next_announced ?? "—", count(watch,id), count(archives,id)
  ].join(" | ") + " |");
}
console.log("\nPrioritize the oldest rows. Check each author's own archive, the host institution and the event organizer. For deceased subjects, look for historical material and dated reporting. Leave unknown dates blank. A new discussion about a past work belongs in Press, with both dates preserved.\n");
