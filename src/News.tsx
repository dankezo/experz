import {
  type Bulletin,
  type Coverage,
  digest,
  newsWords,
  recentDate,
  description,
} from "./bulletin";
import { useListField, useResultLimit, usePostPosition } from "./visit";
import { PostCard, Brand, ink } from "./Posts";
import { useState, useEffect, type CSSProperties } from "react";
import { Thumbnail } from "./Sprite";
import { MediaFrame } from "./MediaFrame";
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
  contentLanguage,
  editorialLanguage,
  studyFile,
  rssFeed,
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
  fil: [
    "Mga post",
    "Mga pahayag",
    "Mga video",
    "Pinakabago",
    "Kopyahin para sa agent",
    "Nakopya",
    "Puntos sa Hacker News",
    "Panonood sa YouTube",
    "puntos",
    "panonood",
    "Buksan ang sanggunian",
    "Gamitin ang paraan",
    "Walang petsa",
    "Paano niraranggo",
    "Magkahiwalay ang ranggo ng mga piling sanggunian ayon sa pinakamataas na puntos sa Hacker News at dami ng panonood sa YouTube. Nasa tabi ng bilang ang petsa ng pagsukat.",
    "Magsimula rito",
    "Kaugnay na aral",
    "Walang sukat para sa panahong ito.",
    "Gamitin ang mga paraang ito sa aking gawain. Tukuyin ang eksaktong sipi, ipaliwanag ang mga limitasyon at sabihin kapag kulang ang ebidensiya. Huwag magpanggap na ikaw ang may-akda.",
    "90 araw",
    "1 taon",
    "Lahat ng panahon",
    "Piliin ang teksto para kopyahin",
    "Profile",
  ],
  th: [
    "โพสต์",
    "คำกล่าว",
    "วิดีโอ",
    "ใหม่ล่าสุด",
    "คัดลอกให้เอเจนต์",
    "คัดลอกแล้ว",
    "คะแนน Hacker News",
    "ยอดดู YouTube",
    "คะแนน",
    "ครั้ง",
    "เปิดแหล่งข้อมูล",
    "นำวิธีนี้ไปใช้",
    "ไม่ระบุวันที่",
    "วิธีจัดอันดับ",
    "จัดอันดับแหล่งข้อมูลที่คัดมาแยกตามคะแนนสูงสุดของโพสต์ใน Hacker News หรือยอดดูใน YouTube วันที่เก็บข้อมูลแสดงข้างตัวเลข",
    "เริ่มที่นี่",
    "บทเรียนที่เกี่ยวข้อง",
    "ยังไม่มีข้อมูลสถิติในช่วงนี้",
    "ใช้วิธีต่อไปนี้กับงานของฉัน อ้างอิงข้อความให้ตรงจุด อธิบายข้อจำกัดและแจ้งเมื่อหลักฐานไม่เพียงพอ ห้ามสวมบทบาทเป็นผู้เขียน",
    "90 วัน",
    "1 ปี",
    "ทั้งหมด",
    "เลือกข้อความนี้เพื่อคัดลอก",
    "โปรไฟล์",
  ],
  ja: [
    "投稿",
    "発言",
    "動画",
    "新着順",
    "エージェント用にコピー",
    "コピー済み",
    "Hacker News の得点",
    "YouTube の再生数",
    "ポイント",
    "回再生",
    "出典を開く",
    "この方法を試す",
    "日付不明",
    "ランキングについて",
    "選んだ資料を Hacker News の最高得点と YouTube の再生数で別々に順位付けしています。計測日は各数値の横に表示されます。",
    "ここから始める",
    "関連する学び",
    "この期間の計測データはありません。",
    "以下の方法を私の課題に当てはめてください。該当箇所を正確に示し、限界を説明し、根拠が不足している場合はそう伝えてください。著者になりすまさないでください。",
    "90日間",
    "1年間",
    "全期間",
    "選択してコピー",
    "プロフィール",
  ],
  ko: [
    "게시물",
    "발언",
    "동영상",
    "최신순",
    "에이전트용 복사",
    "복사 완료",
    "Hacker News 점수",
    "YouTube 조회수",
    "점",
    "회",
    "출처 열기",
    "이 방법 적용하기",
    "날짜 미상",
    "순위 산정 방법",
    "선별한 자료를 Hacker News 게시물의 최고 점수와 YouTube 조회수로 나눠 순위를 매깁니다. 수치 옆에 집계일이 표시됩니다.",
    "여기서 시작",
    "관련 학습",
    "이 기간에는 집계된 항목이 없습니다.",
    "다음 방법을 내 작업에 적용하세요. 정확한 출처와 해당 구간을 인용하고 한계를 설명하세요. 근거가 부족하면 그렇게 말하세요. 저자를 사칭하지 마세요.",
    "90일",
    "1년",
    "전체 기간",
    "이 문구를 선택해 복사",
    "프로필",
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
  original,
  lessons = [],
  compact = false,
}: {
  lang: Lang;
  base: string;
  person: Person;
  card?: Lesson;
  activity?: Activity;
  chapter?: Activity["study"]["chapters"][number];
  original?: { title: string; lines: string[]; route: string };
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
    const packLang = contentLanguage(lang);
    const pack = card
      ? "techniques/" + card.id + "." + packLang + ".md"
      : "people/" + person.id + "/context." + packLang + ".md";
    const lines = [
      w.prompt,
      "EXPERZ · " + person.name + " · " + packLang.toUpperCase(),
      t.disclaimer,
    ];
    if (original) lines.push(...original.lines, link(original.route));
    if (activity)
      lines.push(
        activity.title +
          " · " +
          (activity.date || w.undated) +
          " · v" +
          activity.version,
        activity.note,
        "[Experz · " +
          editorialLanguage(lang).toUpperCase() +
          "] " +
          (activity.study.guide || [])
            .map(
              ([title, body]) =>
                title.replace(/^\?/, "") +
                "\n" +
                body.replaceAll("](#read/", "](" + link("#read/")),
            )
            .join("\n\n"),
        activity.url + " · " + activity.locator,
        link(studyFile(activity.id, lang)),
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
    else if (!activity && !original)
      lines.push(
        person.bio,
        link(
          "people/" +
            person.id +
            (lang === "vi" ? "/profile.json" : "/profile.en.json"),
        ),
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
    if (!original)
      lines.push(
        link(
          activity?.lesson
            ? "techniques/" + activity.lesson + "." + packLang + ".md"
            : pack,
        ),
        link(
          "people/" +
            person.id +
            (lang === "vi" ? "/activity.json" : "/activity.en.json"),
        ),
        link(
          "people/" +
            person.id +
            (lang === "vi" ? "/profile.json" : "/profile.en.json"),
        ),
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
          label +
          " · " +
          (card?.title || activity?.title || original?.title || person.name)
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
  bulletin: Bulletin;
  lang: Lang;
  base: string;
  experts: Person[];
  items: Activity[];
};
const icon = { post: Newspaper, talk: Quote, video: Play };
const depthLabel = (lang: Lang, n: number) =>
  ({
    vi: "Ghi chú theo mốc",
    fil: "Tala sa bawat bahagi",
    th: "บันทึกตามเวลา",
    ja: "時間別メモ",
    ko: "구간별 노트",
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
  profile = false,
  hits = [],
}: {
  item: Activity;
  lang: Lang;
  base: string;
  expert: Person;
  rank?: number;
  feature?: boolean;
  profile?: boolean;
  hits?: Activity["study"]["chapters"];
}) {
  const hit = hits.length === 1 ? hits[0] : undefined;
  const href = "#read/" + item.id + (hit ? "/" + hit.time : "");
  const action = (
    <CopyAgent
      lang={lang}
      base={base}
      person={expert}
      activity={item}
      chapter={hit}
      compact
    />
  );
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
          {!profile && <a href={"#person/" + item.person}>{expert.name}</a>}
          <time>{item.date ? dateText(item.date, lang) : w.undated}</time>
          {profile && action}
        </div>
        <a className="headline" href={href}>
          <h3 title={item.title}>
            {lang === "vi" ? item.headline : item.title}
          </h3>
          <ChevronRight size={16} />
        </a>
        <p lang={contentLanguage(lang)}>
          {lang !== contentLanguage(lang) && <span>EN · </span>}
          {item.note}
        </p>
        {(!profile || stat || item.study.chapters.length > 0) && (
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
            {!feature && (!profile || item.study.chapters.length > 0) && (
              <span>
                {item.study.chapters.length
                  ? depthLabel(lang, item.study.chapters.length)
                  : item.locator}
              </span>
            )}
          </div>
        )}
        {!!hits.length && (
          <div className="chapterResults" lang={editorialLanguage(lang)}>
            {hits.map((c) => (
              <a key={c.time} href={"#read/" + item.id + "/" + c.time}>
                <b>{clock(c.time)}</b>
                <span>{c.title}</span>
              </a>
            ))}
          </div>
        )}
        {!profile && (
          <div className="storyActions">
            <a href={href}>
              {strings(lang).read}
              <ChevronRight size={15} />
            </a>
            {action}
          </div>
        )}
      </div>
    </article>
  );
}
export function ranked(
  items: Activity[],
  channel: string,
  days: number,
  today: string,
) {
  const score = (x: Activity) => x.metrics?.points ?? x.metrics?.views ?? 0;
  const results = items.filter(
    (a) =>
      (a.date ? recentDate(a.date, days, today) : !days) &&
      (channel === "all" || a.metrics?.site === channel),
  );
  return channel === "all"
    ? results
    : results.sort((a, b) => score(b) - score(a));
}
export const coverageLabels = {
  vi: [
    "Báo chí",
    "Viết về",
    "Phỏng vấn",
    "Thảo luận",
    "Bài gốc",
    "Có tương tác",
    "Tất cả nguồn",
  ],
  en: [
    "Coverage",
    "About",
    "Interview",
    "Discussion",
    "Original",
    "With metrics",
    "All sources",
  ],
  zh: ["媒体报道", "关于", "访谈", "讨论", "原文", "互动数据", "全部来源"],
  fr: [
    "Presse",
    "À propos de",
    "Entretien",
    "Discussion",
    "Original",
    "Avec statistiques",
    "Toutes les sources",
  ],
  es: [
    "Prensa",
    "Sobre",
    "Entrevista",
    "Debate",
    "Original",
    "Con métricas",
    "Todas las fuentes",
  ],
  ru: [
    "СМИ",
    "О ком",
    "Интервью",
    "Обсуждение",
    "Оригинал",
    "С метриками",
    "Все источники",
  ],
  ja: [
    "報道",
    "対象",
    "取材",
    "議論",
    "原文",
    "反応データあり",
    "すべての情報源",
  ],
  ko: ["보도", "인물", "인터뷰", "토론", "원문", "반응 수 포함", "모든 출처"],
  fil: [
    "Balita",
    "Tungkol kay",
    "Panayam",
    "Talakayan",
    "Orihinal",
    "May datos",
    "Lahat ng pinagmulan",
  ],
  th: ["ข่าว", "เกี่ยวกับ", "สัมภาษณ์", "การสนทนา", "ต้นฉบับ", "มีสถิติ", "ทุกแหล่ง"],
};
function PressCard({
  p,
  expert,
  lang,
}: {
  p: Coverage;
  expert: Person;
  lang: Lang;
}) {
  const l = coverageLabels[lang],
    m = p.metric,
    fmt = new Intl.NumberFormat(lang);
  const [playing, setPlaying] = useState(false);
  const video = m?.site === "YouTube" && new URL(p.url).searchParams.get("v");
  const label =
    p.type === "interview" ? l[2] : p.type === "discussion" ? l[3] : l[1];
  return (
    <article className="pressStory">
      <div className="pressByline">
        <a href={p.url} target="_blank" rel="noreferrer">
          <Newspaper size={17} />
          {p.publisher}
        </a>
        <time dateTime={p.date}>{dateText(p.date, lang)}</time>
      </div>
      <a
        href={p.url}
        className="pressLead"
        target="_blank"
        rel="noreferrer"
        lang={editorialLanguage(lang)}
      >
        <h3>
          {editorialLanguage(lang) !== lang && <small>EN · </small>}
          {lang === "vi" ? p.vi : p.en} <ArrowUpRight size={17} />
        </h3>
        <p>{lang === "vi" ? p.detailVI : p.detail}</p>
      </a>
      <div className="pressContext">
        <a href={"#person/" + p.person}>
          {label} · {expert.name}
        </a>
        {video && (
          <button
            type="button"
            aria-expanded={playing}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <ChevronLeft size={16} /> : <Play size={16} />} YouTube
          </button>
        )}
        {p.original && (
          <a href={p.original} target="_blank" rel="noreferrer">
            {l[4]} <ArrowUpRight size={14} />
          </a>
        )}
      </div>
      {video && playing && (
        <MediaFrame
          key={video}
          className="video"
          lang={lang}
          url={p.url}
          src={"https://www.youtube-nocookie.com/embed/" + video + "?start=0"}
          title={lang === "vi" ? p.vi : p.en}
        />
      )}
      {m && (
        <a
          className="pressMetric"
          href={m.reference}
          target="_blank"
          rel="noreferrer"
        >
          {m.site === "HN" ? (
            <>
              <Flame size={15} /> HN · {fmt.format(m.points!)} pts{" "}
              <MessageSquareText size={14} aria-label="Comments" />{" "}
              {fmt.format(m.comments!)}
            </>
          ) : (
            <>
              <Eye size={15} />
              YouTube · {fmt.format(m.views!)}
            </>
          )}
          <time dateTime={m.measured}>{dateText(m.measured, lang)}</time>
          <ArrowUpRight size={14} />
        </a>
      )}
    </article>
  );
}
function highlights(bulletin: Bulletin, items: Activity[]) {
  if (bulletin.pending) return [];
  const authors = new Set<string>();
  return digest(bulletin, items, true)
    .filter(
      (a) =>
        recentDate(a.date, 30, bulletin.today) &&
        !authors.has(a.person) &&
        authors.add(a.person),
    )
    .slice(0, 16);
}
export function News({
  lang,
  items,
  base,
  experts,
  bulletin,
  preview = false,
  focus,
}: { preview?: boolean; focus?: string } & FeedProps) {
  const w = words(lang),
    t = strings(lang),
    copy = newsWords[lang];
  const subject = experts.find((p) => focus === "press/" + p.id)?.id;
  const [channel, setChannel] = useListField<string>(
    "channel",
    subject ? "press" : "feed",
  );
  const [days, setDays] = useListField<number>("days", subject ? 365 : 30);
  const [pid, setPid] = useListField("author", subject || "");
  const [network, setNetwork] = useListField("platform", "");
  const [limit, show] = useResultLimit(
    12,
    JSON.stringify([days, channel, pid, network]),
  );
  const find = (item: { person: string }) =>
    experts.find((p) => p.id === item.person)!;
  const pressOnly = channel === "press";
  const feed = channel === "feed" || pressOnly;
  const sourceLabels = coverageLabels[lang];
  const all = digest(bulletin, items, true).filter((a) => find(a));
  const featured = all.find((a) => a.href === "#news/" + focus);
  const rankBy =
    network === "rankHN" ? "points" : network === "rankYT" ? "views" : null;
  const rows = all.filter(
    (a) =>
      (!pid || pid === a.person) &&
      (!pressOnly || a.press) &&
      (!network ||
        (rankBy
          ? a.press?.metric?.[rankBy] != null
          : network === "metrics"
            ? a.press?.metric || a.story?.metrics
            : (a.post?.platform || a.press?.publisher) === network)),
  );
  if (rankBy)
    rows.sort((a, b) => b.press!.metric![rankBy]! - a.press!.metric![rankBy]!);
  const stream = rows.filter((a) => recentDate(a.date, days, bulletin.today));
  const list = ranked(
    items.filter((x) => !pid || pid === x.person),
    channel,
    days,
    bulletin.today,
  );
  const platforms = [
    ...new Set(
      all.flatMap((a) =>
        a.press
          ? [a.press.publisher]
          : !pressOnly && a.post
            ? [a.post.platform]
            : [],
      ),
    ),
  ].sort();
  usePostPosition(!preview && !bulletin.pending);
  if (preview) {
    const top = highlights(bulletin, items).slice(0, 4);
    if (!top.length) return null;
    return (
      <section className="frontNews">
        <div className="sectionTitle">
          <h2>
            <Newspaper size={22} />
            {t.feed}
          </h2>
          <a href="#news">
            {t.seeAll}
            <ArrowRight size={16} />
          </a>
        </div>
        <div className="frontBulletin">
          {top[0].press ? (
            <PressCard p={top[0].press} lang={lang} expert={find(top[0])} />
          ) : top[0].post ? (
            <PostCard
              base={base}
              p={top[0].post}
              person={find(top[0])}
              lang={lang}
            />
          ) : (
            <Story
              item={top[0].story!}
              expert={find(top[0])}
              lang={lang}
              base={base}
              feature
            />
          )}
          <div className="dispatchGrid">
            {top.slice(1).map((a) => (
              <a
                key={a.href}
                className="dispatchCard"
                href={a.href}
                style={ink(a.post?.platform || "Blog")}
              >
                <div>
                  <img
                    src={base + "art/" + a.person + ".webp"}
                    alt=""
                    width="38"
                    height="38"
                  />
                  <b>{find(a).name}</b>
                  <Brand name={a.post?.platform || "Blog"} />
                </div>
                <strong>{description(a, lang)}</strong>
                <small>
                  {a.press?.publisher || a.post?.platform || w[a.story!.kind]} ·{" "}
                  <time>{dateText(a.date, lang)}</time>
                  <ArrowRight size={15} />
                </small>
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  }
  function choose(name: string) {
    setChannel(name);
    setDays(name === "feed" || name === "press" ? 30 : 90);
    setNetwork("");
  }
  const fallback = bulletin.error ? (
    <div className="postMessage" role="alert">
      {copy[6]}
      <button onClick={bulletin.reload}>{copy[5]}</button>
    </div>
  ) : bulletin.pending ? (
    <div className="postLoading" aria-busy="true" />
  ) : null;
  if (focus && /^[0-9a-f]{12}$/.test(focus)) {
    return (
      <section className="singlePost">
        <a className="back" href="#news">
          <ChevronLeft size={18} />
          {t.feed}
        </a>
        {fallback ??
          (featured?.press ? (
            <PressCard p={featured.press} lang={lang} expert={find(featured)} />
          ) : featured?.post ? (
            <PostCard
              p={featured.post}
              lang={lang}
              person={find(featured)}
              base={base}
            />
          ) : (
            <div className="nothing">{t.noResults}</div>
          ))}
      </section>
    );
  }
  return (
    <section className={feed ? "feedScreen" : "rankingScreen"}>
      <div className="sectionTitle">
        <h1>{t.news}</h1>
        <a href={base + rssFeed(feed ? "bulletin" : "activity", lang)}>
          RSS <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="rankFilters">
        <div className="pills">
          {[
            ["feed", t.feed],
            ["press", sourceLabels[0]],
            ["HN", "Hacker News"],
            ["YouTube", "YouTube"],
            ["all", copy[8]],
          ].map(([k, v]) => (
            <button
              key={k}
              aria-pressed={k === channel}
              className={channel === k ? "selected" : ""}
              onClick={() => choose(k)}
            >
              {k === "press" ? (
                <MessageSquareText size={16} />
              ) : k === "feed" ? (
                <Newspaper size={16} />
              ) : k === "all" ? (
                <CalendarDays size={16} />
              ) : k === "HN" ? (
                <Flame size={16} />
              ) : (
                <Brand name={k} />
              )}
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
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            aria-label={w.fresh}
            value={days}
            onChange={(e) => setDays(+e.target.value)}
          >
            {[7, 30, 90].map((n) => (
              <option key={n} value={n}>
                {n} {copy[7]}
              </option>
            ))}
            <option value={365}>{w.year}</option>
            {!feed && <option value={0}>{w.ever}</option>}
          </select>
          {feed && (
            <select
              value={network}
              aria-label={sourceLabels[6]}
              onChange={(e) => setNetwork(e.target.value)}
            >
              <option value="">{sourceLabels[6]}</option>
              <option value="metrics">{sourceLabels[5]}</option>
              {pressOnly && (
                <>
                  <option value="rankHN">HN · {w.points} ↓</option>
                  <option value="rankYT">YouTube · {w.views} ↓</option>
                </>
              )}
              {platforms.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          )}
        </div>
      </div>
      {feed ? (
        (fallback ?? (
          <div className="newsroom">
            <div className="dailyFeed">
              <div
                className="feedSummary"
                role="status"
                hidden={!!stream.length}
              >
                {!stream.length && rows[0] && (
                  <span>
                    {copy[1]} · <b>{dateText(rows[0].date, lang)}</b>
                  </span>
                )}
                {!stream.length && <span>{copy[4]}</span>}
              </div>
              {!stream.length && (
                <div className="nothing">
                  {copy[2]}
                  <button
                    onClick={() => {
                      setPid("");
                      setNetwork("");
                      setDays(365);
                    }}
                  >
                    {t.reset}
                  </button>
                </div>
              )}
              {stream.slice(0, limit).map((a, i) => (
                <div key={network + pid + a.href}>
                  {!pressOnly && stream[i - 1]?.date !== a.date && (
                    <h2 className="dayLabel">
                      <time dateTime={a.date}>{dateText(a.date, lang)}</time>
                    </h2>
                  )}
                  {a.press ? (
                    <PressCard p={a.press} lang={lang} expert={find(a)} />
                  ) : a.post ? (
                    <PostCard
                      p={a.post}
                      lang={lang}
                      person={find(a)}
                      base={base}
                    />
                  ) : (
                    <Story
                      item={a.story!}
                      lang={lang}
                      base={base}
                      expert={find(a)}
                    />
                  )}
                </div>
              ))}
              {stream.length > limit && (
                <button className="loadMore" onClick={() => show(limit + 12)}>
                  {copy[3]} · {stream.length - limit}
                </button>
              )}
            </div>
            <aside className="latestByAuthor">
              <h2>{copy[1]}</h2>
              {!pressOnly && <p>{copy[4]}</p>}
              {experts
                .map((p) => ({
                  p,
                  last: all.find(
                    (a) => a.person === p.id && (!pressOnly || !!a.press),
                  ),
                }))
                .filter(({ last }) => !pressOnly || last)
                .sort((a, b) =>
                  (b.last?.date || "").localeCompare(a.last?.date || ""),
                )
                .map(({ p, last }) => (
                  <button
                    key={p.id}
                    aria-pressed={pid === p.id}
                    onClick={() => {
                      setPid(pid === p.id ? "" : p.id);
                      setDays(365);
                      setNetwork("");
                    }}
                  >
                    <img
                      loading="lazy"
                      width="32"
                      height="32"
                      alt=""
                      src={base + "art/" + p.id + ".webp"}
                    />
                    <b>{p.name}</b>
                    <time>{last ? dateText(last.date, lang) : "—"}</time>
                  </button>
                ))}
            </aside>
          </div>
        ))
      ) : (
        <>
          {channel !== "all" && (
            <details className="method">
              <summary>{w.how}</summary>
              <p>{w.method}</p>
            </details>
          )}
          {!list.length && (
            <div className="nothing">
              {w.empty}
              <button onClick={() => setDays(0)}>{w.ever}</button>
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
        </>
      )}
    </section>
  );
}
export function Ticker({ items, experts, lang, bulletin }: FeedProps) {
  const [i, change] = useState(0),
    [paused, pause] = useState(false),
    [reading, hold] = useState(false);
  const rows = highlights(bulletin, items);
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
  const item = rows[i] || rows[0];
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
      <a href="#news" className="badge">
        <i />
        {strings(lang).feed}
      </a>
      <a
        className="dispatch"
        key={item.href}
        style={{ "--accent": accent[item.person] } as CSSProperties}
        href={item.href}
      >
        <b>{author.name}</b>
        <span>{description(item, lang)}</span>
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
