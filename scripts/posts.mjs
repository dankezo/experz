import { cutoff } from "../src/postDate.mjs";
import { readFileSync, existsSync } from "node:fs";
import { hash } from "./version.mjs";
import { loadActivity } from "./activity.mjs";

const get = (file) =>
  JSON.parse(readFileSync("data/" + file + ".json", "utf8"));
const people = get("people");
const editions = get("post-titles");
const englishBriefs = get("english/briefs");
const feeds = [
  "posts-social",
  "posts-open",
  "posts-refresh",
  "posts-x",
  "posts-lkml",
  "posts-github",
];
const langs = new Set(["en", "vi", "fr", "es", "zh", "ru"]);
const plainLinks = (s) =>
  (s.match(/https?:\/\/[^\s’“”<>"]+/g) ?? []).map((v) =>
    v.replace(/[.…。!?,]+$/u, ""),
  );
function safe(href) {
  const url = new URL(href);
  return url.protocol === "https:" && !url.username && !url.password;
}
// A related link in Learn is not necessarily something this person wrote.
// Keep the review evidence for shared publishers in research/authorship.md.
const authorSites = new Map([
  ["www.no.lol", ["lauren-tan", /^\/\d{4}-\d\d-\d\d-.+/]],
  ["karpathy.github.io", ["andrej-karpathy", /^\/\d{4}\/\d\d\/\d\d\/.+/]],
  ["karpathy.bearblog.dev", ["andrej-karpathy", /^\/[^/]+\/$/]],
  ["borischerny.com", ["boris-cherny", /\/\d{4}\/\d\d\/\d\d\/.+\.html$/]],
  ["hyperbo.la", ["ryan-lopopolo", /^\/w\/[^/]+\/$/]],
  ["www.tmaker.io", ["tibo-louis-lucas", /^\/blog\/(?!tibo-s-blog\/?$)[^/]+$/]],
  ["geohot.github.io", ["george-hotz", /^\/blog\/.+\.html$/]],
  ["antfu.me", ["anthony-fu", /^\/posts\/[^/]+$/]],
  ["jzhao.xyz", ["jacky-zhao", /^\/posts\/[^/]+$/]],
  ["jvns.ca", ["julia-evans", /^\/blog\/\d{4}\/\d\d\/\d\d\/.+/]],
]);
const signed = new Map([
  ["https://jnd.org/signifiers-not-affordances/", "don-norman"],
  [
    "https://jnd.org/where-did-the-term-user-experience-ux-come-from/",
    "don-norman",
  ],
  [
    "https://jnd.org/preface-design-of-everyday-things-revised-edition/",
    "don-norman",
  ],
  [
    "https://www.marketingjournal.org/the-executive-guide-to-marketing-effectiveness-philip-kotler/",
    "philip-kotler",
  ],
  [
    "https://www.ama.org/2024/03/12/a-lifetime-in-marketing-lessons-learned-and-the-way-ahead-by-philip-kotler/",
    "philip-kotler",
  ],
  ["https://seths.blog/2026/12/inarticulate-pushback/", "seth-godin"],
  ["https://seths.blog/2026/12/when-it-breaks/", "seth-godin"],
  ["https://seths.blog/2026/12/moving-up-the-hierarchy/", "seth-godin"],
  ["https://seths.blog/2026/12/the-krillion-pitfall/", "seth-godin"],
  ["https://seths.blog/2026/12/better-is-possible/", "seth-godin"],
  ["https://seths.blog/2026/12/almanak/", "seth-godin"],
  // Individually checked bylines, including shared journals and publishers.
  [
    "https://www.schneier.com/essays/archives/2008/04/the_difference_betwe.html",
    "bruce-schneier",
  ],
  ["https://quantum-journal.org/papers/q-2018-08-06-79/", "john-preskill"],
  [
    "https://www.schneier.com/blog/archives/2026/11/usable-security-at-luxury-hotels.html",
    "bruce-schneier",
  ],
  [
    "https://www.schneier.com/essays/archives/2000/04/the_process_of_secur.html",
    "bruce-schneier",
  ],
  [
    "https://www.schneier.com/blog/archives/2004/10/new_blog_and_ch.html",
    "bruce-schneier",
  ],
  [
    "https://quantumfrontiers.com/2026/07/18/my-friend-mark-wise/",
    "john-preskill",
  ],
  [
    "https://quantumfrontiers.com/2025/12/26/quantum-computing-in-the-second-quantum-century/",
    "john-preskill",
  ],
  [
    "https://www.nist.gov/blogs/taking-measure/future-now-spreading-word-about-post-quantum-cryptography",
    "dustin-moody",
  ],
  ["https://www.berkshirehathaway.com/letters/2007ltr.pdf", "warren-buffett"],
  [
    "https://aswathdamodaran.blogspot.com/2026/02/data-update-5-for-2026-risk-and-hurdle.html",
    "aswath-damodaran",
  ],
  [
    "https://www.aboutamazon.com/news/company-news/2016-letter-to-shareholders",
    "jeff-bezos",
  ],
  ["https://www.berkshirehathaway.com/letters/2024ltr.pdf", "warren-buffett"],
  [
    "https://aswathdamodaran.blogspot.com/2017/01/narrative-and-numbers-how-number.html",
    "aswath-damodaran",
  ],
  [
    "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/lectures/approach.html",
    "aswath-damodaran",
  ],
  [
    "https://www.aboutamazon.com/news/company-news/2020-letter-to-shareholders",
    "jeff-bezos",
  ],
  ["https://seths.blog/2008/01/permission-mark/", "seth-godin"],
  ["https://seths.blog/2024/10/the-strategy-questions/", "seth-godin"],
  ["https://seths.blog/2025/12/building-blocks-of-marketing/", "seth-godin"],
  [
    "https://www.aprildunford.com/post/a-quickstart-guide-to-positioning",
    "april-dunford",
  ],
  [
    "https://aprildunford.substack.com/p/sales-pitch-book-available-today",
    "april-dunford",
  ],
  [
    "https://aprildunford.substack.com/p/new-book-available-early-announcement",
    "april-dunford",
  ],
  [
    "https://www.ycombinator.com/blog/meet-the-people-taking-over-hacker-news",
    "paul-graham",
  ],
  ["https://www.ycombinator.com/blog/sam-altman-for-president", "paul-graham"],
  ["https://www.ycombinator.com/blog/the-airbnbs", "paul-graham"],
  ["https://www.ycombinator.com/blog/the-reddits", "paul-graham"],
  [
    "https://seths.blog/2026/12/and-all-the-things-that-come-with-it/",
    "seth-godin",
  ],
  ["https://seths.blog/2026/12/your-greatest-teacher/", "seth-godin"],
  ["https://seths.blog/2026/12/information-density-2/", "seth-godin"],
  [
    "https://aprildunford.substack.com/p/taste-postioning-and-your-point-of",
    "april-dunford",
  ],
  [
    "https://aprildunford.substack.com/p/shifting-positioning-when-ai-capabilities",
    "april-dunford",
  ],
  [
    "https://aprildunford.substack.com/p/in-the-age-of-ai-you-need-a-point",
    "april-dunford",
  ],
  [
    "https://aprildunford.substack.com/p/positioning-in-the-age-of-ai",
    "april-dunford",
  ],
  [
    "https://www.theguardian.com/global-development/quiz/2013/nov/07/development-data-population-quiz-hans-rosling",
    "hans-rosling",
  ],
  [
    "https://www.newyorker.com/magazine/2007/12/10/the-checklist",
    "atul-gawande",
  ],
  [
    "https://erictopol.substack.com/p/medical-ai-is-on-a-tear-part-two",
    "eric-topol",
  ],
  ["https://seths.blog/2022/05/the-smallest-viable-audience/", "seth-godin"],
  [
    "https://www.aprildunford.com/post/positioning-and-competition",
    "april-dunford",
  ],
  ["https://www.youtube.com/watch?v=8dbshqz1P1c", "bill-gates"],
  [
    "https://www.gatesnotes.com/home/home-page-topic/reader/holiday-books-2026",
    "bill-gates",
  ],
  ["https://www.spacex.com/updates#xai-joins-spacex", "elon-musk"],
  ["https://www.tesla.com/secret-master-plan", "elon-musk"],
  ["https://www.tesla.com/master-plan-part-deux", "elon-musk"],
  ["https://react.dev/blog/2025/10/07/react-compiler-1", "lauren-tan"],
  ["https://openai.com/index/harness-engineering/", "ryan-lopopolo"],
  ["https://about.fb.com/news/2021/10/founders-letter/", "mark-zuckerberg"],
  [
    "https://about.fb.com/news/2024/07/open-source-ai-is-the-path-forward/",
    "mark-zuckerberg",
  ],
  ["https://scale.com/blog/point-cloud-segmentation", "alexandr-wang"],
  [
    "https://scale.com/blog/open-source-dataset-for-wintry-conditions",
    "alexandr-wang",
  ],
  ["https://eslint.org/blog/2024/04/eslint-config-inspector/", "anthony-fu"],
  ...[
    "nuxt-icon-v1-0",
    "eslint-module",
    "shiki-v1",
    "nuxt-devtools-v1-0",
    "introducing-nuxt-devtools",
  ].map((slug) => ["https://nuxt.com/blog/" + slug, "anthony-fu"]),
  ...["automated-self-testing", "free-the-models", "shell2"].map((slug) => [
    "https://frontier.replit.com/" + slug + "/",
    "jacky-zhao",
  ]),
  ["https://www.instagram.com/reel/DhEeVZJPtGQ", "bill-gates"],
  ["https://www.instagram.com/p/DYPptLhkcRM", "mark-zuckerberg"],
  ["https://www.instagram.com/p/DPCWz1SEepM", "mark-zuckerberg"],
]);
const reviewedPRs = new Map([
  ["/cursor/plugins/pull/1422", "poteto"],
  ["/cursor/plugins/pull/1326", "poteto"],
  ["/cursor/plugins/pull/1308", "poteto"],
  ["/anthropics/sandbox-runtime/pull/902", "bcherny"],
]);
// Extra public handles absent from the profile's short links menu.
const xHandles = new Map([
  ["matt-deitke", "mattdeitke"],
  ["anthony-fu", "antfu7"],
  ["tim-berners-lee", "timberners_lee"],
]);
const bluesky = new Map([
  ["anthony-fu", ["antfu.me", "did:plc:2pdiyh6lip2aomv7kia3f2jo"]],
  ["jacky-zhao", ["jzhao.xyz", "did:plc:2jpflw6cyk27tp34il2tud7o"]],
  [
    "tim-berners-lee",
    ["timbl.bsky.social", "did:plc:jkmcb2wiljucyjjjzwhfuyb3"],
  ],
  ["bill-gates", ["billgates.bsky.social", "did:plc:mi6ksagk5h63opm4caifofuf"]],
  ["boris-cherny", ["bcherny.bsky.social", "did:plc:pnadan6drac5qlqsmwl7b6ef"]],
  ["julia-evans", ["b0rk.jvns.ca"]],
]);
const accounts = new Map(
  people.map(({ id, links }) => [
    id,
    new Set(links.map((l) => l.url.replace(/\/$/, "").toLowerCase())),
  ]),
);
export function matchesAuthor(p) {
  const { person, url, authorLogin, uri } = p;
  if (!accounts.has(person) || !URL.canParse(url) || !safe(url)) return false;
  const { hostname, pathname, port } = new URL(url);
  if (port) return false;
  const account = (host, name) =>
    accounts.get(person).has("https://" + host + "/" + name.toLowerCase());
  if (signed.has(url)) return signed.get(url) === person;
  if (authorSites.has(hostname)) {
    const [owner, path] = authorSites.get(hostname);
    return owner === person && path.test(pathname);
  }
  if (hostname === "x.com" || hostname === "twitter.com") {
    const handle = pathname
      .match(/^\/(\w+)\/status\/\d+\/?$/)?.[1]
      ?.toLowerCase();
    return (
      !!handle && (account("x.com", handle) || xHandles.get(person) === handle)
    );
  }
  if (hostname === "bsky.app") {
    const [name, did] = bluesky.get(person) || [];
    const match = pathname.match(/^\/profile\/([^/]+)\/post\/([a-z2-7]{13})$/);
    return (
      !!match &&
      match[1] === name &&
      (!uri ||
        (!!did && uri === "at://" + did + "/app.bsky.feed.post/" + match[2]))
    );
  }
  if (hostname === "github.com") {
    if (!/^\/[\w.-]+\/[\w.-]+\/pull\/[1-9]\d*$/.test(pathname)) return false;
    const known = reviewedPRs.get(pathname);
    const login = authorLogin ?? known;
    return (
      !!login &&
      /^[a-z\d-]+$/i.test(login) &&
      (!known || known === login.toLowerCase()) &&
      account("github.com", login)
    );
  }
  if (hostname === "gist.github.com") {
    const owner = pathname.match(/^\/([\w-]+)\/[0-9a-f]{32}$/)?.[1];
    return !!owner && account("github.com", owner);
  }
  if (hostname === "www.facebook.com")
    return (
      person === "mark-zuckerberg" && /^\/zuck\/posts\/\w+\/?$/.test(pathname)
    );
  if (hostname === "www.threads.com" || hostname === "www.threads.net")
    return (
      person === "mark-zuckerberg" &&
      /^\/@zuck\/post\/[\w-]+\/?$/.test(pathname)
    );
  if (hostname === "lkml.iu.edu")
    return (
      person === "linus-torvalds" &&
      /^\/hypermail\/linux\/kernel\/\d{4}\.[0-3]\/\d+\.html$/.test(pathname) &&
      /^Linux \d+\.\d+(?:-rc\d+)?$/.test(p.title)
    );
  return false;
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
  const { date, url, text, title, translations = {}, links = [] } = p;
  if (p.via && !safe(p.via)) throw Error("Invalid post provenance " + url);
  if (
    !matchesAuthor(p) ||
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
  const bylines = new Map();
  function add(p) {
    const edition = editions[p.reader];
    if (edition && edition.title === p.title)
      p.translations = edition.translations;
    validatePost(p);
    const type = platform(p.url);
    const source =
      type === "X" ? "X/" + new URL(p.url).pathname.split("/")[3] : p.url;
    if (type === "X" || type === "GitHub") {
      if (bylines.has(source) && bylines.get(source) !== p.person)
        throw Error("Conflicting post authors " + p.url);
      bylines.set(source, p.person);
    }
    const key = p.person + "|" + source;
    const existing = map.get(key);
    if (existing) {
      if (p.reader) existing.reader = p.reader;
      if (p.intro) existing.intro = p.intro;
      return;
    }
    map.set(key, { ...p, platform: type });
  }
  for (const name of feeds)
    if (existsSync("data/" + name + ".json")) for (const p of get(name)) add(p);
  const appearances = get("appearances");
  // Imported Learn material can be about someone without being their post.
  for (const a of activity)
    if (a.kind === "post" && a.date && !a.study.video && matchesAuthor(a))
      add({
        person: a.person,
        date: a.date,
        url: a.url,
        lang: "en",
        title: a.title,
        reader: "#read/" + a.id,
        intro: a.notes,
      });
  for (const a of get("library"))
    if (
      a.kind === "writing" &&
      a.date?.length === 10 &&
      !(a.id in appearances) &&
      matchesAuthor(a)
    )
      add({
        person: a.person,
        url: a.url,
        date: a.date,
        lang: "en",
        title: a.title,
        reader: "#original/" + a.id,
        intro: { vi: a.brief.short, en: englishBriefs[a.id][1] },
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
