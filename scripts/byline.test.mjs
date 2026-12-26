import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { collectPosts, matchesAuthor, validatePost } from "./posts.mjs";

const read = (file) =>
  JSON.parse(readFileSync("data/" + file + ".json", "utf8"));
const posts = collectPosts();
const byUrl = new Map(posts.map((p) => [p.url, p]));
const social = read("posts-social");

test("coverage identifies subjects separately from bylines and keeps metrics traceable", () => {
  const people = new Set(read("people").map((p) => p.id));
  const hosts = {
    Reuters: "www.investing.com",
    "Associated Press": "apnews.com",
    "Hacker News": "news.ycombinator.com",
    TechRadar: "www.techradar.com",
    Phoronix: "www.phoronix.com",
    Axios: "www.axios.com",
    "CNBC · Squawk Pod": "podcasts.apple.com",
    "Law and Technology": "lawandtechnology.org",
    "Lex Fridman Podcast": "www.youtube.com",
    "632nm": "www.youtube.com",
    Bloomberg: "www.youtube.com",
    "Y Combinator": "www.youtube.com",
    "The Economist": "www.youtube.com",
  };
  const seen = new Set();
  for (const p of read("press")) {
    assert.ok(people.has(p.person));
    assert.ok(!seen.has(p.url) && !byUrl.has(p.url), p.url);
    seen.add(p.url);
    const url = new URL(p.url);
    assert.equal(url.protocol, "https:");
    assert.equal(url.hostname, hosts[p.publisher]);
    assert.equal(new Date(p.date).toISOString().slice(0, 10), p.date);
    for (const text of [p.en, p.vi, p.detail, p.detailVI])
      assert.ok(text.trim());
    if (p.type === "discussion") {
      assert.equal(byUrl.get(p.original)?.person, p.person);
      assert.ok(byUrl.get(p.original).date <= p.date);
    }
    const m = p.metric;
    if (!m) continue;
    assert.equal(new Date(m.measured).toISOString().slice(0, 10), m.measured);
    assert.ok(m.measured >= p.date);
    if (m.site === "HN") {
      assert.match(
        m.reference,
        /^https:\/\/news\.ycombinator\.com\/item\?id=\d+$/,
      );
      assert.ok(Number.isInteger(m.points) && Number.isInteger(m.comments));
    } else {
      assert.equal(m.site, "YouTube");
      assert.equal(m.reference, p.url);
      assert.match(
        p.url,
        /^https:\/\/www\.youtube\.com\/watch\?v=[a-zA-Z0-9_-]{11}$/,
      );
      assert.ok(Number.isInteger(m.views) && m.views >= 0);
    }
  }
});

test("a social post must match its owner, host and post route", () => {
  const lauren = social.find(
    (p) => p.person === "lauren-tan" && p.url.startsWith("https://x.com/"),
  );
  validatePost(lauren);
  validatePost({
    ...lauren,
    url: lauren.url.replace("x.com/poteto", "twitter.com/Poteto"),
  });
  for (const url of [
    lauren.url.replace("poteto", "karpathy"),
    lauren.url.replace("poteto", "poteto_team"),
    lauren.url.replace("x.com", "x.com.example.org"),
    lauren.url.replace("x.com", "x.com@wrong.example"),
    "https://x.com/poteto",
    "https://x.com/i/status/12345",
    "https://x.com/poteto/status/12345/photos/1",
  ])
    assert.throws(() => validatePost({ ...lauren, url }), /Invalid post/);
  for (const p of social.filter((p) =>
    /instagram|facebook|threads/.test(p.url),
  ))
    assert.throws(
      () => validatePost({ ...p, person: "lauren-tan" }),
      /Invalid post/,
    );
});

test("Bluesky identity uses the account DID and handle, not just a matching record key", () => {
  const row = read("posts-open").find(
    (p) => p.uri?.startsWith("at://") && p.url.startsWith("https://bsky.app/"),
  );
  assert.ok(row);
  validatePost(row);
  assert.throws(() =>
    validatePost({
      ...row,
      uri: row.uri.replace(/did:plc:\w+/, "did:plc:wrong"),
    }),
  );
  assert.throws(() =>
    validatePost({
      ...row,
      url: row.url.replace(/profile\/[^/]+/, "profile/another.example"),
    }),
  );
});

test("shared repositories use the PR author, not the repository owner", () => {
  const batch = read("posts-github");
  assert.ok(batch.length);
  for (const p of batch) {
    const published = byUrl.get(p.url);
    assert.equal(published?.person, p.person, p.url);
    assert.equal(published.authorLogin, p.authorLogin, p.url);
    assert.throws(
      () => validatePost({ ...p, authorLogin: "repository-owner" }),
      /Invalid post/,
    );
    assert.throws(
      () => validatePost({ ...p, authorLogin: undefined }),
      /Invalid post/,
    );
  }
  const cursor = byUrl.get("https://github.com/cursor/plugins/pull/1422");
  assert.equal(cursor.person, "lauren-tan");
  assert.equal(cursor.reader, "#read/tan-blind-controls");
  assert.ok(
    !matchesAuthor({
      ...cursor,
      person: "boris-cherny",
      authorLogin: "bcherny",
    }),
  );
  assert.ok(
    !matchesAuthor({
      ...cursor,
      url: "https://github.com/cursor/plugins/pull/9999999",
    }),
  );
});

test("Learn-only references stay outside Posts even when they are dated writings", () => {
  assert.ok(read("library").some((row) => row.id === "zhao-cc6f19e94042"));
  for (const url of [
    "https://campfire.we-b.site/",
    "https://reflect.app/blog/tool_sheds_tibo_louis-lucas",
    "https://github.com/karpathy/autoresearch",
    "https://github.com/karpathy/nanochat",
    "https://arxiv.org/html/2409.17146v1",
    "https://arxiv.org/abs/2206.06994",
    "https://github.com/git/git/commit/e83c5163316f89bfbde7d9ab23ca2e25604af290",
  ])
    assert.ok(!byUrl.has(url), url);
  const fake = {
    id: "other",
    title: "About an engineer",
    kind: "post",
    person: "ryan-lopopolo",
    date: "2026-01-01",
    study: {},
  };
  const imported = collectPosts(
    [
      "https://openai.com/news/other",
      "https://x.com/karpathy/status/12345",
      "https://hyperbo.la/about/",
      "https://antfu.me/posts/example",
    ].map((url) => ({ ...fake, url })),
  );
  assert.ok(!imported.some((p) => p.reader === "#read/other"));
});

test("shared publishers require the exact reviewed path and credited author", () => {
  for (const [person, url] of [
    ["jacky-zhao", "https://frontier.replit.com/free-the-models/"],
    ["lauren-tan", "https://react.dev/blog/2025/10/07/react-compiler-1"],
    ["anthony-fu", "https://nuxt.com/blog/shiki-v1"],
    ["alexandr-wang", "https://scale.com/blog/point-cloud-segmentation"],
    ["elon-musk", "https://www.spacex.com/updates#xai-joins-spacex"],
    ["ryan-lopopolo", "https://openai.com/index/harness-engineering/"],
    ["warren-buffett", "https://www.berkshirehathaway.com/letters/2007ltr.pdf"],
    [
      "jeff-bezos",
      "https://www.aboutamazon.com/news/company-news/2016-letter-to-shareholders",
    ],
    [
      "atul-gawande",
      "https://www.newyorker.com/magazine/2007/12/10/the-checklist",
    ],
  ]) {
    assert.equal(byUrl.get(url)?.person, person, url);
    assert.ok(!matchesAuthor({ person, url: url + "-other" }), url);
    assert.ok(!matchesAuthor({ person: "bill-gates", url }), url);
  }
});

test("joint research stays in Learn without a personal post byline", () => {
  for (const person of ["dustin-moody", "atul-gawande", "eric-topol"]) {
    const [paper] = read("activity/" + person);
    assert.ok(paper.url);
    assert.equal(byUrl.has(paper.url), false, paper.url);
    assert.ok(!matchesAuthor(paper), paper.url);
  }
});

test("the reviewed refresh is present exactly once per source", () => {
  const additions = read("posts-refresh");
  assert.ok(additions.length);
  for (const p of additions) {
    assert.equal(posts.filter((row) => row.url === p.url).length, 1, p.url);
    assert.equal(byUrl.get(p.url).person, p.person, p.url);
  }
});

test("blog cards have an introduction and a destination beyond the headline", () => {
  for (const p of posts.filter((p) => p.platform === "Blog")) {
    for (const lang of ["en", "vi"])
      assert.ok(p.intro?.[lang] && p.intro[lang] !== p.title, p.url);
    assert.match(p.reader || p.url, /^(?:#(?:read|original)\/|https:\/\/)/);
  }
});
