import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
export const hash = (s) => createHash("sha256").update(s).digest("hex");
const revisions = existsSync("data/revisions.json")
  ? JSON.parse(readFileSync("data/revisions.json", "utf8"))
  : {};
export function revision(t) {
  const { text, ...meta } = t,
    original = hash(JSON.stringify([meta, text[t.source.lang]])).slice(0, 12);
  const record = revisions[t.id];
  const translations = Object.fromEntries(
    Object.entries(text).map(([lang, v]) => {
      const from =
        lang === t.source.lang ? original : (record?.from?.[lang] ?? original);
      return [
        lang,
        {
          version: hash(JSON.stringify([from, v])).slice(0, 12),
          from,
          current: from === original,
        },
      ];
    }),
  );
  return {
    original,
    version: hash(JSON.stringify([t, translations])).slice(0, 12),
    updated: record?.updated || "2026-12-18",
    translations,
  };
}
