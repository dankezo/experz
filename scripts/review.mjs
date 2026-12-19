// An editor explicitly acknowledges which translations match the current source.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { revision } from "./version.mjs";

const [id, ...langs] = process.argv.slice(2);
if (!id || !langs.length)
  throw Error(
    "Usage: node scripts/review.mjs ID vi [fr ...] | --bootstrap all",
  );
const records = JSON.parse(readFileSync("data/techniques.json", "utf8"));
const path = "data/revisions.json";
const previous = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
const init = id === "--bootstrap" && langs.join(" ") === "all";
if (init && existsSync(path))
  throw Error("Cannot overwrite existing revisions");
const selection = init ? records : records.filter((t) => t.id === id);
if (!selection.length) throw Error("Unknown ID");
for (const card of selection) {
  const { original } = revision(card);
  const from = { ...previous[card.id]?.from };
  for (const lang of init ? Object.keys(card.text) : langs) {
    if (!Object.hasOwn(card.text, lang)) throw Error("No text for " + lang);
    if (lang !== card.source.lang) from[lang] = original;
  }
  previous[card.id] = { updated: new Date().toISOString().slice(0, 10), from };
}
writeFileSync(path, JSON.stringify(previous, null, 2) + "\n");
