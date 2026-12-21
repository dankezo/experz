import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { revision, hash } from "./version.mjs";

test("same inputs produce the same compact, linked, multilingual export", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "experz-export-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const run = () =>
    execFileSync(process.execPath, ["scripts/export.mjs"], {
      env: {
        ...process.env,
        DIST: dir,
        SITE_URL: "https://example.org",
        BASE_PATH: "/experz/",
      },
    });
  const read = (f) => readFileSync(join(dir, f), "utf8");
  const json = (f) => JSON.parse(read(f));
  run();
  const manifest = json("manifest.json");
  assert.equal(manifest.languages.length, 6);
  const vietnamese = /[Ạ-ỹĐđươƯƠ]/u;
  for (const file of [
    "library.en.json",
    "activity.en.json",
    "lesson-reads.en.json",
    "studies/index.en.json",
  ])
    assert.doesNotMatch(read(file), vietnamese, file);
  for (const lang of manifest.languages.filter((lang) => lang !== "vi")) {
    for (const name of ["rss", "activity", "bulletin"]) {
      const xml = read(name + "." + lang + ".xml");
      assert.ok(xml.includes("<language>" + lang + "</language>"));
      assert.doesNotMatch(xml, vietnamese, name + "." + lang);
    }
  }
  const viStudies = json("studies/index.json").items;
  const enStudies = json("studies/index.en.json").items;
  assert.deepEqual(
    enStudies.map((e) => e.id),
    viStudies.map((e) => e.id),
  );
  for (const [i, e] of enStudies.entries()) {
    assert.equal(hash(read(e.url)), e.hash);
    assert.equal(e.source, viStudies[i].source);
    assert.deepEqual(
      e.chapters.map((c) => c.time),
      viStudies[i].chapters.map((c) => c.time),
    );
    assert.doesNotMatch(read(e.url), vietnamese, e.url);
  }
  const source = json("library.json").items,
    english = json("library.en.json").items;
  assert.deepEqual(
    english.map((e) => e.id),
    source.map((e) => e.id),
  );
  for (const [i, e] of english.entries()) {
    assert.ok(e.brief.short && e.brief.tag && e.brief.lang === "en", e.id);
    assert.equal(e.url, source[i].url);
    assert.deepEqual(
      e.markers?.map((c) => c.time),
      source[i].markers?.map((c) => c.time),
    );
  }
  for (const { id } of manifest.people) {
    const path = "people/" + id + "/";
    for (const name of ["profile.en.json", "activity.en.json", "context.en.md"])
      assert.doesNotMatch(read(path + name), vietnamese, path + name);
    const life = json(path + "profile.en.json").life;
    assert.equal(life.locale, "en");
    assert.deepEqual(
      life.events.map((e) => e.url),
      json(path + "profile.json").life.events.map((e) => e.url),
    );
  }
  assert.equal(json("changes.json").version, manifest.version);
  assert.match(
    read("llms.txt"),
    /https:\/\/example\.org\/experz\/manifest\.json/,
  );
  assert.match(read("rss.xml"), /\/experz\/vi\/#lesson\//);
  assert.equal(json("schemas/technique.schema.json").type, "object");
  assert.ok(read("llms.txt").includes("schemas/technique.schema.json"));
  for (const p of manifest.people) {
    const context = read(p.context);
    assert.equal(context, read("people/" + p.id + "/context.en.md"));
    assert.ok(Buffer.byteLength(context) < 4000);
    assert.equal(json(p.profile).id, p.id);
    for (const lang of manifest.languages)
      assert.ok(
        read("people/" + p.id + "/context." + lang + ".md").includes(p.name),
      );
  }
  for (const lang of manifest.languages) {
    const index = json("index/" + lang + "/search.json");
    assert.deepEqual(
      index.map((t) => t.id),
      manifest.techniques.map((t) => t.id),
    );
    for (const row of index) {
      const entry = manifest.techniques.find((x) => x.id === row.id);
      const path = "techniques/" + row.id;
      const card = json(path + ".json");
      assert.equal(hash(read(path + ".json")), entry.hash);
      assert.equal(card.version, row.version);
      assert.equal(card.text[row.lang].title, row.title);
      assert.equal(card.translations[row.lang].current, true);
      assert.ok(read(path + "." + lang + ".md").includes(card.source.locator));
      assert.ok(
        read(path + "." + lang + ".md").includes(
          "/experz/" + (lang === "en" ? "" : lang + "/") + "#lesson/" + row.id,
        ),
      );
    }
  }
  run();
  assert.deepEqual(json("manifest.json"), manifest);
});

test("editing the original marks previously reviewed translations as stale", () => {
  const cards = JSON.parse(readFileSync("data/techniques.json", "utf8"));
  const record = JSON.parse(readFileSync("data/revisions.json", "utf8"));
  const card = cards.find(
    (c) => record[c.id] && Object.keys(record[c.id].from).length,
  );
  const lang = Object.keys(record[card.id].from)[0];
  const before = revision(card);
  card.text[card.source.lang].summary += " change";
  const after = revision(card);
  assert.notEqual(before.original, after.original);
  assert.equal(after.translations[lang].current, false);
});
