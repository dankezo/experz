import { useEffect, useState, useRef, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  FileText,
  Presentation,
  Play,
  BookOpen,
} from "lucide-react";
import type { Lang, Person, Lesson, Link } from "./ui";
import { strings } from "./ui";
import { words, Story, type Activity } from "./News";
import { clock, videoFrom, Player } from "./Depth";
import { SourceReader } from "./SourceReader";
import upcoming from "../data/upcoming.json";
import library from "../data/library.json";
import { Thumbnail } from "./Sprite";
export const archive = library;
const labels = {
  vi: [
    "Tất cả",
    "Sắp tới",
    "Tài liệu gốc",
    "Có ghi chú",
    "Chưa có ghi chú",
    "Slide",
    "Chương trình",
    "Xem thêm",
    "Các bài học từ nguồn này",
  ],
  en: [
    "All",
    "Upcoming",
    "Original material",
    "With notes",
    "No notes yet",
    "Slides",
    "Schedule",
    "Load more",
    "Lessons from this source",
  ],
  zh: [
    "全部",
    "近期活动",
    "原始资料",
    "有笔记",
    "暂无笔记",
    "幻灯片",
    "日程",
    "更多",
    "相关课程",
  ],
  es: [
    "Todo",
    "Próximos eventos",
    "Fuente original",
    "Con notas",
    "Sin notas",
    "Diapositivas",
    "Programa",
    "Ver más",
    "Lecciones de esta fuente",
  ],
  fr: [
    "Tout",
    "À venir",
    "Document original",
    "Avec notes",
    "Sans notes",
    "Diapositives",
    "Programme",
    "Voir plus",
    "Leçons associées",
  ],
  ru: [
    "Все",
    "Ближайшие события",
    "Первоисточник",
    "С заметками",
    "Пока без заметок",
    "Слайды",
    "Программа",
    "Ещё",
    "Уроки по этой теме",
  ],
};
export function ProfileLinks({ list, lang }: { list: Link[]; lang: Lang }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        ref.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, []);
  return (
    <details
      ref={ref}
      className="profileLinks"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>
        {strings(lang).links}
        <ChevronDown size={16} />
      </summary>
      <div>
        {[...new Map(list.map((l) => [l.url, l])).values()].map((l) => (
          <a href={l.url} key={l.url} target="_blank" rel="noreferrer">
            {l.label}
            <ArrowUpRight size={15} />
          </a>
        ))}
      </div>
    </details>
  );
}
export function Calendar({ p, lang }: { p: Person; lang: Lang }) {
  const [at, now] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => now(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      {upcoming
        .filter(
          (e) =>
            e.people.includes(p.id) &&
            e.date >=
              new Intl.DateTimeFormat("sv-SE", { timeZone: e.timeZone }).format(
                at,
              ),
        )
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((e) => (
          <a
            key={e.url}
            className="upcoming"
            href={e.url}
            rel="noreferrer"
            target="_blank"
          >
            <CalendarDays size={22} />
            <div>
              <small>
                {labels[lang][1]} ·{" "}
                {new Date(e.date + "T12:00:00Z").toLocaleDateString(lang, {
                  dateStyle: "long",
                  timeZone: "UTC",
                })}
              </small>
              <strong>{e.title}</strong>
              <span>{e.location}</span>
            </div>
            <b>
              {labels[lang][6]}
              <ArrowUpRight size={15} />
            </b>
          </a>
        ))}
    </>
  );
}
export function ArchiveReader({
  entry,
  p,
  lang,
}: {
  entry: (typeof library)[number];
  p: Person;
  lang: Lang;
}) {
  const video = videoFrom(entry.url);
  return (
    <article className="studyPage">
      <div className="studyTop">
        <a href={"#person/" + p.id + "/1"}>
          <ArrowLeft size={17} />
          {p.name}
        </a>
      </div>
      <div className="studyGrid">
        <section>
          <div className="studyLabel">
            {labels[lang][2]} {entry.date && " · " + entry.date}
          </div>
          <h1 lang="en">{entry.title}</h1>
          {video ? (
            <>
              <Player id={video.id} time={0} title={entry.title} lang={lang} />
              <div className="citeRow">
                <a href={entry.url} target="_blank" rel="noreferrer">
                  YouTube <ArrowUpRight size={15} />
                </a>
              </div>
            </>
          ) : entry.url.startsWith("https://vimeo.com/") ? (
            <>
              <iframe
                className="video"
                title={entry.title}
                src={
                  "https://player.vimeo.com/video/" +
                  entry.url.split("/").pop() +
                  "?dnt=1"
                }
                allowFullScreen
              />
              <div className="citeRow">
                <a href={entry.url} target="_blank" rel="noreferrer">
                  Vimeo <ArrowUpRight size={15} />
                </a>
              </div>
            </>
          ) : (
            <SourceReader
              key={entry.url}
              title={entry.title}
              lang={lang}
              hasNotes={false}
              url={entry.url}
            />
          )}
          <div className="citeRow">
            <a href={entry.via} target="_blank" rel="noreferrer">
              {p.name} · {new URL(entry.via).hostname}
              <ArrowUpRight size={14} />
            </a>
            <small>{labels[lang][4]}</small>
          </div>
        </section>
      </div>
    </article>
  );
}
const key = (url: string) =>
  videoFrom(url)?.id || url.split("#")[0].replace(/\/$/, "");
export function Library({
  p,
  lang,
  cards,
  feed,
  base,
  query,
  search,
  match,
  rows,
  tab,
  empty,
}: {
  p: Person;
  lang: Lang;
  cards: Lesson[];
  feed: Activity[];
  base: string;
  query: string;
  search: ReactNode;
  match: (q: string, fields: string[]) => boolean;
  rows: (c: Lesson[]) => ReactNode;
  tab: string;
  empty: ReactNode;
}) {
  const [filter, set] = useState(
    (
      { 2: "post", 3: "talk", 4: "video", 7: "source" } as Record<
        string,
        string
      >
    )[tab] || "all",
  );
  const [limit, show] = useState(12);
  useEffect(() => show(12), [query, filter]);
  const w = words(lang),
    t = strings(lang),
    l = labels[lang];
  const collection = library.filter((a) => a.person === p.id);
  const types: Record<string, string> = {
    all: l[0],
    video: w.video,
    post: w.post,
    talk: w.talk,
    slides: l[5],
    tech: t.techniques,
    notes: l[3],
    source: l[2],
  };
  const attached = new Set<string>();
  const results: {
    id: string;
    date: string;
    types: string[];
    entry: ReactNode;
  }[] = [];
  function related(source: string) {
    const hits = cards.filter((c) => key(source) === key(c.source.url));
    hits.forEach((c) => attached.add(c.id));
    return hits;
  }
  const lessonTerms = (c: Lesson) => [
    c.title,
    c.summary,
    c.topic,
    ...c.steps,
    ...c.tools.map((d) => d.label),
  ];
  for (const item of feed) {
    const bound = related(
      item.study.video
        ? "https://www.youtube.com/watch?v=" + item.study.video
        : item.url,
    );
    const hits = query.trim()
      ? item.study.chapters.filter((c) => match(query, [c.title, c.note]))
      : [];
    if (
      !hits.length &&
      !match(query, [
        item.headline,
        item.title,
        item.note,
        item.study.analysis,
        item.study.example,
        item.study.limit,
        ...(item.study.guide || []).flat(),
        ...bound.flatMap(lessonTerms),
      ])
    )
      continue;
    results.push({
      id: item.id,
      date: item.date || "",
      types: [
        item.kind,
        "notes",
        ...(item.study.video ? ["video"] : []),
        ...(bound.length ? ["tech"] : []),
      ],
      entry: (
        <>
          <Story item={item} base={base} expert={p} lang={lang} />
          {!!bound.length && (
            <div className="bound">
              {bound.map((c) => (
                <a href={"#lesson/" + c.id} key={c.id}>
                  <BookOpen size={15} />
                  {c.title}
                  <ChevronRight size={14} />
                </a>
              ))}
            </div>
          )}
          {!!hits.length && (
            <div className="bound">
              {hits.map((c) => (
                <a key={c.time} href={"#read/" + item.id + "/" + c.time}>
                  <b>{clock(c.time)}</b>
                  {c.title}
                </a>
              ))}
            </div>
          )}
        </>
      ),
    });
  }
  for (const c of cards) {
    if (attached.has(c.id) || !match(query, lessonTerms(c))) continue;
    results.push({
      id: c.id,
      date: c.source.date || "",
      types: ["tech", "notes", videoFrom(c.source.url) ? "video" : "post"],
      entry: rows([c]),
    });
  }
  for (const a of collection) {
    if (!match(query, [a.title, a.url])) continue;
    const vid = videoFrom(a.url),
      kind = a.kind === "writing" ? "post" : a.kind,
      Icon =
        kind === "slides" ? Presentation : kind === "video" ? Play : FileText;
    const inline =
      vid ||
      a.kind === "video" ||
      ["karpathy.github.io", "hyperbo.la", "borischerny.com"].includes(
        new URL(a.url).hostname,
      );
    results.push({
      id: a.id,
      date: a.date || "",
      types: ["source", kind, ...(a.kind === "video" ? ["talk"] : [])],
      entry: (
        <a
          className="archiveRow"
          href={inline ? "#original/" + a.id : a.url}
          {...(inline ? {} : { target: "_blank", rel: "noreferrer" })}
        >
          {vid ? (
            <Thumbnail
              video={vid.id}
              width={120}
              height={68}
              alt=""
              loading="lazy"
            />
          ) : (
            <div>
              <Icon size={22} />
            </div>
          )}
          <span>
            <small>
              {types[kind]} · {a.date || new URL(a.url).hostname}
            </small>
            <strong lang="en">{a.title}</strong>
          </span>
          {inline ? <ChevronRight size={17} /> : <ArrowUpRight size={17} />}
        </a>
      ),
    });
  }
  const selected = results
    .filter((r) => filter === "all" || r.types.includes(filter))
    .sort(
      (a, b) =>
        Number(a.types.includes("source")) -
          Number(b.types.includes("source")) || b.date.localeCompare(a.date),
    );
  return (
    <div className="library">
      <div className="libraryTools">
        {search}
        <select
          aria-label={t.lessons}
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          {Object.entries(types).map(([id, label]) => {
            const size = results.filter(
              (r) => id === "all" || r.types.includes(id),
            ).length;
            return size || filter === id || id === "all" ? (
              <option key={id} value={id}>
                {label} ({size})
              </option>
            ) : null;
          })}
        </select>
      </div>
      {!selected.length &&
        (query ? (
          empty
        ) : (
          <div className="empty">
            <h3>{t.noResults}</h3>
            <button onClick={() => set("all")}>{l[0]}</button>
          </div>
        ))}
      {selected.slice(0, limit).map((r, i) => (
        <div className="libraryEntry" key={r.id}>
          {r.types.includes("source") &&
            !selected[i - 1]?.types.includes("source") && (
              <h2 className="sourceDivider">
                {l[2]} <small>{l[4]}</small>
              </h2>
            )}
          {r.entry}
        </div>
      ))}
      {selected.length > limit && (
        <button className="loadMore" onClick={() => show(limit + 20)}>
          {l[7]} · {selected.length - limit}
          <ChevronDown size={16} />
        </button>
      )}
    </div>
  );
}
