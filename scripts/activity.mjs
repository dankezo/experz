import { readFileSync, readdirSync, existsSync } from "node:fs";
import { hash } from "./version.mjs";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const secure = (url) => new URL(url).protocol === "https:";
export function loadLives(items) {
  const owners = new Map(
    [...items, ...read("data/techniques.json")].map((i) => [i.id, i.person]),
  );
  return Object.fromEntries(
    read("data/people.json").map(({ id }) => {
      const path = "data/lives/" + id + ".json";
      if (!existsSync(path)) return [id, null];
      const life = read(path);
      if (
        life.person !== id ||
        !life.intro.length ||
        !life.phases?.length ||
        life.phases.some(
          (p, i) =>
            !p.title ||
            !p.period ||
            !p.story ||
            !Number.isInteger(p.from) ||
            (i === 0 ? p.from !== 0 : p.from <= life.phases[i - 1].from) ||
            p.from >= life.events.length,
        ) ||
        new Set(life.events.map((e) => e.title)).size !== life.events.length ||
        life.events.some(
          (e) =>
            !e.title ||
            !e.date ||
            !e.detail ||
            !e.impact ||
            (e.support &&
              (!Array.isArray(e.support) ||
                e.support.some((r) => !r.label || !secure(r.url)))) ||
            !e.label ||
            !secure(e.url) ||
            !["career", "study", "tech"].includes(e.track) ||
            (e.related && owners.get(e.related) !== id),
        )
      )
        throw Error("Invalid biography " + id);
      return [
        id,
        {
          ...life,
          locale: "vi",
          version: hash(JSON.stringify(life)).slice(0, 12),
        },
      ];
    }),
  );
}
const second = (t) => t.split(":").reduce((s, n) => s * 60 + Number(n), 0);
function studyFor(entry, study, transcriptData, duration, recording) {
  const url = new URL(entry.url);
  const video =
    recording?.video ??
    (url.hostname === "www.youtube.com" ? url.searchParams.get("v") : null);
  if (!study || !study.analysis || !study.limit || !study.example)
    throw Error("Missing case study " + entry.id);
  const start =
    recording?.start ??
    Number((url.searchParams.get("t") || "0").replace(/s$/, ""));
  if (
    video &&
    (!/^[\w-]{11}$/.test(video) ||
      !Number.isInteger(duration) ||
      duration <= 0 ||
      !Number.isInteger(start) ||
      start < 0 ||
      start >= duration)
  )
    throw Error("Invalid video timestamp " + entry.id);
  let previous = -1;
  const chapters = (transcriptData?.chapters || []).map(([at, title, note]) => {
    const time = second(at);
    if (
      !video ||
      !secure(transcriptData.transcript || transcriptData.recap) ||
      !title ||
      !note ||
      !/^(?:\d+:)?[0-5]?\d:[0-5]\d$/.test(at) ||
      time <= previous ||
      time >= duration
    )
      throw Error("Invalid chapter " + entry.id + " " + at);
    previous = time;
    return { time, title, note };
  });
  return {
    ...study,
    locale: "vi",
    video,
    start,
    duration,
    recording,
    transcript: transcriptData?.transcript,
    recap: transcriptData?.recap,
    chapters,
  };
}
function snapshot(entry, stat) {
  if (!stat) return null;
  const url = new URL(entry.url);
  const video =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1)
      : url.searchParams.get("v");
  const isHN =
    stat.site === "HN" &&
    stat.source === entry.url &&
    /^https:\/\/news\.ycombinator\.com\/item\?id=\d+$/.test(stat.reference) &&
    Number.isSafeInteger(stat.points) &&
    stat.points > 0 &&
    stat.views === undefined;
  const isVideo =
    stat.site === "YouTube" &&
    /^(?:(?:www\.|m\.)?youtube\.com|youtu\.be)$/.test(url.hostname) &&
    /^[\w-]{11}$/.test(video || "") &&
    stat.reference === "https://www.youtube.com/watch?v=" + video &&
    Number.isSafeInteger(stat.views) &&
    stat.views > 0 &&
    stat.points === undefined;
  if (
    !(isHN || isVideo) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(stat.measured) ||
    isNaN(Date.parse(stat.measured))
  )
    throw Error("Unmatched or invalid snapshot for " + entry.id);
  return stat;
}
export function loadActivity() {
  const folder = "data/activity/";
  const guides = read("data/guides.json");
  const related = new Map();
  for (const [a, b] of read("data/related.json")) {
    if (a === b || !guides[a] || !guides[b] || related.get(a)?.includes(b))
      throw Error("Invalid study pair " + a + " / " + b);
    related.set(a, [...(related.get(a) || []), b]);
    related.set(b, [...(related.get(b) || []), a]);
  }
  const headlines = read("data/headlines.json");
  const metrics = read("data/metrics.json");
  const studies = read("data/studies.json"),
    durations = read("data/durations.json");
  const transcripts = {
    ...read("data/chapters.json"),
    ...read("data/talk-chapters.json"),
    ...read("data/extra-chapters.json"),
    ...read("data/lectures.json"),
  };
  const recordings = read("data/recordings.json");
  const people = new Set(read("data/people.json").map((p) => p.id));
  const owners = new Map(
    read("data/techniques.json").map((t) => [t.id, t.person]),
  );
  const ids = new Set(),
    urls = new Set();
  return readdirSync(folder)
    .sort()
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => read(folder + f))
    .map((entry) => {
      const { id, person, kind, title, locator, date, notes, url, lesson } =
        entry;
      const u = new URL(url),
        key = person + ":" + url;
      if (
        !people.has(person) ||
        entry.resources?.some((r) => !r.label || !secure(r.url)) ||
        (lesson !== null && owners.get(lesson) !== person) ||
        !["post", "talk", "video"].includes(kind) ||
        !title ||
        !locator ||
        !/^[a-z0-9][a-z0-9-]*$/.test(id) ||
        ids.has(id) ||
        urls.has(key) ||
        u.protocol !== "https:" ||
        u.username ||
        u.password ||
        (date !== null &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)))) ||
        !["vi", "en", "zh", "ru", "es", "fr"].every((l) => notes?.[l]?.trim())
      )
        throw Error("Invalid or duplicate activity " + id + " " + url);
      ids.add(id);
      urls.add(key);
      const headline = headlines[id] || title;
      const study = studyFor(
        entry,
        studies[id],
        transcripts[id],
        durations[id],
        recordings[id],
      );
      const guide = guides[id];
      if (
        !guide?.length ||
        guide.some(
          (row) =>
            row.length !== 2 ||
            row.some((v) => typeof v !== "string" || !v.trim()),
        )
      )
        throw Error("Missing reading guide " + id);
      study.related = related.get(id);
      study.guide = guide.map(([heading, text]) => [
        heading,
        text
          .replaceAll("](@source)", "](" + entry.url + ")")
          .replace(
            /@([ael])\b/g,
            (_, key) =>
              ({ a: study.analysis, e: study.example, l: study.limit })[key],
          ),
      ]);
      return {
        ...entry,
        headline,
        study,
        version: hash(JSON.stringify([entry, headline, study])).slice(0, 12),
        metrics: snapshot(entry, metrics[id]),
      };
    })
    .sort(
      (a, b) =>
        (b.date || "").localeCompare(a.date || "") || a.id.localeCompare(b.id),
    );
}
