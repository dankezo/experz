import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  BookOpen,
  BriefcaseBusiness,
  GraduationCap,
  Cpu,
  FileText,
} from "lucide-react";
import { CopyAgent, words, type Activity } from "./News";
import { strings, type Lang, type Person, type Lesson } from "./ui";
import { Sprite } from "./Sprite";
const local = {
  vi: [
    "Tiểu sử",
    "Học tập",
    "Sự nghiệp",
    "Công nghệ",
    "Phân tích",
    "Ví dụ thực hành",
    "Ghi chú theo mốc",
    "Xem từ đầu",
    "Bản chép",
    "Xem tại đây",
    "Cùng tác giả",
    "Chưa đối chiếu transcript",
    "Đã đối chiếu một số đoạn",
    "Đọc tiểu sử",
    "Nguồn gốc",
  ],
  en: [
    "Biography",
    "Learning",
    "Career",
    "Technology",
    "Analysis",
    "Worked example",
    "Chapter notes",
    "From start",
    "Transcript",
    "Watch here",
    "By this author",
    "Transcript not checked",
    "Selected passages checked",
    "Read biography",
    "Original source",
  ],
  zh: [
    "生平",
    "学习",
    "职业",
    "技术",
    "分析",
    "示例",
    "章节笔记",
    "从头播放",
    "文字稿",
    "播放",
    "同一作者",
    "未核对文字稿",
    "已核对部分文字稿",
    "阅读生平",
    "原始来源",
  ],
  ru: [
    "Биография",
    "Учёба",
    "Карьера",
    "Технологии",
    "Разбор",
    "Пример",
    "Заметки",
    "С начала",
    "Расшифровка",
    "Смотреть",
    "Тот же автор",
    "Текст не проверен",
    "Сверены фрагменты",
    "Биография",
    "Источник",
  ],
  fr: [
    "Biographie",
    "Études",
    "Carrière",
    "Technologies",
    "Analyse",
    "Exemple",
    "Notes",
    "Du début",
    "Transcription",
    "Regarder",
    "Même auteur",
    "Transcription non vérifiée",
    "Extraits vérifiés",
    "Biographie",
    "Source",
  ],
  es: [
    "Biografía",
    "Estudios",
    "Carrera",
    "Tecnología",
    "Análisis",
    "Ejemplo",
    "Notas por capítulo",
    "Desde el inicio",
    "Transcripción",
    "Ver aquí",
    "Del mismo autor",
    "Transcripción sin cotejar",
    "Fragmentos cotejados",
    "Biografía",
    "Fuente",
  ],
};
export const depth = (lang: Lang) => local[lang];
const tracks = ["study", "career", "tech"] as const;
const icons = [GraduationCap, BriefcaseBusiness, Cpu];
const outbound = { target: "_blank", rel: "noreferrer" };
export function Journey({
  expert,
  lang,
  items,
  full = false,
}: {
  expert: Person;
  lang: Lang;
  items: Activity[];
  full?: boolean;
}) {
  const [index, set] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const life = expert.life,
    w = depth(lang);
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const node = el.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (node)
      el.scrollLeft =
        node.offsetLeft - el.clientWidth / 2 + node.offsetWidth / 2;
  }, [index]);
  if (!life) return null;
  const events = life.events;
  const selected = events[index] || events[0];
  const lane = (entry: typeof selected) => tracks.indexOf(entry.track);
  const path = events.map((e, i) => [32 + 60 * i, 24 + 44 * lane(e)]);
  const route = (id: string) =>
    items.some((a) => a.id === id) ? "#read/" + id : "#lesson/" + id;
  const refs = (entry: typeof selected) => (
    <div className="citeRow">
      <a href={entry.url} {...outbound}>
        {entry.label}
        <ArrowUpRight size={14} />
      </a>
      {entry.related && (
        <a href={route(entry.related)}>
          {strings(lang).read}
          <ArrowRight size={14} />
        </a>
      )}
    </div>
  );
  return (
    <div className="journey">
      <div className="sectionTitle">
        <h2>
          {w[0]} <small>· VI</small>
        </h2>
        {!full && (
          <a href={"#person/" + expert.id + "/8"}>
            {w[13]}
            <ArrowRight size={16} />
          </a>
        )}
      </div>
      <div className="careerGrid">
        <div className="intro" lang="vi">
          {life.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mapBox">
          <div className="mapTop">
            {tracks.map((track, i) => {
              const Icon = icons[i];
              return (
                <span className={track} key={track}>
                  <Icon size={15} />
                  {w[i + 1]}
                </span>
              );
            })}
          </div>
          <div ref={rail} className="rail">
            <div style={{ width: 60 * events.length + 4 }} className="plot">
              <svg
                aria-hidden="true"
                width={60 * events.length + 4}
                height={143}
              >
                {[24, 68, 112].map((y) => (
                  <line
                    key={y}
                    x1={12}
                    y1={y}
                    x2="99%"
                    y2={y}
                    stroke="currentColor"
                    strokeDasharray="3 5"
                  />
                ))}
                <polyline
                  points={path.map((p) => p.join(",")).join(" ")}
                  fill="none"
                  stroke="var(--accent)"
                  opacity=".64"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </svg>
              {events.map((e, i) => (
                <button
                  key={i}
                  className={e.track}
                  onClick={() => set(i)}
                  aria-pressed={i === index}
                  title={e.title}
                  aria-label={e.date + " " + e.title}
                  style={{ left: path[i][0] - 22, top: path[i][1] - 22 }}
                >
                  <i />
                  <time style={{ top: 151 - path[i][1] }}>
                    {e.date.slice(0, 4)}
                  </time>
                </button>
              ))}
            </div>
          </div>
          <div className="event" lang="vi">
            <div className="eventNav">
              <b className={selected.track}>
                {selected.date} · {w[lane(selected) + 1]}
              </b>
              <button
                disabled={index === 0}
                onClick={() => set(index - 1)}
                aria-label="Previous"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                disabled={index === events.length - 1}
                onClick={() => set(index + 1)}
                aria-label="Next"
              >
                <ChevronRight size={17} />
              </button>
            </div>
            <h3>{selected.title}</h3>
            <p>{selected.detail}</p>
            {refs(selected)}
          </div>
        </div>
      </div>
      {full && (
        <div className="history" lang="vi">
          {events.map((e, i) => (
            <article key={i} className={e.track}>
              <time>{e.date}</time>
              <div>
                <small>{w[lane(e) + 1]}</small>
                <h3>{e.title}</h3>
                <p>{e.detail}</p>
                {refs(e)}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
export function clock(s: number) {
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .slice(s >= 3600 ? 0 : 1)
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export function videoFrom(url: string) {
  const u = new URL(url);
  if (!["www.youtube.com", "youtube.com", "youtu.be"].includes(u.hostname))
    return null;
  const id =
    u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v");
  if (!id || !/^[-\w]{11}$/.test(id)) return null;
  return { id, start: parseInt(u.searchParams.get("t") || "0") || 0 };
}
export function Player({
  id,
  time,
  title,
  lang,
  auto = false,
}: {
  id: string;
  time: number;
  title: string;
  lang: Lang;
  auto?: boolean;
}) {
  return (
    <iframe
      className="video"
      key={id + ":" + time}
      src={
        "https://www.youtube-nocookie.com/embed/" +
        id +
        "?start=" +
        time +
        "&playsinline=1&rel=0&hl=" +
        lang +
        (auto ? "&autoplay=1" : "")
      }
      title={title}
      referrerPolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
    />
  );
}
export function LessonVideo({
  card,
  lang,
  items,
}: {
  card: Lesson;
  lang: Lang;
  items: Activity[];
}) {
  const video = videoFrom(card.source.url);
  if (!video) return null;
  const story = items.find((a) => a.study.video === video.id);
  return (
    <div className="inlineVideo">
      <Player
        id={video.id}
        lang={lang}
        time={video.start}
        title={card.source.title}
      />
      <div className="citeRow">
        <a href={card.source.url} {...outbound}>
          YouTube · {clock(video.start)} <ArrowUpRight size={15} />
        </a>
        {story && (
          <a href={"#read/" + story.id}>
            {depth(lang)[4]}
            <ArrowRight size={14} />
          </a>
        )}
      </div>
    </div>
  );
}
export function Study({
  item,
  expert,
  lang,
  base,
  items,
  lesson,
  seek,
  save,
  mark,
}: {
  item: Activity;
  expert: Person;
  lang: Lang;
  base: string;
  items: Activity[];
  lesson: Lesson;
  seek?: string;
  save: ReactNode;
  mark: ReactNode;
}) {
  const { study: s } = item,
    w = depth(lang),
    t = strings(lang);
  const at =
    seek &&
    [0, s.start, ...s.chapters.map((c) => c.time)].includes(Number(seek))
      ? Number(seek)
      : s.start;
  const link = "#read/" + item.id;
  const selected = s.chapters.find((c) => c.time === at);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = list.current;
    const current = container?.querySelector<HTMLElement>(
      '[aria-current="true"]',
    );
    if (container && current) container.scrollTop = current.offsetTop - 6;
  }, [at, item.id]);
  const more = items
    .filter((a) => a.person === expert.id && a.id !== item.id)
    .sort((a, b) => Number(b.kind === item.kind) - Number(a.kind === item.kind))
    .slice(0, 4);
  const by = "#person/" + item.person;
  return (
    <article className="studyPage">
      <div className="studyTop">
        <a href={by + "/" + { post: 2, talk: 3, video: 4 }[item.kind]}>
          <ArrowLeft size={17} />
          {expert.name}
        </a>
        <CopyAgent
          lang={lang}
          base={base}
          person={expert}
          activity={item}
          chapter={selected}
          compact
        />
        {save}
      </div>
      <div className="studyGrid">
        <section>
          <div className="studyLabel">
            {words(lang)[item.kind]} · {item.date || words(lang).undated}
            {s.duration ? " · " + clock(s.duration) : ""}
          </div>
          <h1>{lang === "vi" ? item.headline : item.title}</h1>
          <p className="lead">{item.note}</p>
          {s.video ? (
            <>
              <Player
                id={s.video}
                time={at}
                title={item.title}
                lang={lang}
                auto={seek !== undefined}
              />
              <div className="playBar">
                <a href={link + "/0"}>
                  <Play size={14} />
                  {w[7]}
                </a>
                {!!s.start && (
                  <a href={link + "/" + s.start}>
                    <Play size={14} />
                    {clock(s.start)}
                  </a>
                )}
                <a
                  href={
                    "https://www.youtube.com/watch?v=" +
                    s.video +
                    "&t=" +
                    at +
                    "s"
                  }
                  {...outbound}
                >
                  YouTube
                  <ArrowUpRight size={15} />
                </a>
              </div>
              <div className="checkStatus">
                {s.transcript ? (
                  <>
                    <a href={s.transcript} {...outbound}>
                      {w[8]}
                      <ArrowUpRight size={14} />
                    </a>{" "}
                    · {w[12]}
                  </>
                ) : (
                  <>
                    {s.recap && (
                      <a href={s.recap} {...outbound}>
                        {lang === "vi"
                          ? "Bản tóm lược của Google Cloud"
                          : "Google Cloud recap"}{" "}
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                    {w[11]}
                  </>
                )}
              </div>
              {selected && (
                <div className="focusNote" lang="vi">
                  <b>
                    {clock(at)} · {selected.title}
                  </b>
                  <p>{selected.note}</p>
                </div>
              )}
            </>
          ) : (
            <Sprite
              base={base}
              className="studyImage"
              path={"stories/" + item.id + ".svg"}
              width={432}
              height={288}
              alt=""
            />
          )}
          <div className="studyText" lang="vi">
            <h2>
              {w[4]} <small>Experz · VI</small>
            </h2>
            <p>{s.analysis}</p>
            <h2>{w[5]}</h2>
            <p>{s.example}</p>
            <h2>{t.limits}</h2>
            <p>{s.limit}</p>
          </div>
          {item.resources?.length && (
            <div className="sourceTools">
              <h2>{t.tools}</h2>
              <div className="links">
                {item.resources.map((r) => (
                  <a key={r.url} {...outbound} href={r.url}>
                    {r.label}
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            </div>
          )}
          <a className="studySource" href={item.url} {...outbound}>
            <FileText size={19} />
            <span>
              <small>
                {w[14]} · {item.locator}
              </small>
              {item.title}
            </span>
            <ArrowUpRight size={18} />
          </a>
          <div className="readerBottom">
            {mark}
            <a href={base + "studies/" + item.id + ".md"}>
              Markdown <ArrowUpRight size={14} />
            </a>
          </div>
        </section>
        <aside>
          {s.chapters.length > 0 && (
            <div className="chapterPanel">
              <h2>
                {w[6]} <small>{s.chapters.length} · VI</small>
              </h2>
              <div className="chapterList" ref={list} lang="vi">
                {s.chapters.map((c) => (
                  <a
                    href={link + "/" + c.time}
                    key={c.time}
                    aria-current={at === c.time ? "true" : undefined}
                  >
                    <b>
                      <Play size={13} />
                      {clock(c.time)}
                    </b>
                    <strong>{c.title}</strong>
                    <p>{c.note}</p>
                  </a>
                ))}
              </div>
            </div>
          )}
          <h2>{t.techniques}</h2>
          <a className="toLesson" href={"#lesson/" + lesson.id}>
            <BookOpen size={18} />
            {lesson.title}
            <ChevronRight size={16} />
          </a>
          <h2>{w[10]}</h2>
          {more.map((a) => (
            <a key={a.id} className="readNext" href={"#read/" + a.id}>
              <Sprite
                base={base}
                path={"stories/" + a.id + ".svg"}
                width={78}
                height={52}
                alt=""
              />
              <span>{lang === "vi" ? a.headline : a.title}</span>
            </a>
          ))}
          <a href={by} className="allAuthor">
            {expert.name}
            <ArrowRight size={16} />
          </a>
        </aside>
      </div>
    </article>
  );
}
