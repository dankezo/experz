import { useState, useEffect, type CSSProperties } from "react";
import { Thumbnail } from "./Sprite";
import {
  ArrowUpRight,
  Check,
  Copy,
  Flame,
  Eye,
  CalendarDays,
  MessageSquareText,
  Play,
  Newspaper,
  ArrowRight,
  ChevronRight,
  Quote,
  Pause,
  ChevronLeft,
} from "lucide-react";
import {
  clock,
  strings,
  accent,
  type Person,
  type Lesson,
  type Lang,
} from "./ui";
export type Activity = {
  resources?: { url: string; label: string }[];
  study: {
    guide?: string[][];
    related?: string[];
    analysis: string;
    example: string;
    limit: string;
    video: string | null;
    start: number;
    duration?: number;
    transcript?: string;
    recap?: string;
    chapters: { time: number; title: string; note: string }[];
  };
  id: string;
  person: string;
  kind: "post" | "talk" | "video";
  title: string;
  headline: string;
  url: string;
  locator: string;
  date: string | null;
  lesson: string | null;
  note: string;
  version: string;
  metrics: {
    site: "HN" | "YouTube";
    views?: number;
    points?: number;
    reference: string;
    measured: string;
  } | null;
};
const wording = {
  vi: [
    "Bài đăng",
    "Phát biểu",
    "Video",
    "Mới đăng",
    "Sao chép cho agent",
    "Đã chép",
    "Điểm Hacker News",
    "Lượt xem YouTube",
    "điểm",
    "lượt xem",
    "Đọc nguồn",
    "Học cách áp dụng",
    "Chưa rõ ngày",
    "Cách xếp hạng",
    "Các nguồn đã chọn, xếp riêng theo tổng điểm của lượt chia sẻ cao nhất trên Hacker News hoặc lượt xem YouTube. Ngày đo nằm cạnh số liệu.",
    "Nên bắt đầu từ đây",
    "Bài liên quan",
    "Chưa có số liệu trong khoảng này.",
    "Lấy phương pháp từ các nguồn sau để giải quyết bài toán của tôi. Dẫn đúng đoạn, ghi rõ giới hạn và nói “chưa đủ bằng chứng” khi thiếu nguồn. Không nhập vai tác giả.",
    "90 ngày",
    "1 năm",
    "Toàn bộ",
    "Chọn nội dung bên dưới để sao chép",
    "Mở hồ sơ",
  ],
  en: [
    "Posts",
    "Statements",
    "Videos",
    "Newest",
    "Copy for agent",
    "Copied",
    "Hacker News points",
    "YouTube views",
    "points",
    "views",
    "Open source",
    "Apply this method",
    "Undated",
    "How ranking works",
    "Selected sources ranked separately by highest-scoring Hacker News submission or YouTube views. Snapshot dates appear beside the figures.",
    "Start here",
    "Related lesson",
    "No measured items for this period.",
    "Use the following methods for my task. Cite exact passages, explain limits and say when evidence is insufficient. Do not impersonate the author.",
    "90 days",
    "1 year",
    "All time",
    "Select this text to copy",
    "Profile",
  ],
  zh: [
    "文章",
    "发言",
    "视频",
    "最新发布",
    "复制给智能体",
    "已复制",
    "Hacker News 积分",
    "YouTube 播放量",
    "分",
    "次观看",
    "查看来源",
    "实践方法",
    "日期未知",
    "排名方式",
    "按 Hacker News 最高分分享或 YouTube 播放量分别排名。数字旁显示采集日期。",
    "从这里开始",
    "相关技巧",
    "该时段暂无数据。",
    "请用以下方法解决问题，引用具体段落，说明局限和证据不足之处。请勿模仿作者。",
    "90 天",
    "一年",
    "全部",
    "选择文字复制",
    "查看资料",
  ],
  ru: [
    "Публикации",
    "Высказывания",
    "Видео",
    "Новое",
    "Скопировать для агента",
    "Скопировано",
    "Баллы Hacker News",
    "Просмотры YouTube",
    "баллов",
    "просмотров",
    "Источник",
    "Применить метод",
    "Без даты",
    "Как считаем",
    "Отдельные рейтинги по баллам лучшей публикации на Hacker News и просмотрам YouTube. Рядом указана дата замера.",
    "С чего начать",
    "Связанный метод",
    "Нет данных за период.",
    "Используй методы для моей задачи. Укажи точные источники, ограничения и нехватку данных. Не выдавай себя за автора.",
    "90 дней",
    "Год",
    "Всё время",
    "Выделите текст для копирования",
    "Профиль",
  ],
  fr: [
    "Publications",
    "Interventions",
    "Vidéos",
    "Récent",
    "Copier pour l’agent",
    "Copié",
    "Points Hacker News",
    "Vues YouTube",
    "points",
    "vues",
    "Voir la source",
    "Appliquer",
    "Date inconnue",
    "Classement",
    "Classements distincts selon le meilleur score sur Hacker News ou les vues YouTube. La date figure près du chiffre.",
    "Par où commencer",
    "Méthode liée",
    "Aucune donnée pour cette période.",
    "Utilise ces méthodes pour ma tâche, cite les passages, précise les limites et signale les preuves insuffisantes. N’imite pas l’auteur.",
    "90 jours",
    "Un an",
    "Tout",
    "Sélectionner le texte à copier",
    "Profil",
  ],
  es: [
    "Publicaciones",
    "Declaraciones",
    "Vídeos",
    "Recientes",
    "Copiar para agente",
    "Copiado",
    "Puntos Hacker News",
    "Vistas YouTube",
    "puntos",
    "vistas",
    "Ver fuente",
    "Aplicar el método",
    "Sin fecha",
    "Cómo se clasifica",
    "Clasificaciones separadas según la mejor puntuación de Hacker News o las vistas en YouTube. Se indica la fecha de medición.",
    "Empieza aquí",
    "Método relacionado",
    "Sin datos para este periodo.",
    "Usa estos métodos para mi tarea, cita los pasajes, explica los límites e indica si faltan pruebas. No imites al autor.",
    "90 días",
    "Un año",
    "Todo",
    "Selecciona el texto para copiar",
    "Perfil",
  ],
};
export function words(lang: Lang) {
  const [
    post,
    talk,
    video,
    fresh,
    agent,
    copied,
    hn,
    yt,
    points,
    views,
    source,
    apply,
    undated,
    how,
    method,
    start,
    related,
    empty,
    prompt,
    month,
    year,
    ever,
    manual,
    profile,
  ] = wording[lang];
  return {
    post,
    talk,
    video,
    fresh,
    agent,
    copied,
    hn,
    yt,
    points,
    views,
    source,
    apply,
    undated,
    how,
    method,
    start,
    related,
    empty,
    prompt,
    month,
    year,
    ever,
    manual,
    profile,
  };
}
export function CopyAgent({
  lang,
  base,
  person,
  card,
  activity,
  chapter,
  lessons = [],
  compact = false,
}: {
  lang: Lang;
  base: string;
  person: Person;
  card?: Lesson;
  activity?: Activity;
  chapter?: Activity["study"]["chapters"][number];
  lessons?: Lesson[];
  compact?: boolean;
}) {
  const [state, set] = useState(""),
    w = words(lang),
    t = strings(lang);
  const label = state === "ok" ? w.copied : w.agent;
  async function copy() {
    const link = (path: string) =>
      new URL(
        path,
        ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname)
          ? "https://dankezo.github.io/experz/"
          : new URL(base, location.origin),
      ).href;
    const pack = card
      ? "techniques/" + card.id + "." + lang + ".md"
      : "people/" + person.id + "/context." + lang + ".md";
    const lines = [
      w.prompt,
      "EXPERZ · " + person.name + " · " + lang.toUpperCase(),
      t.disclaimer,
    ];
    if (activity)
      lines.push(
        activity.title +
          " · " +
          (activity.date || w.undated) +
          " · v" +
          activity.version,
        activity.note,
        "[Experz · VI] " +
          activity.study.guide
            ?.map(
              ([title, body]) =>
                title.replace(/^\?/, "") +
                "\n" +
                body.replaceAll("](#read/", "](" + link("#read/")),
            )
            .join("\n\n"),
        activity.url + " · " + activity.locator,
        link("studies/" + activity.id + ".md"),
        ...(activity.resources || []).map((r) => r.url),
      );
    if (activity && chapter)
      lines.push(
        chapter.title,
        chapter.note,
        "https://www.youtube.com/watch?v=" +
          activity.study.video +
          "&t=" +
          chapter.time +
          "s",
        activity.study.transcript || "",
      );
    if (card)
      lines.push(
        card.title + " · v" + card.version,
        card.summary,
        ...card.steps.map((s, i) => String(i + 1) + ". " + s),
        t.limits + " — " + card.limit,
        card.source.url + " · " + card.source.locator,
      );
    else if (!activity)
      lines.push(
        person.bio,
        link("people/" + person.id + "/profile.json"),
        ...lessons.map(
          (c) =>
            "- " +
            c.title +
            " · v" +
            c.version +
            "\n  " +
            c.summary +
            "\n  " +
            t.limits +
            " — " +
            c.limit +
            "\n  " +
            c.source.url +
            " · " +
            c.source.locator,
        ),
      );
    lines.push(
      link(
        activity?.lesson
          ? "techniques/" + activity.lesson + "." + lang + ".md"
          : pack,
      ),
    );
    lines.push(
      link("people/" + person.id + "/activity.json"),
      link("people/" + person.id + "/profile.json"),
      link("llms.txt"),
    );
    const text = lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      set("ok");
      setTimeout(() => set(""), 2000);
    } catch {
      set(text);
    }
  }
  return (
    <>
      <button
        className={
          "agentCopy " +
          (compact ? "mini " : "") +
          (state === "ok" ? "success" : "")
        }
        onClick={copy}
        aria-label={
          label + " · " + (card?.title || activity?.title || person.name)
        }
        title={label}
      >
        {state === "ok" ? <Check size={15} /> : <Copy size={15} />}
        <span>{state === "ok" ? label : compact ? "Agent" : label}</span>
      </button>
      {state && state !== "ok" && (
        <dialog
          ref={(e) => {
            if (e && !e.open) e.showModal();
          }}
          onClose={() => set("")}
        >
          <form method="dialog">
            <h3>{w.manual}</h3>
            <textarea
              readOnly
              onFocus={(e) => e.target.select()}
              value={state}
            />
            <button>{t.close}</button>
          </form>
        </dialog>
      )}
    </>
  );
}
type FeedProps = {
  lang: Lang;
  base: string;
  experts: Person[];
  items: Activity[];
};
const icon = { post: Newspaper, talk: Quote, video: Play };
const depthLabel = (lang: Lang, n: number) =>
  ({
    vi: "Ghi chú theo mốc",
    en: "Chapter notes",
    fr: "Notes",
    es: "Notas por capítulo",
    ru: "Заметки",
    zh: "章节笔记",
  })[lang] +
  " · " +
  n;
const dateText = (s: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(s));
export function Story({
  item,
  lang,
  base,
  expert,
  rank,
  feature = false,
  hits = [],
}: {
  item: Activity;
  lang: Lang;
  base: string;
  expert: Person;
  rank?: number;
  feature?: boolean;
  hits?: Activity["study"]["chapters"];
}) {
  const hit = hits.length === 1 ? hits[0] : undefined;
  const href = "#read/" + item.id + (hit ? "/" + hit.time : "");
  const w = words(lang),
    Tag = icon[item.kind],
    stat = item.metrics;
  return (
    <article
      className={"story " + (feature ? "feature" : "")}
      style={{ "--accent": accent[item.person] } as CSSProperties}
    >
      <a className="cover" href={href} aria-label={item.title}>
        <Thumbnail
          video={item.study.video}
          base={base}
          path={"stories/" + item.id + ".svg"}
          loading="lazy"
          alt=""
          width={180}
          height={120}
        />
        {rank && <strong>#{rank}</strong>}
        <span>
          <Tag size={13} />
          {w[item.kind]}
        </span>
      </a>
      <div className="storyText">
        <div className="byline">
          <a href={"#person/" + item.person}>{expert.name}</a>
          <time>{item.date ? dateText(item.date, lang) : w.undated}</time>
        </div>
        <a className="headline" href={href}>
          <h3 title={item.title}>
            {lang === "vi" ? item.headline : item.title}
          </h3>
          <ChevronRight size={16} />
        </a>
        <p>{item.note}</p>
        <div className="origin">
          {stat && (
            <a
              href={stat.site === "HN" ? stat.reference : "#read/" + item.id}
              target={stat.site === "HN" ? "_blank" : undefined}
              rel="noreferrer"
              title={stat.site + " · " + stat.measured}
            >
              {stat.site === "HN" ? (
                <MessageSquareText size={14} />
              ) : (
                <Eye size={14} />
              )}
              {(stat.points ?? stat.views ?? 0).toLocaleString(lang)}{" "}
              {stat.site === "HN" ? "HN" : w.views}{" "}
              <time>· {dateText(stat.measured, lang)}</time>
            </a>
          )}
          {!feature && (
            <span>
              {item.study.chapters.length
                ? depthLabel(lang, item.study.chapters.length)
                : item.locator}
            </span>
          )}
        </div>
        {!!hits.length && (
          <div className="chapterResults" lang="vi">
            {hits.map((c) => (
              <a key={c.time} href={"#read/" + item.id + "/" + c.time}>
                <b>{clock(c.time)}</b>
                <span>{c.title}</span>
              </a>
            ))}
          </div>
        )}
        <div className="storyActions">
          <a href={href}>
            {strings(lang).read}
            <ChevronRight size={15} />
          </a>
          <CopyAgent
            lang={lang}
            base={base}
            person={expert}
            activity={item}
            chapter={hit}
            compact
          />
        </div>
      </div>
    </article>
  );
}
export function ranked(items: Activity[], channel: string, days: number) {
  const cutoff = Date.now() - days * 86400000;
  const score = (x: Activity) => x.metrics?.points ?? x.metrics?.views ?? 0;
  const results = items.filter(
    (a) =>
      (!days || (a.date && Date.parse(a.date) >= cutoff)) &&
      (channel === "all" || a.metrics?.site === channel),
  );
  return channel === "all"
    ? results
    : results.sort((a, b) => score(b) - score(a));
}
export function News({
  lang,
  items,
  base,
  experts,
  preview = false,
  fresh = false,
}: { preview?: boolean; fresh?: boolean } & FeedProps) {
  const w = words(lang),
    t = strings(lang);
  const [channel, setChannel] = useState(fresh ? "all" : "HN"),
    [days, setDays] = useState(fresh ? 0 : 365),
    [pid, setPid] = useState("");
  const visible = items.filter((x) => !pid || pid === x.person);
  const list = ranked(visible, channel, days);
  const find = (item: Activity) => experts.find((x) => x.id === item.person)!;
  if (preview) {
    const picks = [
      ranked(items, "HN", 365)[0],
      ranked(items, "YouTube", 90)[0],
      ...items,
    ];
    const seen = new Set<string>(),
      top = picks
        .filter((a) => {
          if (!a || seen.has(a.person)) return false;
          seen.add(a.person);
          return true;
        })
        .slice(0, 3);
    return (
      <section className="frontNews">
        <div className="sectionTitle">
          <h2>
            <Flame size={22} />
            {t.news}
          </h2>
          <a href="#news">
            {t.seeAll}
            <ArrowRight size={16} />
          </a>
        </div>
        <div className="frontGrid">
          {top.map((item) => (
            <Story
              key={item.id}
              item={item}
              lang={lang}
              base={base}
              expert={find(item)}
              feature
            />
          ))}
        </div>
      </section>
    );
  }
  return (
    <section>
      <div className="sectionTitle">
        <h1>{t.news}</h1>
        <a href={base + "activity.xml"}>
          RSS <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="rankFilters">
        <div className="pills">
          {[
            ["HN", w.hn],
            ["YouTube", w.yt],
            ["all", w.fresh],
          ].map(([k, v]) => (
            <button
              key={k}
              className={channel === k ? "selected" : ""}
              onClick={() => {
                setChannel(k);
                setDays(k === "all" ? 0 : 365);
              }}
            >
              {k === "all" ? <CalendarDays size={16} /> : <Flame size={16} />}
              {v}
            </button>
          ))}
        </div>
        <div className="scope">
          <select
            value={pid}
            onChange={(e) => setPid(e.target.value)}
            aria-label={t.people}
          >
            <option value="">{t.people}</option>
            {experts.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            aria-label={w.fresh}
            value={days}
            onChange={(e) => setDays(+e.target.value)}
          >
            <option value={90}>{w.month}</option>
            <option value={365}>{w.year}</option>
            <option value={0}>{w.ever}</option>
          </select>
        </div>
      </div>
      <details className="method">
        <summary>{w.how}</summary>
        <p>{w.method}</p>
      </details>
      {list.length === 0 && (
        <div className="nothing">
          {w.empty}
          <button
            onClick={() => {
              setChannel("all");
              setDays(0);
            }}
          >
            {w.fresh}
          </button>
        </div>
      )}
      <div key={channel + pid + days} className="stream">
        {list.map((item, i) => (
          <Story
            key={item.id}
            item={item}
            rank={channel === "all" ? undefined : i + 1}
            lang={lang}
            base={base}
            expert={find(item)}
          />
        ))}
      </div>
    </section>
  );
}

export function Ticker({ items, experts, lang }: FeedProps) {
  const [i, change] = useState(0),
    [paused, pause] = useState(false),
    [reading, hold] = useState(false);
  const rows = items.filter((a) => a.date).slice(0, 8);
  const w = words(lang);
  useEffect(() => {
    if (!rows.length || paused || reading) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    const refresh = () => {
      window.clearInterval(timer);
      if (!media.matches)
        timer = window.setInterval(
          () => change((prev) => (prev + 1) % rows.length),
          6500,
        );
    };
    refresh();
    media.addEventListener("change", refresh);
    return () => {
      window.clearInterval(timer);
      media.removeEventListener("change", refresh);
    };
  }, [paused, reading, rows.length]);
  const item = rows[i];
  if (!item) return null;
  const author = experts.find((p) => p.id === item.person)!;
  return (
    <aside
      className="ticker"
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={() => hold(false)}
    >
      <a href="#news/new" className="badge">
        <i />
        {w.fresh}
      </a>
      <a
        className="dispatch"
        key={item.id}
        style={{ "--accent": accent[item.person] } as CSSProperties}
        href={"#read/" + item.id}
      >
        <b>{author.name}</b>
        <span>{lang === "vi" ? item.headline : item.title}</span>
        <ChevronRight size={14} />
      </a>
      <button
        aria-label="Previous"
        onClick={() => change((i + rows.length - 1) % rows.length)}
      >
        <ChevronLeft size={15} />
      </button>
      <button
        aria-label={paused ? "Play" : "Pause"}
        onClick={() => pause(!paused)}
      >
        {paused ? <Play size={13} /> : <Pause size={13} />}
      </button>
      <button aria-label="Next" onClick={() => change((i + 1) % rows.length)}>
        <ChevronRight size={15} />
      </button>
    </aside>
  );
}
