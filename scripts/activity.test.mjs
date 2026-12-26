import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadActivity, loadLives } from "./activity.mjs";
import { hash } from "./version.mjs";
import { englishActivity } from "./editorial.mjs";
const items = loadActivity();
const english = englishActivity(items);
test("each study has a distinct practice case with a worked answer in both editions", () => {
  for (const edition of [items, english]) {
    const questions = new Set();
    const answers = new Set();
    for (const { id, study } of edition) {
      const cases = study.guide.filter(([title]) => title.startsWith("?"));
      assert.equal(cases.length, 1, id);
      const [[question, answer]] = cases;
      assert.match(question, /^\?[^?].+\?$/, id);
      assert.ok(
        answer.trim() && !questions.has(question) && !answers.has(answer),
        id,
      );
      questions.add(question);
      answers.add(answer);
    }
  }
});
test("reading links resolve to the original and a different study", () => {
  const byId = new Map(items.map((entry) => [entry.id, entry]));
  const translations = JSON.parse(
    readFileSync("data/english/guides.json", "utf8"),
  );
  for (const { id, url, study } of [...items, ...english]) {
    const text = study.guide.map(([, body]) => body).join("\n");
    const links = [];
    const plain = text.replace(
      /\[([^\]\n]+)\]\((https:\/\/[^\s)]+|#read\/[a-z0-9-]+(?:\/\d+)?)\)|`([^`\n]+)`/g,
      (_, label, href) => {
        if (href) links.push(href);
        return "";
      },
    );
    assert.doesNotMatch(plain, /\]\(|@source/, id);
    if (study === byId.get(id).study || translations[id].sections) {
      assert.ok(links.includes(url), id);
      assert.ok(
        links.some(
          (link) => link.startsWith("#read/") && link.split("/")[1] !== id,
        ),
        id,
      );
    }
    for (const href of links) {
      if (href.startsWith("https://")) {
        const u = new URL(href);
        assert.ok(!u.username && !u.password, id);
        continue;
      }
      const [, dest, time] = href.split("/");
      const linked = byId.get(dest);
      assert.ok(linked && (dest !== id || time), id + " → " + href);
      if (time)
        assert.ok(
          linked.study.video &&
            linked.study.chapters.some((c) => c.time === Number(time)),
          href,
        );
    }
  }
});
test("every original has a distinct, attributed preview and reading brief", () => {
  const sources = JSON.parse(readFileSync("data/library.json", "utf8"));
  for (const { brief, id, title } of sources) {
    assert.equal(brief.lang, "vi", id);
    assert.ok(["title", "text", "description"].includes(brief.basis), id);
    assert.ok(
      brief.tag.trim() && brief.short.trim() && brief.detail.trim(),
      id,
    );
    assert.notEqual(brief.short, title, id);
    assert.notEqual(brief.detail, brief.short, id);
  }
  for (const key of ["short", "detail"])
    assert.equal(
      new Set(sources.map((a) => a.brief[key])).size,
      sources.length,
      key,
    );
});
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

test("reading guides, source-only material and appearances have distinct, traceable entries", () => {
  const read = (name) =>
    JSON.parse(readFileSync("data/" + name + ".json", "utf8"));
  const lives = loadLives(items);
  const ids = new Set(items.map((i) => i.id));
  const seen = new Set(items.map((i) => i.person + "|" + i.url));
  assert.deepEqual(new Set(Object.keys(read("guides"))), ids);
  for (const { study, id } of items) {
    assert.ok(study.guide.length >= 2, id);
    for (const [title, body] of study.guide) {
      assert.ok(title.trim() && body.trim(), id);
      assert.doesNotMatch(body, /@[ael]\b/, id);
    }
  }
  for (const entry of read("library")) {
    const key = entry.person + "|" + entry.url;
    assert.ok(!ids.has(entry.id) && !seen.has(key), entry.url);
    assert.ok(lives[entry.person] && entry.title.trim());
    for (const url of [entry.url, entry.via])
      assert.equal(new URL(url).protocol, "https:");
    assert.ok(["writing", "slides", "video"].includes(entry.kind));
    ids.add(entry.id);
    seen.add(key);
  }
  for (const e of read("upcoming")) {
    assert.doesNotThrow(
      () => new Intl.DateTimeFormat("en", { timeZone: e.timeZone }),
    );
    assert.equal(new Date(e.date).toISOString().slice(0, 10), e.date);
    assert.ok(
      e.checked <= e.date && e.people.length && e.people.every((p) => lives[p]),
    );
    assert.equal(new URL(e.url).protocol, "https:");
  }
  for (const life of Object.values(lives)) {
    if (!life?.early) continue;
    assert.ok(
      life.early.text &&
        life.early.sources.length &&
        life.early.sources.every(
          (s) => s.label && new URL(s.url).protocol === "https:",
        ),
    );
    if (life.early.born)
      assert.equal(
        new Date(life.early.born).toISOString().slice(0, 10),
        life.early.born,
      );
  }
});

test("each profile has localized facts and all appearances link to the same source IDs as Learn", () => {
  const read = (k) => JSON.parse(readFileSync("data/" + k + ".json", "utf8"));
  const registry = new Map(
    [...items, ...read("library")].map((x) => [x.id, x]),
  );
  const appearances = read("appearances"),
    facts = read("facts"),
    people = read("people");
  assert.equal(new Set(facts.map((f) => f.person)).size, people.length);
  for (const person of people) {
    const f = facts.find((x) => x.person === person.id);
    for (const lang of Object.keys(person.bio))
      assert.ok(f?.[lang]?.trim(), person.id + " " + lang);
    assert.ok(
      Object.keys(appearances).some(
        (k) => registry.get(k)?.person === person.id,
      ),
    );
  }
  for (const [id, e] of Object.entries(appearances)) {
    assert.ok(registry.has(id) && e.title.trim(), id);
    if (e.date) assert.match(e.date, /^\d{4}(-\d\d(-\d\d)?)?$/);
    if (e.evidence) assert.equal(new URL(e.evidence).protocol, "https:");
  }
});

test("third-party films keep publisher credits and never imply attendance or authorship", () => {
  const library = JSON.parse(readFileSync("data/library.json", "utf8"));
  const events = JSON.parse(readFileSync("data/appearances.json", "utf8"));
  const seen = new Set(
    items
      .filter((a) => a.study.video)
      .map((a) => a.person + "/" + a.study.video),
  );
  for (const item of library.filter((a) => a.kind === "video")) {
    const { id, recording: r, person, url, brief } = item;
    const video = new URL(url).searchParams.get("v") || url;
    assert.ok(!seen.has(person + "/" + video), id);
    seen.add(person + "/" + video);
    if (!r) continue;
    assert.ok(r.channel.trim(), id);
    if (!r.external)
      assert.ok(Number.isInteger(r.duration) && r.duration > 0, id);
    if (r.start !== undefined)
      assert.ok(
        Number.isInteger(r.start) && r.start >= 0 && r.start < r.duration,
        id,
      );
    if (r.role) {
      assert.ok(["subject", "interview", "speaker"].includes(r.role), id);
      assert.notEqual(brief.basis, "title", id);
    }
    if (r.role === "subject") assert.equal(events[id], undefined, id);
  }
});

test("each technique opens a distinct case and a full study by the same person", () => {
  const cards = JSON.parse(readFileSync("data/techniques.json", "utf8"));
  const cases = JSON.parse(readFileSync("data/lesson-reads.json", "utf8"));
  assert.equal(
    new Set(Object.values(cases).map((c) => c.vi)).size,
    cards.length,
  );
  for (const card of cards) {
    const pair = cases[card.id];
    assert.ok(pair.vi.length > 130, card.id);
    const article = items.find((a) => a.id === pair.read);
    assert.equal(article?.person, card.person, card.id);
    assert.ok(article.study.guide.length >= 2, card.id);
  }
});

test("publisher timestamps stay distinct from editorial notes and point inside videos", () => {
  const sources = JSON.parse(readFileSync("data/library.json", "utf8"));
  const markers = JSON.parse(readFileSync("data/video-markers.json", "utf8"));
  for (const [id, segments] of Object.entries(markers)) {
    const clip = sources.find((x) => x.id === id);
    assert.ok(
      clip?.kind === "video" &&
        clip.url.startsWith("https://www.youtube.com/watch?v="),
      id,
    );
    assert.ok(segments.length, id);
    for (const [i, seg] of segments.entries()) {
      assert.ok(
        Number.isInteger(seg.time) &&
          seg.time > (segments[i - 1]?.time ?? -1) &&
          seg.time < clip.recording.duration,
        id,
      );
      assert.ok(seg.title.trim(), id);
    }
  }
});

test("editorial passages and clip links are traceable to distinct recordings", () => {
  const sources = JSON.parse(
    readFileSync("data/transcript-sources.json"),
  ).items;
  const notes = JSON.parse(readFileSync("data/transcript-notes.json"));
  const library = JSON.parse(readFileSync("data/library.json"));
  for (const [id, passages] of Object.entries(notes)) {
    const entry = library.find((a) => a.id === id);
    assert.equal(sources[id].status, "text_ready");
    assert.equal(sources[id].text.timing, "source");
    assert.equal(new URL(entry.url).searchParams.get("v"), sources[id].video);
    for (const [i, passage] of passages.entries()) {
      assert.ok(passage.application.trim() && passage.context.trim());
      assert.ok(Number.isInteger(passage.time));
      assert.ok(passage.time > (passages[i - 1]?.time ?? -1));
      assert.ok(passage.time < entry.recording.duration);
    }
  }
  for (const item of library.filter((a) => a.recording?.clip)) {
    const parent = new URL(item.via);
    assert.equal(parent.hostname, "www.youtube.com");
    assert.match(parent.searchParams.get("v"), /^[A-Za-z0-9_-]{11}$/);
    assert.notEqual(parent.searchParams.get("v"), sources[item.id].video);
  }
});
