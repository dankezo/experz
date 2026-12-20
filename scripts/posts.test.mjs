import { test } from "node:test";
import assert from "node:assert/strict";
import { collectPosts, postFiles, validatePost } from "./posts.mjs";
import { cutoff } from "../src/postDate.mjs";

test("the one-year window includes the anniversary and clamps leap day", () => {
  assert.equal(cutoff("2024-02-29"), "2023-02-28");
  const make = (date) => ({
    person: "lauren-tan",
    date,
    url: "https://example.org/" + date,
    lang: "en",
    text: "Post",
  });
  const files = postFiles(
    ["2026-12-20", "2026-12-19", "2025-12-19", "2025-12-18", "2022-05-01"].map(
      make,
    ),
    "2026-12-19",
  ).filter((f) => f.person === "lauren-tan");
  const index = files.find((f) => f.part === "index").body;
  assert.deepEqual(
    index.items.map((i) => i.date),
    ["2026-12-19", "2025-12-19"],
  );
  assert.deepEqual(index.archive, { 2025: 1, 2022: 1 });
  assert.ok(!JSON.stringify(index).includes("2025-12-18"));
  assert.deepEqual(files.find((f) => f.part === "2025").body.items, [
    make("2025-12-18"),
  ]);
});
test("no duplicate posts across year shards, each direct link is retained", () => {
  const a = collectPosts();
  const keys = a.map((p) => p.person + " " + p.url);
  assert.equal(new Set(keys).size, a.length);
  const files = postFiles(a, "2090-12-19");
  assert.equal(files.flatMap((f) => f.body.items).length, a.length);
  for (const p of a) {
    if (p.platform === "X") {
      const number = p.url.match(/status\/(\d+)/)?.[1];
      assert.ok(number, p.url);
      if (number.length >= 15)
        assert.equal(
          new Date(Number(BigInt(number) >> 22n) + 1288834974657)
            .toISOString()
            .slice(0, 10),
          p.date,
          p.url,
        );
    }
    assert.ok([p.text, p.title, p.preview].filter(Boolean).length === 1, p.url);
    if (p.translations)
      for (const t of Object.values(p.translations)) {
        if (p.text || p.preview)
          for (const l of p.links || []) assert.ok(t.includes(l.label), p.url);
      }
  }
});
test("reject stale link labels, altered YouTube targets, and mismatched Bluesky IDs", () => {
  const row = {
    url: "https://x.com/poteto/status/2097732320606507506",
    person: "lauren-tan",
    date: "2026-09-09",
    text: "Check https://youtu.be/abcdef",
    lang: "en",
  };
  assert.throws(() =>
    validatePost({
      ...row,
      translations: { vi: "Xem https://youtu.be/other" },
    }),
  );
  assert.throws(() =>
    validatePost({
      ...row,
      links: [{ label: "unknown", url: "https://x.com/" }],
    }),
  );
  assert.throws(() =>
    validatePost({ ...row, uri: "at://did:plc:123/app.bsky.feed.post/456" }),
  );
  assert.throws(() => validatePost({ ...row, url: "javascript:alert(1)" }));
});
