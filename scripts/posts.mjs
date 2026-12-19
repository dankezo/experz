import { cutoff } from "../src/postDate.mjs";
import { readFileSync, existsSync } from "node:fs";
import { hash } from "./version.mjs";
import { loadActivity } from "./activity.mjs";

const get = (file) =>
  JSON.parse(readFileSync("data/" + file + ".json", "utf8"));
const people = get("people");
const editions = get("post-titles");
const feeds = ["posts-social", "posts-open", "posts-x", "posts-lkml"];
const langs = new Set(["en", "vi", "fr", "es", "zh", "ru"]);
const plainLinks = (s) =>
  (s.match(/https?:\/\/[^\s’“”<>"]+/g) ?? []).map((v) =>
    v.replace(/[.…。!?,]+$/u, ""),
  );
function safe(href) {
  const url = new URL(href);
  return url.protocol === "https:" && !url.username && !url.password;
}
export function platform(url) {
  const h = new URL(url).hostname.replace(/^www\./, "");
  return (
    {
      "lkml.iu.edu": "LKML",
      "x.com": "X",
      "twitter.com": "X",
      "bsky.app": "Bluesky",
      "threads.net": "Threads",
      "threads.com": "Threads",
      "instagram.com": "Instagram",
      "facebook.com": "Facebook",
      "github.com": "GitHub",
      "gist.github.com": "GitHub",
      "linkedin.com": "LinkedIn",
      "mastodon.social": "Mastodon",
      "youtube.com": "YouTube",
    }[h] || "Blog"
  );
}
export function validatePost(p) {
  const { date, person, url, text, title, translations = {}, links = [] } = p;
  if (p.via && !safe(p.via)) throw Error("Invalid post provenance " + url);
  if (
    !people.some((x) => x.id === person) ||
    !safe(url) ||
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    new Date(date).toISOString().slice(0, 10) !== date ||
    !p.lang ||
    !(text || title || p.preview)?.trim() ||
    [text, title, p.preview].filter(Boolean).length !== 1
  )
    throw Error("Invalid post " + url);
  for (const l of links)
    if (!l.label || !safe(l.url) || !(text || p.preview)?.includes(l.label))
      throw Error("Invalid linked post " + url);
  for (const [lang, body] of Object.entries(translations)) {
    if (!langs.has(lang) || !body?.trim() || lang === p.lang)
      throw Error("Invalid language " + url);
    if (
      (text || p.preview) &&
      [...plainLinks(text || p.preview), ...links.map((l) => l.label)].some(
        (s) => !body.includes(s),
      )
    )
      throw Error("Missing translated link " + lang + " " + url);
  }
  if (
    p.uri &&
    (!/^at:\/\/did:(plc|web):[a-z0-9.:-]+\/app\.bsky\.feed\.post\/[a-z0-9]+$/.test(
      p.uri,
    ) ||
      platform(url) !== "Bluesky" ||
      p.uri.split("/").at(-1) !== url.split("/").at(-1))
  )
    throw Error("Mismatched post " + url);
}
export function collectPosts(activity = loadActivity()) {
  const map = new Map();
  function add(p) {
    const key =
      p.person + "|" + p.url.replace("https://twitter.com/", "https://x.com/");
    const existing = map.get(key);
    if (existing) {
      if (p.reader) existing.reader = p.reader;
      return;
    }
    const edition = editions[p.reader];
    if (edition && edition.title === p.title)
      p.translations = edition.translations;
    validatePost(p);
    map.set(key, { ...p, platform: platform(p.url) });
  }
  for (const name of feeds)
    if (existsSync("data/" + name + ".json")) for (const p of get(name)) add(p);
  const appearances = get("appearances");
  for (const a of activity)
    if (a.kind === "post" && a.date && !a.study.video)
      add({
        person: a.person,
        date: a.date,
        url: a.url,
        lang: "en",
        title: a.title,
        reader: "#read/" + a.id,
      });
  for (const a of get("library"))
    if (a.kind === "writing" && a.date?.length === 10 && !(a.id in appearances))
      add({
        person: a.person,
        url: a.url,
        date: a.date,
        lang: "en",
        title: a.title,
        reader: "#original/" + a.id,
      });
  return [...map.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || b.url.localeCompare(a.url))
    .map((p) => ({ ...p, version: hash(JSON.stringify(p)).slice(0, 12) }));
}
export function postFiles(
  posts = collectPosts(),
  asOf = new Date().toISOString().slice(0, 10),
) {
  const first = cutoff(asOf);
  const files = [];
  for (const { id: person } of people) {
    const all = posts.filter((p) => p.person === person && p.date <= asOf);
    const old = new Map();
    for (const p of all)
      if (p.date < first) {
        const y = p.date.slice(0, 4);
        if (!old.has(y)) old.set(y, []);
        old.get(y).push(p);
      }
    const version = hash(JSON.stringify([first, all])).slice(0, 12);
    const archive = {};
    for (const [part, items] of old) {
      archive[part] = items.length;
      files.push({ person, part, body: { person, version, items } });
    }
    files.push({
      person,
      part: "index",
      body: {
        person,
        version,
        asOf,
        first,
        archive,
        items: all.filter((p) => p.date >= first),
      },
    });
  }
  return files;
}
