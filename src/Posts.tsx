import { useListField, usePostPosition, useResultLimit } from "./visit";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  Archive,
  ChevronDown,
  Newspaper,
  RotateCw,
  CalendarDays,
  Mail,
} from "lucide-react";
import { Body, type Post } from "./PostBody";
import { strings, type Lang, type Person } from "./ui";
import { cutoff } from "./postDate.mjs";

const labels = {
  vi: [
    "12 tháng qua",
    "Kho lưu trữ",
    "Tải thêm",
    "Chưa có bài đã xác minh trong 12 tháng qua.",
    "Không tải được bài.",
    "Thử lại",
  ],
  fil: [
    "Nakaraang taon",
    "Arkibo",
    "Magpakita pa",
    "Walang beripikadong post sa nakaraang taon.",
    "Hindi ma-load ang mga post.",
    "Subukan muli",
  ],
  th: [
    "12 เดือนที่ผ่านมา",
    "คลังโพสต์",
    "ดูเพิ่ม",
    "ไม่มีโพสต์ที่ยืนยันแล้วในรอบปีที่ผ่านมา",
    "โหลดโพสต์ไม่ได้",
    "ลองอีกครั้ง",
  ],
  ja: [
    "過去1年",
    "アーカイブ",
    "もっと見る",
    "過去1年間に確認済みの投稿はありません。",
    "投稿を読み込めませんでした。",
    "再試行",
  ],
  ko: [
    "지난 1년",
    "보관함",
    "더 보기",
    "지난 1년 동안 확인된 게시물이 없습니다.",
    "게시물을 불러올 수 없습니다.",
    "다시 시도",
  ],
  en: [
    "Past year",
    "Archive",
    "Load more",
    "No verified posts in the past year.",
    "Could not load posts.",
    "Retry",
  ],
  zh: [
    "过去一年",
    "往年归档",
    "加载更多",
    "过去一年暂无已核实的帖子。",
    "加载失败。",
    "重试",
  ],
  es: [
    "Últimos 12 meses",
    "Archivo",
    "Ver más",
    "No hay publicaciones verificadas en los últimos 12 meses.",
    "Error al cargar.",
    "Reintentar",
  ],
  fr: [
    "12 derniers mois",
    "Archives",
    "Voir plus",
    "Aucune publication vérifiée ces 12 derniers mois.",
    "Chargement impossible.",
    "Réessayer",
  ],
  ru: [
    "За год",
    "Архив",
    "Показать ещё",
    "За год нет подтверждённых публикаций.",
    "Ошибка загрузки.",
    "Повторить",
  ],
};

const colors: Record<string, string> = {
  X: "#edf3ff",
  Facebook: "#7cabff",
  Instagram: "#ff97bc",
  Threads: "#ffd8cd",
  Bluesky: "#6ac7ff",
  GitHub: "#c5b5ff",
  LinkedIn: "#82c6ff",
  Blog: "#ffc683",
};
export function Brand({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    YouTube: (
      <path
        fillRule="evenodd"
        d="M4 4h16q4 0 4 8t-4 8H4q-4 0-4-8t4-8Zm5 4v8l7-4Z"
      />
    ),
    X: (
      <path
        d="M2 2h6.2l5 6.7L19 2h2.4l-7 8.2L22.8 22h-6.4l-5.6-7.7L4.1 22H1.6l8-9.2ZM5.4 3.8l12 16.4h2L7.3 3.8Z"
        fillRule="evenodd"
      />
    ),
    Threads: (
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.2"
        d="M20 8Q18.8 2 12 2C.5 2 .7 22 12 22c10 0 12.5-11 1.3-11-7 0-6.6 6-.9 6 5.2 0 5.6-10-.2-10q-2.5 0-3.8 1.9"
      />
    ),
    Facebook: (
      <path d="M15 23V13h3.6l.6-4H15V6.6c0-1.1.3-2.1 2-2.1h2.5V1A34 34 0 0016 .8c-3.7 0-5.6 2.1-5.6 5.6V9H7v4h3.4v10Z" />
    ),
    Instagram: (
      <g fill="none" stroke="currentColor" strokeWidth="2.2">
        <rect x="2" y="2" width="20" height="20" rx="6" />
        <circle cx="12" cy="12" r="4.6" />
        <circle cx="17.9" cy="6" r=".5" />
      </g>
    ),
    Bluesky: (
      <path d="M5 4c3 2 6 6 7 8 1-2 4-6 7-8 4-3 4 0 4 2s-.5 6-2 7c-1 .7-3 1-5 .6 8 2.4 1 10-1.5 7-1-1-2-3-2.5-5-.5 2-1.5 4-2.5 5C7 24 0 16 8 13.6 6 14 4 13.7 3 13 1.5 12 1 8 1 6S1 1 5 4Z" />
    ),
    GitHub: (
      <path d="M12 1a11 11 0 0 0-3.5 21.4c.6.1.8-.3.8-.6v-2c-3 .7-3.7-1.3-3.7-1.3-.5-1.3-1.2-1.6-1.2-1.6-1-.7 0-.7 0-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.8 2.7 1.3 3.3 1 .1-.7.4-1.2.7-1.4-2.5-.3-5.1-1.3-5.1-5.5 0-1.2.5-2.2 1.2-3-.1-.3-.5-1.5.1-3 0 0 .9-.3 3.1 1a11 11 0 0 1 5.5 0c2.1-1.4 3-1 3-1 .6 1.5.2 2.7.1 3 .8.8 1.2 1.8 1.2 3 0 4.2-2.6 5.2-5.1 5.5.4.3.8 1 .8 2.1v2.8c0 .3.2.7.8.6A11 11 0 0 0 12 1Z" />
    ),
  };
  if (name === "LKML") return <Mail size={17} />;
  return paths[name] ? (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      {paths[name]}
    </svg>
  ) : (
    <Newspaper size={17} />
  );
}
export const ink = (platform: string) =>
  ({ "--brand": colors[platform] ?? "#abc3ef" }) as CSSProperties;
type Feed = {
  person: string;
  version: string;
  items: Post[];
  archive?: Record<string, number>;
};
export function Posts({
  person,
  base,
  lang,
  query,
  search,
  match,
}: {
  person: Person;
  base: string;
  lang: Lang;
  query: string;
  search: ReactNode;
  match: (q: string, fields: string[]) => boolean;
}) {
  const [data, save] = useState<Record<string, Feed>>({});
  const [part, select] = useListField("part", "index");
  const [network, filter] = useListField("network", "");
  const [error, setError] = useState(false);
  const [retry, refresh] = useState(0);
  const [stale, resync] = useState(false);
  const [limit, show] = useResultLimit(
    10,
    JSON.stringify([query, part, network]),
  );
  const [day, tick] = useState(() => new Date().toISOString().slice(0, 10));
  const t = strings(lang),
    w = labels[lang],
    current = data.index;
  const first = cutoff(day);
  const recent = (current?.items || []).filter(
    (p) => p.date <= day && p.date >= first,
  );
  const old = (current?.items || []).filter((p) => p.date < first);
  const history = { ...current?.archive };
  for (const p of old) {
    const year = p.date.slice(0, 4);
    history[year] = (history[year] || 0) + 1;
  }
  const years = Object.keys(history).sort().reverse();
  const key = part === "index" || current?.archive?.[part] ? part : "index";
  const active = data[key];
  useEffect(() => {
    const h = setInterval(
      () => tick(new Date().toISOString().slice(0, 10)),
      60000,
    );
    return () => clearInterval(h);
  }, []);
  useEffect(() => {
    setError(false);
    if (active) return;
    const ctrl = new AbortController();
    fetch(base + "posts/" + person.id + "/" + key + ".json", {
      cache: retry || stale ? "reload" : "default",
      signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(15000)]),
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const feed: Feed = await r.json();
        if (
          feed.person !== person.id ||
          !Array.isArray(feed.items) ||
          feed.items.some((r) => r.person !== person.id)
        )
          throw Error();
        if (ctrl.signal.aborted) return;
        if (key !== "index" && feed.version !== current?.version) {
          if (stale) throw Error();
          resync(true);
          save({});
          return;
        }
        save((v) => ({ ...v, [key]: feed }));
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setError(true);
      });
    return () => ctrl.abort();
  }, [base, person.id, key, active, retry, stale, current?.version]);
  usePostPosition(!!active);
  const rows =
    part === "index"
      ? recent
      : [
          ...old.filter((p) => p.date.startsWith(part)),
          ...(data[part]?.items ?? []).filter((p) => p.date < first),
        ];
  const platforms = [...new Set(rows.map((p) => p.platform))].sort(
    (a, b) => Number(a === "Blog") - Number(b === "Blog"),
  );
  const hits = rows.filter(
    (p) =>
      (!network || network === p.platform) &&
      match(query, [
        p.platform,
        p.text || p.title || p.preview || "",
        p.url,
        ...Object.values(p.translations || {}),
      ]),
  );
  function choose(value: string) {
    filter("");
    select(value);
    setError(false);
  }
  const historyPicker = years.length > 0 && (
    <label className={"olderPosts" + (part !== "index" ? " selected" : "")}>
      <Archive size={16} />
      {part === "index" ? w[1] : part}
      <ChevronDown size={14} />
      <select
        aria-label={w[1]}
        value={part}
        onChange={(e) => choose(e.currentTarget.value)}
      >
        <option value="index">
          {w[0]} ({recent.length})
        </option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year} ({history[year]})
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="postFeed">
      <div className="postControls">
        <div className="postTools">
          {search}
          {historyPicker}
        </div>
        {current && (
          <div className="postFilters">
            <button
              className="postPeriod"
              aria-pressed={part === "index"}
              disabled={part === "index"}
              onClick={() => choose("index")}
            >
              <CalendarDays size={15} />
              {w[0]}
            </button>
            {platforms.length > 0 &&
              ["", ...platforms].map((name) => (
                <button
                  key={name}
                  style={ink(name)}
                  onClick={() => filter(name)}
                  aria-pressed={network === name}
                >
                  {name && <Brand name={name} />}
                  {name || t.all}{" "}
                  <span>
                    {name
                      ? rows.filter((p) => p.platform === name).length
                      : rows.length}
                  </span>
                </button>
              ))}
          </div>
        )}
      </div>
      {active && (query.trim() || network) && (
        <small className="postHitCount" role="status">
          {t.feed} · {hits.length} / {rows.length}
        </small>
      )}
      {error ? (
        <div className="postMessage" role="alert">
          {w[4]}
          <button
            onClick={() => {
              resync(false);
              refresh((v) => v + 1);
            }}
          >
            <RotateCw size={16} />
            {w[5]}
          </button>
        </div>
      ) : !active ? (
        <div className="postLoading" role="status" aria-busy="true" />
      ) : !hits.length ? (
        <div className="postMessage">
          {part === "index" && !rows.length ? w[3] : t.noResults}
          {part === "index" && !rows.length && years.length > 0 && (
            <button onClick={() => choose(years[0])}>
              <Archive size={15} />
              {w[1]} · {years[0]}
            </button>
          )}
          {!rows.length && (
            <div className="postAccounts">
              {person.links.slice(0, 4).map((link) => (
                <a
                  href={link.url}
                  key={link.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {new URL(link.url).hostname.replace(/^www\./, "")}
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {hits.slice(0, limit).map((p) => (
            <PostCard
              key={network + p.url}
              p={p}
              lang={lang}
              person={person}
              base={base}
            />
          ))}
          {hits.length > limit ? (
            <button className="loadMore" onClick={() => show(limit + 20)}>
              {w[2]} · {hits.length - limit}
              <ChevronDown size={14} />
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}

export function PostCard({
  p,
  lang,
  person,
  base,
}: {
  p: Post;
  lang: Lang;
  person: Person;
  base: string;
}) {
  const t = strings(lang);
  const host = new URL(p.url),
    parts = host.pathname.split("/");
  const handle =
    p.platform === "X"
      ? "@" + parts[1]
      : p.platform === "Bluesky"
        ? "@" + parts[2]
        : p.platform === "Threads"
          ? parts[1]
          : p.platform === "GitHub" && parts[3] === "pull"
            ? parts.slice(1, 3).join("/") + " #" + parts[4]
            : p.platform === "Blog"
              ? host.hostname.replace(/^www\./, "")
              : p.platform;
  const ref = useRef<HTMLElement>(null);
  const [near, activate] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (!("IntersectionObserver" in window)) {
      activate(true);
      return;
    }
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          activate(true);
          watch.disconnect();
        }
      },
      { rootMargin: "480px 0px" },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [near]);
  const byline = (
    <div className="postByline">
      <a className="postAuthor" href={"#person/" + person.id + "/10"}>
        <img
          src={base + "art/" + person.id + ".webp"}
          alt=""
          width="46"
          height="46"
          loading="lazy"
        />
        <span>
          <b>{person.name}</b>
          <small>{handle}</small>
        </span>
      </a>
      <a
        className="postPlatform"
        href={p.url}
        target="_blank"
        rel="noreferrer"
        aria-label={t.original + " · " + p.platform}
      >
        <Brand name={p.platform} />
      </a>
    </div>
  );
  return (
    <article
      ref={ref}
      className="postCard"
      data-platform={p.platform}
      data-version={p.version}
      style={ink(p.platform)}
    >
      <Body
        key={p.version + lang}
        p={p}
        lang={lang}
        byline={byline}
        near={near}
      />
    </article>
  );
}
