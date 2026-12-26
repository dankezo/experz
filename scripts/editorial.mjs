import { readFileSync } from "node:fs";
import { hash } from "./version.mjs";

const load = (name) =>
  JSON.parse(readFileSync("data/english/" + name + ".json", "utf8"));
const lives = load("lives"),
  chapters = load("chapters"),
  guides = load("guides");
const version = (original, edition) =>
  hash(JSON.stringify([original, edition])).slice(0, 12);

// An English editorial edition has the same source and anchors as its Vietnamese
// counterpart. Keep the original note translations available to the page builder.
export function englishActivity(items) {
  return items.map((item) => {
    const { id, study } = item;
    const { heading, analysis, action, example, limit, sections, challenge } =
      guides[id];
    if (![heading, analysis, action, example, limit].every((s) => s?.trim()))
      throw Error("Incomplete English study " + id);
    const times = chapters[id] || [];
    if (
      times.length !== study.chapters.length ||
      times.some(([time], i) => time !== study.chapters[i].time)
    )
      throw Error("English timestamps do not match " + id);
    const reading = sections ?? [
      [heading, analysis],
      [action, example + "\n\n" + limit],
    ];
    if (!challenge?.[0]?.trim() || !challenge[1]?.trim())
      throw Error("Missing English practice case " + id);
    const edition = {
      ...study,
      analysis,
      example,
      limit,
      guide: [
        ...reading.map(([title, body]) => [
          title,
          body.replaceAll("](@source)", "](" + item.url + ")"),
        ]),
        ["?" + challenge[0], challenge[1]],
      ],
      chapters: times.map(([time, title, note]) => ({ time, title, note })),
    };
    return {
      ...item,
      headline: heading,
      study: edition,
      version: version(item.version, edition),
    };
  });
}

const dates = {
  "Đầu thập niên 1970": "Early 1970s",
  "Cuối thập niên 1970": "Late 1970s",
  "Đầu sự nghiệp": "Early career",
  "Trước khi tư vấn": "Before consulting",
};
const date = (value) =>
  dates[value] ||
  value
    .replace("–nay", "–present")
    .replace(/^Đến /, "Through ")
    .replace(/^Từ /, "From ")
    .replace(/^Trước /, "Before ");
const citationTerms = {
  "Hồ sơ SEC": "SEC filing",
  "Lịch sử chương trình": "Program history",
  "Kế hoạch Tesla": "Tesla plan",
  "Chứng nhận": "Certification",
  "Giới thiệu Grok": "Introducing Grok",
  "Hồ sơ lãnh đạo": "Leadership",
  "Hồ sơ đăng ký 2026": "2026 filing",
  "Phỏng vấn về máy tính đầu tiên": "First computer interview",
  "Hồ sơ diễn giả": "Speaker profile",
  "Hồ sơ Karpathy": "Karpathy profile",
  "Luận văn UBC": "UBC thesis",
  "Bài báo": "Paper",
  "Hồ sơ Stanford": "Stanford profile",
  "Đề cương CS231n": "CS231n syllabus",
  "Nhóm sáng lập": "Founding team",
  "Kho bài giảng": "Lectures",
  "Bài mở đầu": "Introduction",
  "Đề cương LLM101n": "LLM101n syllabus",
  "trên X": "on X",
  "Xác nhận của Anthropic": "Anthropic confirmation",
  "Hồ sơ cá nhân tại Stanford": "Stanford profile",
  "Quá trình học tập": "Education",
  "CV của Ryan": "Ryan’s CV",
  " và ": " and ",
  "Hồ sơ nghề nghiệp": "Professional profile",
  "Nguyên mẫu Woodrow": "Woodrow prototype",
  "Phỏng vấn Cherny": "Cherny interview",
  "Thư cổ đông": "Shareholder letter",
};
function citation({ label, url }) {
  for (const [vi, en] of Object.entries(citationTerms))
    label = label.replace(vi, en);
  return { label, url };
}
export function englishLives(originals) {
  return Object.fromEntries(
    Object.entries(originals).map(([id, life]) => {
      const en = lives[id];
      if (!life) return [id, null];
      if (
        en.phases.length !== life.phases.length ||
        en.events.length !== life.events.length
      )
        throw Error("English milestone count mismatch for " + id);
      const result = {
        person: id,
        locale: "en",
        intro: en.intro,
        early: en.early
          ? {
              born: life.early?.born,
              text: en.early,
              sources: life.early?.sources.map(citation) || [],
            }
          : undefined,
        phases: life.phases.map(({ from, period }, i) => {
          const [title, story] = en.phases[i];
          return { from, period: date(period), title, story };
        }),
        events: life.events.map((e, i) => {
          const [title, detail, impact] = en.events[i];
          return {
            ...e,
            ...citation(e),
            date: date(e.date),
            title,
            detail,
            impact,
            support: e.support?.map(citation),
          };
        }),
      };
      return [id, { ...result, version: version(life.version, result) }];
    }),
  );
}
