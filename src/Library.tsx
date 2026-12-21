import { Speech, hasTranscript, speechLabels } from "./Speech";
import { useListField, useResultLimit, profileReturn } from "./visit";
import { useEffect, useRef, type ReactNode } from "react";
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
import { strings, clock } from "./ui";
import { words, Story, type Activity } from "./News";
import { videoFrom, Player } from "./Depth";
import { SourceReader } from "./SourceReader";
import notes from "../data/transcript-notes.json";
import markers from "../data/video-markers.json";
import recordings from "../data/recordings.json";
import appearances from "../data/appearances.json";
import { Calendar } from "./EventCalendar";
import library from "../data/library.json";
import { Thumbnail } from "./Sprite";
export const archive = library;
const videoMarkers = (id: string) => markers[id as keyof typeof markers] ?? [];
const chapterLabel = {
  vi: "Mốc từ kênh đăng",
  en: "Publisher chapters",
  ru: "Главы от канала",
  zh: "发布频道的章节",
  fr: "Chapitres de la chaîne",
  es: "Capítulos del canal",
};
const jumpLabel = {
  vi: "Có mốc video",
  en: "With timestamps",
  ru: "С таймкодами",
  zh: "有时间标记",
  fr: "Avec repères",
  es: "Con marcas de tiempo",
};
const videoLabels = {
  vi: [
    "Phỏng vấn",
    "Phim về nhân vật",
    "Xem từ đầu",
    "Kênh đăng",
    "Xem tiếp",
    "Mở trên YouTube",
  ],
  en: [
    "Interview",
    "Profile film",
    "From start",
    "Published by",
    "Watch next",
    "Open on YouTube",
  ],
  zh: [
    "访谈",
    "人物专题",
    "从头观看",
    "发布频道",
    "接着看",
    "在 YouTube 上观看",
  ],
  fr: [
    "Entretien",
    "Portrait",
    "Depuis le début",
    "Chaîne",
    "À suivre",
    "Voir sur YouTube",
  ],
  es: [
    "Entrevista",
    "Perfil",
    "Desde el inicio",
    "Canal",
    "A continuación",
    "Abrir en YouTube",
  ],
  ru: [
    "Интервью",
    "Фильм о герое",
    "С начала",
    "Канал",
    "Смотреть дальше",
    "Открыть на YouTube",
  ],
};
function videoType(a: Original, lang: Lang) {
  const role = a.recording?.role;
  return role === "subject"
    ? videoLabels[lang][1]
    : role === "interview"
      ? videoLabels[lang][0]
      : words(lang).video;
}
function VideoListRow({
  href,
  video,
  title,
  channel,
  detail,
  date,
  duration,
  category,
  curated = false,
  count,
}: {
  href: string;
  video?: string;
  title: string;
  channel?: string;
  detail: string;
  date?: string;
  duration?: number;
  category: string;
  curated?: boolean;
  count?: number;
}) {
  return (
    <article className={curated ? "filmRow story" : "filmRow"}>
      <a href={href} className="filmLink">
        <div className="filmThumb">
          <Thumbnail
            video={video}
            width={288}
            height={162}
            alt=""
            loading="lazy"
          />
          {duration ? <time>{clock(duration)}</time> : <Play size={14} />}
        </div>
        <div className="filmInfo">
          <div className="filmCredit">
            <b>{category}</b>
            {date && <time>{date}</time>}
            {!!count && (
              <span className="chapterCount">
                <Play size={11} />
                {count}
              </span>
            )}
          </div>
          <h3>{title}</h3>
          {channel && <div className="publisher">{channel}</div>}
          <p>{detail}</p>
        </div>
      </a>
    </article>
  );
}
const briefs = {
  vi: ["Tóm tắt", "Theo mô tả nguồn", "Gợi ý từ tiêu đề"],
  en: ["Summary", "From the description", "Topic from the title"],
  fr: ["Résumé", "D’après la description", "Sujet selon le titre"],
  es: ["Resumen", "Según la descripción", "Tema según el título"],
  ru: ["Кратко", "По описанию", "Тема по заголовку"],
  zh: ["摘要", "根据原文简介", "根据标题推测的主题"],
};
export const archiveTerms = (a: (typeof library)[number]) => [
  a.title,
  a.recording?.channel || "",
  a.brief.tag,
  a.brief.short,
  a.brief.detail,
  ...videoMarkers(a.id).map((m) => m.title),
];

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
export function ArchiveReader({
  entry,
  p,
  lang,
  offset,
}: {
  entry: (typeof library)[number];
  offset?: string;
  p: Person;
  lang: Lang;
}) {
  const video = videoFrom(entry.url);
  const info = entry.recording,
    labelsVideo = videoLabels[lang];
  const chapters = videoMarkers(entry.id);
  const passages = notes[entry.id as keyof typeof notes] ?? [];
  const seek =
    offset &&
    [
      0,
      info?.start,
      ...chapters.map((c) => c.time),
      ...passages.map((p) => p.time),
    ].includes(Number(offset))
      ? Number(offset)
      : undefined;
  const route = "#original/" + entry.id + "/";
  const link = new URL(entry.url);
  if (seek !== undefined && video) link.searchParams.set("t", seek + "s");
  const next = library
    .filter((a) => a.person === p.id && a.kind === "video" && a.id !== entry.id)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 4);
  return (
    <article
      className={"studyPage archiveDetail" + (video ? " videoDetail" : "")}
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.shiftKey ||
          event.ctrlKey ||
          event.altKey
        )
          return;
        const hash = (event.target as Element).closest("a")?.hash;
        if (!hash?.startsWith(route)) return;
        // Seeking changes the shareable timestamp, not the parent list in history.
        event.preventDefault();
        const oldURL = location.href;
        history.replaceState(history.state, "", hash);
        window.dispatchEvent(
          new HashChangeEvent("hashchange", { oldURL, newURL: location.href }),
        );
      }}
    >
      <div className="studyTop">
        <a {...profileReturn(p.id, entry.kind === "video" ? "4" : "7")}>
          <ArrowLeft size={17} />
          {p.name}
        </a>
      </div>
      <div className="studyGrid">
        <section>
          <div className="studyLabel">
            {entry.kind === "video" ? videoType(entry, lang) : labels[lang][2]}{" "}
            {entry.date && " · " + entry.date}
          </div>
          <h1>{entry.title}</h1>
          {info && (
            <div className="videoCredit">
              {labelsVideo[3]} · <b>{info.channel}</b>
              {info.duration ? " · " + clock(info.duration) : ""}
            </div>
          )}
          <Speech id={entry.id} lang={lang} />
          <div className="briefBox">
            <div className="briefMeta">
              <span className="briefTag" lang="vi">
                {entry.brief.tag}
              </span>
              {
                briefs[lang][
                  entry.brief.basis === "text"
                    ? 0
                    : entry.brief.basis === "description"
                      ? 1
                      : 2
                ]
              }{" "}
              · VI
            </div>
            <p lang="vi">{entry.brief.short}</p>
            <p lang="vi">{entry.brief.detail}</p>
          </div>
          {video ? (
            <>
              {!info?.external && (
                <Player
                  id={video.id}
                  time={seek ?? 0}
                  auto={seek !== undefined}
                  title={entry.title}
                  lang={lang}
                />
              )}
              <div className="playBar">
                {info?.clip && (
                  <a href={entry.via} target="_blank" rel="noreferrer">
                    {speechLabels(lang)[2]} <ArrowUpRight size={15} />
                  </a>
                )}
                {(!!info?.start || !!chapters.length) && (
                  <>
                    <a href={route + 0}>
                      <Play size={14} />
                      {labelsVideo[2]}
                    </a>
                    {!!info?.start && (
                      <a href={route + info.start}>
                        <Play size={14} />
                        {clock(info.start)}
                      </a>
                    )}
                  </>
                )}
                <a href={link.href} target="_blank" rel="noreferrer">
                  {labelsVideo[5]} <ArrowUpRight size={15} />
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
          {passages.map((passage) => (
            <section className="speechNote" lang="vi" key={passage.time}>
              <a href={route + passage.time}>
                <Play size={14} />
                {clock(passage.time)} · Ghi chú Experz · VI
              </a>
              <h2>{passage.title}</h2>
              <p>{passage.context}</p>
              <p>{passage.application}</p>
            </section>
          ))}
          {!info?.clip && entry.via !== entry.url && (
            <div className="citeRow">
              <a href={entry.via} target="_blank" rel="noreferrer">
                {new URL(entry.via).hostname}
                <ArrowUpRight size={14} />
              </a>
            </div>
          )}
        </section>
        {video && (next.length > 0 || chapters.length > 0) && (
          <aside className="nextFilms">
            {chapters.length > 0 && (
              <div
                role="navigation"
                className="channelChapters"
                aria-label={chapterLabel[lang]}
              >
                <h2>{chapterLabel[lang]} · VI</h2>
                {chapters.map((ch) => (
                  <a
                    key={ch.time}
                    href={route + ch.time}
                    aria-current={ch.time === seek ? "true" : undefined}
                  >
                    <time>{clock(ch.time)}</time>
                    <span lang="vi">{ch.title}</span>
                  </a>
                ))}
              </div>
            )}
            {!!next.length && <h2>{labelsVideo[4]}</h2>}
            {next.map((a) => (
              <a key={a.id} href={"#original/" + a.id}>
                <Thumbnail
                  video={videoFrom(a.url)?.id}
                  width={128}
                  height={72}
                  alt=""
                  loading="lazy"
                />
                <span>
                  {a.title}
                  <small>{a.recording?.channel}</small>
                </span>
              </a>
            ))}
          </aside>
        )}
      </div>
    </article>
  );
}
const key = (url: string) =>
  videoFrom(url)?.id || url.split("#")[0].replace(/\/$/, "");
export function libraryCount(
  person: string,
  items: Activity[],
  cards: Lesson[],
) {
  const feed = items.filter((a) => a.person === person);
  const grouped = new Set(feed.map((a) => a.study.video || key(a.url)));
  return (
    feed.length +
    library.filter((a) => a.person === person).length +
    cards.filter((c) => c.person === person && !grouped.has(key(c.source.url)))
      .length
  );
}
type Original = (typeof library)[number];
function formatOf(a: Original) {
  return a.kind === "writing"
    ? Object.hasOwn(appearances, a.id)
      ? "talk"
      : "post"
    : a.kind;
}
function ArchiveRow({
  a,
  lang,
  author,
}: {
  a: Original;
  lang: Lang;
  author?: string;
}) {
  const vid = videoFrom(a.url),
    kind = formatOf(a),
    w = words(lang);
  const kindLabel =
    kind === "slides"
      ? labels[lang][5]
      : kind === "talk"
        ? w.talk
        : kind === "post"
          ? w.post
          : videoType(a, lang);
  const Icon =
    kind === "slides" ? Presentation : kind === "video" ? Play : FileText;
  return (
    <a className="archiveRow" href={"#original/" + a.id}>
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
        <small className="briefMeta">
          <span className="briefTag" lang="vi">
            {a.brief.tag}
          </span>
          {author && author + " · "}
          {kindLabel} · {a.recording?.channel && a.recording.channel + " · "}
          {a.date || new URL(a.url).hostname}
          {a.brief.basis === "title" && " · " + briefs[lang][2]}
          {lang !== "vi" ? " · VI" : ""}
        </small>
        <strong lang="en">{a.title}</strong>
        <span className="briefLine" lang="vi">
          {a.brief.short}
        </span>
      </span>
      <ChevronRight size={17} />
    </a>
  );
}
export function ArchiveMatches({
  results,
  lang,
  experts,
}: {
  results: Original[];
  lang: Lang;
  experts: Person[];
}) {
  const [limit, show] = useListField("archiveCount", 6);
  const l = labels[lang];
  return (
    <section className="library">
      <h2 className="sourceDivider">
        {l[2]} · {results.length}
      </h2>
      {results.slice(0, limit).map((a) => (
        <ArchiveRow
          key={a.id}
          a={a}
          lang={lang}
          author={experts.find((p) => p.id === a.person)?.name}
        />
      ))}
      {results.length > limit && (
        <button className="loadMore" onClick={() => show(limit + 12)}>
          {l[7]} · {results.length - limit}
          <ChevronDown size={16} />
        </button>
      )}
    </section>
  );
}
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
  const [filter, set] = useListField(
    "type",
    (
      { 2: "post", 3: "talk", 4: "video", 7: "source" } as Record<
        string,
        string
      >
    )[tab] || "all",
  );
  const [limit, show] = useResultLimit(12, JSON.stringify([query, filter]));
  const w = words(lang),
    t = strings(lang),
    l = labels[lang];
  const collection = library.filter((a) => a.person === p.id);
  const types: Record<string, string> = {
    all: l[0],
    video: w.video,
    timed: jumpLabel[lang],
    transcript: speechLabels(lang)[0],
    clip: speechLabels(lang)[1],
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
    film?: ReactNode;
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
    const channel = recordings[item.id as keyof typeof recordings]?.channel;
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
        channel || "",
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
      film:
        item.study.video && !hits.length ? (
          <VideoListRow
            curated
            count={item.study.chapters.length}
            href={"#read/" + item.id}
            video={item.study.video}
            title={lang === "vi" ? item.headline : item.title}
            category={l[3]}
            channel={channel}
            date={item.date || ""}
            duration={item.study.duration}
            detail={item.note}
          />
        ) : undefined,
      date: item.date || "",
      types: [
        item.kind,
        "notes",
        ...(item.study.transcript || hasTranscript(item.id)
          ? ["transcript"]
          : []),
        ...(item.study.video ? ["video"] : []),
        ...(item.study.chapters.length ? ["timed"] : []),
        ...(bound.length ? ["tech"] : []),
      ],
      entry: (
        <>
          <Story profile item={item} base={base} expert={p} lang={lang} />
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
    const passages = notes[a.id as keyof typeof notes] ?? [];
    if (
      !match(query, [
        ...archiveTerms(a),
        a.url,
        ...passages.flatMap((p) => [p.title, p.context, p.application]),
      ])
    )
      continue;
    const kind = formatOf(a);
    const chapters = videoMarkers(a.id);
    const hits = query.trim()
      ? chapters.filter((ch) => match(query, [ch.title]))
      : [];
    results.push({
      id: a.id,
      date: a.date || "",
      types: [
        "source",
        ...(passages.length ? ["notes"] : []),
        ...(hasTranscript(a.id) ? ["transcript"] : []),
        ...(a.recording?.clip ? ["clip"] : [kind]),
        ...(chapters.length ? ["timed"] : []),
        ...(a.kind === "video" &&
        !a.recording?.clip &&
        a.recording?.role !== "subject"
          ? ["talk"]
          : []),
      ],
      film:
        a.kind === "video" ? (
          <VideoListRow
            href={"#original/" + a.id + (hits.length ? "/" + hits[0].time : "")}
            count={chapters.length}
            video={videoFrom(a.url)?.id}
            title={a.title}
            channel={a.recording?.channel}
            category={videoType(a, lang)}
            date={a.date || ""}
            duration={a.recording?.duration}
            detail={
              hits.length
                ? clock(hits[0].time) + " · " + hits[0].title
                : a.brief.short
            }
          />
        ) : undefined,
      entry: (
        <>
          <ArchiveRow a={a} lang={lang} />
          {hits.length > 0 && (
            <div className="bound">
              {hits.map((ch) => (
                <a key={ch.time} href={"#original/" + a.id + "/" + ch.time}>
                  <Play size={14} />
                  {clock(ch.time)} · {ch.title}
                </a>
              ))}
            </div>
          )}
        </>
      ),
    });
  }
  // Keep announcements and forecasts accessible in their original collections.
  const contextOnly = new Set([
    ...collection.filter((a) => a.recording?.clip).map((a) => a.id),
    "tan-mts-demo",
    "zuck-letter",
    "musk-economist-forecast",
    "tan-engineering-bot",
  ]);
  const films = results.filter((r) => r.types.includes("video")).length;
  const filmView = ["video", "timed", "clip", "transcript"].includes(filter);
  const selected = results
    .filter((r) => filter !== "all" || query.trim() || !contextOnly.has(r.id))
    .filter((r) => filter === "all" || r.types.includes(filter))
    .sort(
      (a, b) =>
        (filmView
          ? 0
          : Number(a.types.includes("source")) -
            Number(b.types.includes("source"))) || b.date.localeCompare(a.date),
    );
  return (
    <div className="library">
      <div className="libraryTools">
        {search}
        {films > 0 && filter !== "video" && (
          <button
            type="button"
            className="quickFilms"
            aria-label={w.video + " · " + films}
            onClick={() => set("video")}
          >
            <Play size={14} />
            <b>{w.video}</b> <span>{films}</span>
          </button>
        )}
        <select
          aria-label={t.lessons}
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          {Object.entries(types).map(([id, label]) => {
            const size = results.filter((r) =>
              id === "all"
                ? query.trim() || !contextOnly.has(r.id)
                : r.types.includes(id),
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
          {!filmView &&
            r.types.includes("source") &&
            !selected[i - 1]?.types.includes("source") && (
              <h2 className="sourceDivider">{l[2]}</h2>
            )}
          {filmView && r.film ? r.film : r.entry}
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

export const eventLabels = {
  vi: ["Sự kiện", "Đã diễn ra", "Đăng", "Chưa rõ ngày", "Có video", "Tất cả"],
  en: [
    "Events",
    "Past appearances",
    "Published",
    "Date unknown",
    "With video",
    "All",
  ],
  zh: ["活动", "往期活动", "发布", "日期未知", "有视频", "全部"],
  fr: [
    "Événements",
    "Interventions passées",
    "Publié",
    "Date inconnue",
    "Avec vidéo",
    "Tout",
  ],
  ru: [
    "События",
    "Прошедшие события",
    "Опубликовано",
    "Дата неизвестна",
    "С видео",
    "Все",
  ],
  es: [
    "Eventos",
    "Eventos anteriores",
    "Publicado",
    "Sin fecha",
    "Con vídeo",
    "Todos",
  ],
};
type Appearance = {
  title: string;
  date?: string | null;
  place?: string | null;
  evidence?: string;
};
export function Events({
  p,
  feed,
  lang,
  base,
}: {
  p: Person;
  feed: Activity[];
  lang: Lang;
  base: string;
}) {
  const [videoOnly, filter] = useListField("videos", false),
    [year, setYear] = useListField("year", "");
  const l = eventLabels[lang];
  const events = [...feed, ...library.filter((a) => a.person === p.id)]
    .flatMap((item) => {
      const event = (appearances as Record<string, Appearance>)[item.id];
      if (!event) return [];
      const curated = "study" in item;
      const video = curated ? item.study.video : videoFrom(item.url)?.id;
      const playable = !!video || item.kind === "video";
      const when = event.date || item.date || "";
      return [
        {
          id: item.id,
          href: (curated ? "#read/" : "#original/") + item.id,
          detail: curated ? item.headline : item.title.replace(/^.+? — /, ""),
          title: event.title,
          when,
          year: when.slice(0, 4),
          posted: !event.date,
          place: event.place,
          video,
          playable,
          curated,
          url: event.evidence || item.url,
        },
      ];
    })
    .sort((a, b) => b.when.localeCompare(a.when));
  const years = [...new Set(events.map((e) => e.year).filter(Boolean))];
  const shown = events.filter(
    (e) => (!videoOnly || e.playable) && (!year || year === e.year),
  );
  const format = (date: string) =>
    date.length === 10
      ? new Date(date + "T12:00Z").toLocaleDateString(lang, {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
      : date.length === 7
        ? new Date(date + "-01T12:00Z").toLocaleDateString(lang, {
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })
        : date || l[3];
  return (
    <section className="events">
      <Calendar p={p} lang={lang} />
      <div className="eventTools">
        <h2>
          {l[1]} <small>{shown.length}</small>
        </h2>
        <div>
          {years.length > 1 && (
            <select
              aria-label={l[1]}
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              <option value="">{l[5]}</option>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          )}
          {events.some((e) => e.playable) && (
            <button aria-pressed={videoOnly} onClick={() => filter(!videoOnly)}>
              <Play size={13} />
              {l[4]}
            </button>
          )}
        </div>
      </div>
      {!shown.length && (
        <button
          className="loadMore"
          onClick={() => {
            setYear("");
            filter(false);
          }}
        >
          {l[5]}
        </button>
      )}
      {shown.map((e) => (
        <article key={e.id}>
          <a className="eventRow" href={e.href}>
            <div className="eventCover">
              {e.video ? (
                <Thumbnail
                  video={e.video}
                  base={base}
                  path={e.curated ? "stories/" + e.id + ".svg" : undefined}
                  width={160}
                  height={90}
                  loading="lazy"
                  alt=""
                />
              ) : e.curated ? (
                <Thumbnail
                  base={base}
                  path={"stories/" + e.id + ".svg"}
                  alt=""
                />
              ) : (
                <CalendarDays size={28} />
              )}
              {e.playable && (
                <i>
                  <Play size={12} fill="currentColor" />
                </i>
              )}
            </div>
            <div>
              <small>
                {e.posted && e.when ? l[2] + " · " : ""}
                {format(e.when)}
                {e.place && " · " + e.place}
              </small>
              <strong>{e.title}</strong>
              <span>{e.detail}</span>
            </div>
            <ChevronRight size={18} />
          </a>
          <a
            className="eventCredit"
            href={e.url}
            target="_blank"
            rel="noreferrer"
          >
            {new URL(e.url).hostname.replace(/^www\./, "")}{" "}
            <ArrowUpRight size={12} />
          </a>
        </article>
      ))}
    </section>
  );
}
