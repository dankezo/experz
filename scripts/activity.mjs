import { readFileSync, readdirSync } from "node:fs";
import { hash } from "./version.mjs";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
function snapshot(entry, stat) {
  if (!stat) return null;
  const url = new URL(entry.url);
  const video =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1)
      : url.searchParams.get("v");
  const isHN =
    stat.site === "HN" &&
    stat.source === entry.url &&
    /^https:\/\/news\.ycombinator\.com\/item\?id=\d+$/.test(stat.reference) &&
    Number.isSafeInteger(stat.points) &&
    stat.points > 0 &&
    stat.views === undefined;
  const isVideo =
    stat.site === "YouTube" &&
    /^(?:(?:www\.|m\.)?youtube\.com|youtu\.be)$/.test(url.hostname) &&
    /^[\w-]{11}$/.test(video || "") &&
    stat.reference === "https://www.youtube.com/watch?v=" + video &&
    Number.isSafeInteger(stat.views) &&
    stat.views > 0 &&
    stat.points === undefined;
  if (
    !(isHN || isVideo) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(stat.measured) ||
    isNaN(Date.parse(stat.measured))
  )
    throw Error("Unmatched or invalid snapshot for " + entry.id);
  return stat;
}
export function loadActivity() {
  const folder = "data/activity/";
  const headlines = read("data/headlines.json");
  const metrics = read("data/metrics.json");
  const people = new Set(read("data/people.json").map((p) => p.id));
  const owners = new Map(
    read("data/techniques.json").map((t) => [t.id, t.person]),
  );
  const ids = new Set(),
    urls = new Set();
  return readdirSync(folder)
    .sort()
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => read(folder + f))
    .map((entry) => {
      const { id, person, kind, title, locator, date, notes, url, lesson } =
        entry;
      const u = new URL(url),
        key = person + ":" + url;
      if (
        !people.has(person) ||
        owners.get(lesson) !== person ||
        !["post", "talk", "video"].includes(kind) ||
        !title ||
        !locator ||
        !/^[a-z0-9][a-z0-9-]*$/.test(id) ||
        ids.has(id) ||
        urls.has(key) ||
        u.protocol !== "https:" ||
        u.username ||
        u.password ||
        (date !== null &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)))) ||
        !["vi", "en", "zh", "ru", "es", "fr"].every((l) => notes?.[l]?.trim())
      )
        throw Error("Invalid or duplicate activity " + id + " " + url);
      ids.add(id);
      urls.add(key);
      const headline = headlines[id] || title;
      return {
        ...entry,
        headline,
        version: hash(JSON.stringify([entry, headline])).slice(0, 12),
        metrics: snapshot(entry, metrics[id]),
      };
    })
    .sort(
      (a, b) =>
        (b.date || "").localeCompare(a.date || "") || a.id.localeCompare(b.id),
    );
}
