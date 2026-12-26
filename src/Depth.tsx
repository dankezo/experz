import { Speech } from "./Speech";
import { MediaFrame } from "./MediaFrame";
import { profileReturn } from "./visit";
import { Inline, Contents } from "./StudyReading";
import { GpuExperiment } from "./GpuExperiment";
import { OrderLab } from "./OrderLab";
import { sourcePlan } from "./source";
import { SourceReader } from "./SourceReader";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Play,
  BookOpen,
  BriefcaseBusiness,
  GraduationCap,
  Cpu,
} from "lucide-react";
import { CopyAgent, words, type Activity } from "./News";
import {
  strings,
  contentLanguage,
  editorialLanguage,
  editorialBadge,
  studyFile,
  clock,
  type Lang,
  type Person,
  type Lesson,
} from "./ui";
import { Sprite, Thumbnail } from "./Sprite";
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
  fil: [
    "Talambuhay",
    "Pag-aaral",
    "Karera",
    "Teknolohiya",
    "Pagsusuri",
    "Halimbawa",
    "Tala sa bawat bahagi",
    "Simula",
    "Transkripsiyon",
    "Panoorin dito",
    "Iba pang gawa ng may-akda",
    "Hindi pa nasusuri ang transkripsiyon",
    "Nasuri ang piling bahagi",
    "Basahin ang talambuhay",
    "Orihinal na sanggunian",
  ],
  th: [
    "ประวัติ",
    "การศึกษา",
    "อาชีพ",
    "เทคโนโลยี",
    "บทวิเคราะห์",
    "ตัวอย่างพร้อมวิธีทำ",
    "บันทึกตามเวลา",
    "เริ่มตั้งแต่ต้น",
    "บทถอดเสียง",
    "ดูที่นี่",
    "ผลงานอื่นของผู้เขียน",
    "ยังไม่ได้ตรวจบทถอดเสียง",
    "ตรวจแล้วบางช่วง",
    "อ่านประวัติ",
    "แหล่งต้นฉบับ",
  ],
  ja: [
    "経歴",
    "学び",
    "仕事",
    "技術",
    "解説",
    "実例",
    "時間別メモ",
    "最初から",
    "文字起こし",
    "ここで見る",
    "この著者のほかの作品",
    "文字起こし未確認",
    "一部を確認済み",
    "経歴を読む",
    "元の資料",
  ],
  ko: [
    "약력",
    "학업",
    "경력",
    "기술",
    "분석",
    "실전 예시",
    "구간별 노트",
    "처음부터",
    "녹취록",
    "여기서 보기",
    "이 저자의 다른 자료",
    "녹취록 미검토",
    "일부 구간 검토 완료",
    "약력 읽기",
    "원본 자료",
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

  const life = expert.life,
    w = depth(lang);
  const chapters = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!full) return;
    const sync = () => {
      const nodes = chapters.current?.querySelectorAll(".phase");
      if (!nodes) return;
      let current = 0;
      nodes.forEach((node, i) => {
        if (node.getBoundingClientRect().top < innerHeight * 0.35) current = i;
      });
      set(current);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [full, expert.id]);
  if (!life) return null;
  const { events, phases } = life;
  const jump = (i: number) => {
    const chapter =
      chapters.current?.querySelectorAll<HTMLElement>(".phase")[i];
    chapter?.focus({ preventScroll: true });
    chapter?.scrollIntoView({ block: "start" });
    set(i);
  };
  const route = (id: string) =>
    items.some((a) => a.id === id) ? "#read/" + id : "#lesson/" + id;
  const heading = {
    vi: "Các giai đoạn",
    fil: "Mga yugto",
    th: "ช่วงสำคัญ",
    ja: "主な時期",
    ko: "시기별 보기",
    en: "Chapters",
    fr: "Étapes",
    es: "Etapas",
    ru: "Этапы",
    zh: "阶段",
  }[lang];
  return (
    <div className="journey">
      <div className="sectionTitle">
        <h2>
          {w[0]}
          {full && " · " + expert.name}
          {editorialBadge(lang)}
        </h2>
        {!full && (
          <a href={"#person/" + expert.id + "/8"}>
            {w[13]} <ArrowRight size={16} />
          </a>
        )}
      </div>
      <div className="intro" lang={editorialLanguage(lang)}>
        {life.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {full && life.early && (
        <div className="early" lang={editorialLanguage(lang)}>
          <strong>
            {lang !== "vi"
              ? life.early.born
                ? "Born " +
                  new Date(life.early.born + "T12:00Z").toLocaleDateString(
                    "en-GB",
                    { dateStyle: "long", timeZone: "UTC" },
                  )
                : "Early years"
              : life.early.born
                ? "Sinh ngày " +
                  life.early.born.split("-").reverse().join("/") +
                  " · " +
                  life.early.place
                : expert.id === "ryan-lopopolo"
                  ? "Dự án thời sinh viên"
                  : "Những năm đầu"}
          </strong>
          <p>{life.early.text}</p>
          <div className="citeRow">
            {life.early.sources.map((s) => (
              <a key={s.url} href={s.url} {...outbound}>
                {s.label}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </div>
      )}
      {full && (
        <div className="phaseLayout">
          <div className="phaseNav">
            <strong>{heading}</strong>
            {phases.map((phase, i) => (
              <button
                key={phase.title}
                aria-current={index === i ? "step" : undefined}
                onClick={() => jump(i)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div lang={editorialLanguage(lang)}>
                  <small>{phase.period}</small>
                  {phase.title}
                </div>
              </button>
            ))}
          </div>
          <select
            className="phaseSelect"
            aria-label={heading}
            value={index}
            onChange={(e) => jump(Number(e.currentTarget.value))}
          >
            {phases.map((phase, i) => (
              <option key={i} value={i}>
                {i + 1}. {phase.title}
              </option>
            ))}
          </select>
          <div
            className="history"
            ref={chapters}
            lang={editorialLanguage(lang)}
          >
            {phases.map((phase, i) => (
              <section key={i} tabIndex={-1} className="phase">
                <small>
                  {String(i + 1).padStart(2, "0")} /{" "}
                  {String(phases.length).padStart(2, "0")}　·　{phase.period}
                </small>
                <h3>{phase.title}</h3>
                {phase.story.split("\n\n").map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {events.slice(phase.from, phases[i + 1]?.from).map((e) => {
                  const lane = tracks.indexOf(e.track),
                    Icon = icons[lane];
                  return (
                    <article key={e.title} className={e.track}>
                      <div className="dateLine">
                        <Icon size={16} />
                        {e.date} · {w[lane + 1]}
                      </div>
                      <h4>{e.title}</h4>
                      <p>{e.detail}</p>
                      <p className="impact">
                        <ArrowRight size={17} />
                        {e.impact}
                      </p>
                      <div className="citeRow">
                        {[e, ...(e.support || [])].map((r) => (
                          <a key={r.url} href={r.url} {...outbound}>
                            {r.label}
                            <ArrowUpRight size={14} />
                          </a>
                        ))}
                        {e.related && (
                          <a href={route(e.related)}>
                            {strings(lang).read}
                            <ArrowRight size={14} />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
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
    <MediaFrame
      lang={lang}
      url={"https://www.youtube.com/watch?v=" + id + "&t=" + time + "s"}
      className="video"
      key={id + ":" + time}
      src={
        "https://www.youtube-nocookie.com/embed/" +
        id +
        "?start=" +
        time +
        "&playsinline=1&rel=0&hl=" +
        lang +
        "&cc_load_policy=1&cc_lang_pref=" +
        lang +
        (auto ? "&autoplay=1" : "")
      }
      title={title}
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
export function Guide({ item, lang }: { item: Activity; lang: Lang }) {
  const s = item.study;
  return (
    <div className="studyText" lang={editorialLanguage(lang)}>
      {s.guide?.map(([heading, text], index) => {
        const lines = text.split("\n");
        if (heading.startsWith("?"))
          return (
            <details
              data-passage=""
              tabIndex={-1}
              id={"passage-" + index}
              key={heading}
              className="quiz"
            >
              <summary>
                <span className="caseLabel">
                  {editorialLanguage(lang) === "vi"
                    ? "Thử áp dụng"
                    : "Try it yourself"}
                </span>
                <span>{heading.slice(1)}</span>
              </summary>
              <p>
                <Inline text={text} />
              </p>
            </details>
          );
        return (
          <section
            data-passage=""
            tabIndex={-1}
            id={"passage-" + index}
            key={heading}
            className={
              lines.length === 1 && text.length < 330
                ? "briefPassage"
                : undefined
            }
          >
            <h3>{heading}</h3>
            {lines.length > 1 && lines.every((line) => line.includes(" / ")) ? (
              <div className="tableWrap">
                <table>
                  <thead>
                    <tr>
                      {lines[0].split(" / ").map((th) => (
                        <th key={th}>
                          <Inline text={th} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lines.slice(1).map((line) => (
                      <tr key={line}>
                        {line.split(" / ").map((value, i) => (
                          <td key={i}>
                            <Inline text={value} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : text.includes("\n\n") ? (
              text.split(/\n{2,}/).map((paragraph, i) => (
                <p key={i}>
                  <Inline text={paragraph} />
                </p>
              ))
            ) : lines.length > 1 ? (
              <ul>
                {lines.map((line) => (
                  <li key={line}>
                    <Inline text={line} />
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                <Inline text={text} />
              </p>
            )}
            {item.id === "musk-tomorrowx-training" && index === 1 && (
              <GpuExperiment lang={lang} />
            )}
            {item.id === "tan-code-memory" && index === 3 && (
              <OrderLab vi={editorialLanguage(lang) === "vi"} />
            )}
          </section>
        );
      })}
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
  lesson?: Lesson;
  seek?: string;
  save: ReactNode;
  mark: ReactNode;
}) {
  const { study: s } = item,
    w = depth(lang),
    t = strings(lang);
  const [transcriptOpen, openTranscript] = useState(false);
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
  const related = items.filter((a) => s.related?.includes(a.id));
  const more = items
    .filter(
      (a) => a.person === expert.id && a.id !== item.id && !related.includes(a),
    )
    .sort((a, b) => Number(b.kind === item.kind) - Number(a.kind === item.kind))
    .slice(0, 4);
  const by = "#person/" + item.person;
  return (
    <article className="studyPage inDepth">
      <div className="studyTop">
        <a {...profileReturn(item.person, "1")}>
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
          <h1 lang="en">{item.title}</h1>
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
              {!s.transcript && <Speech id={item.id} lang={lang} />}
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

              {s.transcript &&
                sourcePlan(s.transcript, lang).kind !== "external" && (
                  <details
                    className="transcript"
                    onToggle={(e) => openTranscript(e.currentTarget.open)}
                  >
                    <summary>
                      {w[8]} · {new URL(s.transcript).hostname}
                    </summary>
                    {transcriptOpen && (
                      <SourceReader
                        url={s.transcript}
                        title={w[8]}
                        lang={lang}
                      />
                    )}
                  </details>
                )}
              {selected && (
                <div className="focusNote" lang={editorialLanguage(lang)}>
                  <small>
                    EXPERZ · {w[6]}
                    {editorialBadge(lang)}
                  </small>
                  <b>
                    {clock(at)} · {selected.title}
                  </b>
                  <p>{selected.note}</p>
                </div>
              )}
            </>
          ) : (
            <SourceReader
              key={item.url}
              url={item.url}
              title={item.title}
              lang={lang}
            />
          )}
          <div className="editorial">
            <div className="editorialHeader">
              {!s.video && (
                <Sprite
                  base={base}
                  className="studyImage"
                  path={"stories/" + item.id + ".svg"}
                  width={160}
                  height={106}
                  alt=""
                />
              )}
              <div>
                <small>
                  EXPERZ　/　{w[4]}
                  {editorialBadge(lang)}
                </small>
                {lang === "vi" && <h2>{item.headline}</h2>}
                <p className="lead" lang={contentLanguage(lang)}>
                  {lang !== contentLanguage(lang) && <span>EN · </span>}
                  {item.note}
                </p>
              </div>
            </div>
          </div>
          <Guide item={item} lang={lang} />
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
          {related.length > 0 && (
            <section className="relatedStudies">
              <h2>{t.next}</h2>
              {related.map((a) => (
                <a key={a.id} href={"#read/" + a.id} className="readNext">
                  <Thumbnail
                    video={a.study.video}
                    base={base}
                    path={"stories/" + a.id + ".svg"}
                    width={78}
                    height={52}
                    alt=""
                  />
                  <span>{lang === "vi" ? a.headline : a.title}</span>
                  <ArrowRight size={16} />
                </a>
              ))}
            </section>
          )}
          <div className="readerBottom">
            {mark}
            <a href={base + studyFile(item.id, lang)}>
              Markdown{editorialBadge(lang)} <ArrowUpRight size={14} />
            </a>
          </div>
        </section>
        <aside>
          {s.chapters.length > 0 && (
            <div className="chapterPanel">
              <h2>
                {w[6]}{" "}
                <small>
                  {s.chapters.length}
                  {editorialBadge(lang)}
                </small>
              </h2>
              <div
                className="chapterList"
                ref={list}
                lang={editorialLanguage(lang)}
              >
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
          <div className="readingRail">
            <Contents item={item} lang={lang} />
            {lesson && (
              <>
                <h2>{t.techniques}</h2>
                <a className="toLesson" href={"#lesson/" + lesson.id}>
                  <BookOpen size={18} />
                  {lesson.title}
                  <ChevronRight size={16} />
                </a>
              </>
            )}
            <h2>{w[10]}</h2>
            {more.map((a) => (
              <a key={a.id} className="readNext" href={"#read/" + a.id}>
                <Thumbnail
                  video={a.study.video}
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
          </div>
        </aside>
      </div>
    </article>
  );
}
