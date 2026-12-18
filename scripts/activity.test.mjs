import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadActivity } from "./activity.mjs";
import { hash } from "./version.mjs";
const items = loadActivity();
test("editorial feed is newest first, with unknown dates last and metrics bound to source URLs", () => {
  const dates = items.map((item) => item.date || "");
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.equal(
    items.filter((item) => item.metrics).length,
    Object.keys(JSON.parse(readFileSync("data/metrics.json", "utf8"))).length,
  );
  for (const item of items) {
    assert.match(item.version, /^[0-9a-f]{12}$/);
    assert.ok(item.headline && item.notes.vi && item.notes.en);
  }
});
test("each news item and lesson has its own motion-aware illustration", () => {
  const lessons = JSON.parse(readFileSync("data/techniques.json", "utf8"));
  const art = new Set();
  for (const [folder, entries] of [
    ["stories", items],
    ["lessons", lessons],
  ]) {
    for (const { id } of entries) {
      const svg = readFileSync("public/" + folder + "/" + id + ".svg", "utf8");
      assert.match(svg, /prefers-reduced-motion:\s*no-preference/, id);
      assert.match(svg, /@keyframes/, id);
      assert.doesNotMatch(svg, /<(?:script|image|foreignObject)\b/i, id);
      const fingerprint = hash(svg.replace(/<title>.*?<\/title>/, ""));
      assert.ok(!art.has(fingerprint), id);
      art.add(fingerprint);
    }
  }
});
