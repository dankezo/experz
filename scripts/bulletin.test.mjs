import test from "node:test";
import assert from "node:assert/strict";
import { digest, recentDate } from "../src/bulletinRows.mjs";
const today = "2026-12-20";
test("coverage joins the timeline once, preserving a separate discussion and original byline", () => {
  const source = {
    date: "2026-12-19",
    person: "p",
    url: "https://example.com/post",
    key: "author",
  };
  const discussion = {
    ...source,
    date: today,
    url: "https://news.ycombinator.com/item?id=1",
    key: "hn",
    original: source.url,
  };
  const video = {
    ...source,
    url: "https://example.com/talk",
    kind: "video",
    id: "talk",
    date: "2026-12-18",
  };
  const rows = digest(
    {
      items: [source],
      today,
      press: [
        discussion,
        discussion,
        source,
        video,
        { ...discussion, url: "future", date: "2026-12-21" },
      ],
    },
    [video],
  );
  assert.deepEqual(
    rows.map((x) => x.href),
    ["#news/hn", "#news/author", "#read/talk"],
  );
  assert.equal(rows[0].press.original, rows[1].post.url);
  assert.equal(rows[0].post, undefined);
});
test("news includes exactly the selected number of UTC dates and rejects future posts", () => {
  assert.ok(recentDate("2026-12-14", 7, today));
  assert.ok(!recentDate("2026-12-13", 7, today));
  assert.ok(!recentDate("2026-12-21", 0, today));
  assert.ok(!recentDate(null, 0, today));
});
test("bulletin merges shared posts and studies, skips old and future items and keeps URLs stable across edits", () => {
  const post = {
    person: "p",
    key: "stable",
    version: "v1",
    url: "https://x.com/p/status/1",
    date: "2026-12-18",
    reader: "#read/demo",
  };
  const study = {
    id: "demo",
    kind: "post",
    person: "p",
    url: post.url,
    date: post.date,
    study: {},
  };
  const video = {
    ...study,
    id: "film",
    url: "https://example.com/film",
    kind: "video",
    date: "2026-12-19",
  };
  const entries = digest(
    {
      today,
      items: [
        post,
        post,
        { ...post, url: "future", date: "2026-12-25" },
        { ...post, url: "old", date: "2021-12-25" },
      ],
    },
    [study, video, { ...study, id: "ref", url: "other" }],
  );
  assert.deepEqual(
    entries.map((e) => e.href),
    ["#read/film", "#news/stable"],
  );
  assert.equal(entries[1].story, study);
});

test("X cards and day groups agree with the local widget, while exports keep UTC", () => {
  const post = {
    platform: "X",
    url: "https://x.com/elonmusk/status/2134430783687499789",
    date: "2026-12-19",
  };
  const data = { today, items: [post] };
  const local = new Date("2026-12-19T23:28:49.294Z");
  assert.equal(digest(data, [])[0].date, post.date);
  assert.equal(digest(data, [], true)[0].date, "2026-12-" + local.getDate());
  const archive = { ...post, date: "2021-04-04" };
  assert.equal(
    digest({ today: archive.date, items: [archive] }, [], true)[0].date,
    archive.date,
  );
});
