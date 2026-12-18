import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadActivity, loadLives } from "./activity.mjs";
import { hash } from "./version.mjs";
const items = loadActivity();
test("career sources and chapter links are tied to the right person and recording", () => {
  const lives = loadLives(items);
  const videos = new Set();
  for (const a of items) {
    const s = a.study;
    assert.ok(lives[a.person]?.events.length);
    assert.equal(s.locale, "vi");
    if (!s.video) continue;
    assert.ok(!videos.has(a.person + s.video));
    videos.add(a.person + s.video);
    assert.ok(s.start >= 0 && s.start < s.duration);
    if (s.chapters.length)
      assert.ok(Boolean(s.transcript) !== Boolean(s.recap));
    for (const [i, c] of s.chapters.entries()) {
      assert.ok(
        c.time < s.duration && c.time > (s.chapters[i - 1]?.time ?? -1),
      );
    }
  }
});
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

test("source editions bind to a published PR and a source revision", () => {
  const editions = JSON.parse(readFileSync("data/editions.json", "utf8"));
  for (const [url, e] of Object.entries(editions)) {
    assert.ok(items.some((a) => a.url === url));
    assert.match(url, /^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/);
    assert.match(e.digest, /^[a-f0-9]{64}$/);
    assert.ok(e.version >= 1 && e.vi.trim());
  }
});
