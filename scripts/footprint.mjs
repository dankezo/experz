import { readFileSync } from "node:fs";
import { recentDate } from "../src/bulletinRows.mjs";

const read = (name) =>
  JSON.parse(readFileSync("data/" + name + ".json", "utf8"));
const press = read("press"),
  library = read("library"),
  appearances = read("appearances"),
  upcoming = read("upcoming");
export function footprint(
  person,
  posts,
  activity,
  day = new Date().toISOString().slice(0, 10),
) {
  const byPerson = (entry) => entry.person === person;
  const writings = posts.filter(
    (p) => byPerson(p) && recentDate(p.date, 0, day),
  );
  const reports = press.filter(
    (p) => byPerson(p) && recentDate(p.date, 365, day),
  );
  const sources = [...activity, ...library].filter(byPerson);
  const dates = [...writings, ...sources]
    .map((row) => row.date)
    .filter((d) => d && /^\d{4}-\d\d-\d\d$/.test(d) && d <= day)
    .sort();
  return {
    first_source: dates.at(0) ?? null,
    latest_source: dates.at(-1) ?? null,
    posts: writings.length,
    posts_30d: writings.filter((p) => recentDate(p.date, 30, day)).length,
    press_365d: reports.length,
    latest_press:
      reports
        .map((p) => p.date)
        .sort()
        .at(-1) ?? null,
    appearances: sources.filter((p) => p.id in appearances).length,
    videos: sources.filter((p) => p.study?.video || p.kind === "video").length,
    next_announced:
      upcoming
        .filter((e) => e.people.includes(person) && e.date >= day)
        .map((e) => e.date)
        .sort()
        .at(0) ?? null,
  };
}
