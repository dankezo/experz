import { displayDay } from "./bulletinRows.mjs";
import { MediaFrame } from "./MediaFrame";
import { useEffect, useState, useRef, type ReactNode } from "react";
import type { Lang } from "./ui";
import { strings } from "./ui";
import {
  Languages,
  Link2,
  Check,
  BookOpen,
  ArrowUpRight,
  ArrowRight,
  PanelTopOpen,
  LoaderCircle,
} from "lucide-react";
import { SourceReader } from "./SourceReader";
import { sourcePlan } from "./source";

export type LinkSpan = { label: string; url: string };
export type Post = {
  person: string;
  date: string;
  url: string;
  platform: string;
  lang: string;
  version: string;
  key?: string;
  text?: string;
  title?: string;
  preview?: string;
  intro?: Partial<Record<Lang, string>>;
  links?: LinkSpan[];
  reader?: string;
  uri?: string;
  cid?: string;
  translations?: Partial<Record<Lang, string>>;
};
const phrases = {
  vi: [
    "Xem bài gốc",
    "Dịch trên máy",
    "Bản dịch máy",
    "Không thể tải. Mở trên nền tảng gốc.",
    "Xem trong Experz",
    "Trích đoạn",
    "Tiêu đề",
    "Dịch trang",
  ],
  fil: [
    "Ipakita ang orihinal na post",
    "Isalin sa device",
    "Salin ng makina",
    "Hindi makita rito. Buksan ang sanggunian.",
    "Basahin sa Experz",
    "Sipi",
    "Pamagat",
    "Isalin ang pahina",
  ],
  th: [
    "แสดงโพสต์ต้นฉบับ",
    "แปลบนอุปกรณ์",
    "แปลโดยเครื่อง",
    "ดูที่นี่ไม่ได้ เปิดแหล่งต้นฉบับ",
    "อ่านใน Experz",
    "ข้อความบางส่วน",
    "ชื่อเรื่อง",
    "แปลหน้าเว็บ",
  ],
  ja: [
    "元の投稿を表示",
    "端末で翻訳",
    "機械翻訳",
    "ここでは表示できません。出典を開いてください。",
    "Experz で読む",
    "抜粋",
    "タイトル",
    "ページを翻訳",
  ],
  ko: [
    "원본 게시물 보기",
    "기기에서 번역",
    "기계 번역",
    "여기에서는 볼 수 없습니다. 원본을 열어 주세요.",
    "Experz에서 읽기",
    "발췌",
    "제목",
    "페이지 번역",
  ],
  en: [
    "Show original post",
    "Translate locally",
    "Machine translation",
    "Unavailable here. Open the source.",
    "Read in Experz",
    "Excerpt",
    "Title",
    "Translate page",
  ],
  zh: [
    "查看原帖",
    "本地翻译",
    "机器翻译",
    "无法加载。请打开来源。",
    "在 Experz 阅读",
    "节选",
    "标题",
    "翻译网页",
  ],
  es: [
    "Ver publicación",
    "Traducir aquí",
    "Traducción automática",
    "No disponible. Abre el original.",
    "Leer en Experz",
    "Fragmento",
    "Título",
    "Traducir página",
  ],
  ru: [
    "Открыть публикацию",
    "Перевести здесь",
    "Машинный перевод",
    "Откройте оригинал на сайте.",
    "Читать в Experz",
    "Отрывок",
    "Заголовок",
    "Перевести страницу",
  ],
  fr: [
    "Afficher la publication",
    "Traduire ici",
    "Traduction automatique",
    "Indisponible. Ouvrez la source.",
    "Lire dans Experz",
    "Extrait",
    "Titre",
    "Traduire la page",
  ],
};
type Chunk = { text: string; href?: string };
function hrefOf(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}
function split(body: string, links: LinkSpan[] = []): Chunk[] {
  const parts: Chunk[] = [];
  let i = 0;
  const pending = links.filter((l) => l.label && hrefOf(l.url));
  for (const match of body.matchAll(/https?:\/\/[^\s<>"“”’]+/gu)) {
    const label = match[0].replace(/[…。！？,;.!?，、）)]+$/u, "");
    if (
      !pending.some(
        (l) =>
          l.label === label ||
          l.label.startsWith(label) ||
          label.startsWith(l.label),
      )
    )
      pending.push({ label, url: label });
  }
  while (i < body.length) {
    let at = body.length,
      found: LinkSpan | undefined;
    for (const link of pending) {
      const pos = body.indexOf(link.label, i);
      if (
        pos >= 0 &&
        (pos < at ||
          (pos === at && link.label.length > (found?.label.length || 0)))
      ) {
        at = pos;
        found = link;
      }
    }
    if (at > i) parts.push({ text: body.slice(i, at) });
    if (!found) break;
    parts.push({ text: found.label, href: hrefOf(found.url) });
    i = at + found.label.length;
    if (pending.filter((x) => x.label === found.label).length > 1)
      pending.splice(pending.indexOf(found), 1);
  }
  return parts;
}
async function bluesky(p: Post, signal: AbortSignal) {
  const r = await fetch(
    "https://public.api.bsky.app/xrpc/app.bsky.feed.getPosts?uris=" +
      encodeURIComponent(p.uri!),
    { signal, credentials: "omit", referrerPolicy: "no-referrer" },
  );
  if (!r.ok) throw Error();
  const a = (await r.json()).posts?.[0];
  if (
    !a ||
    a.uri !== p.uri ||
    a.author?.did !== p.uri!.split("/")[2] ||
    (p.cid && a.cid !== p.cid) ||
    !a.record?.text
  )
    throw Error();
  const raw = new TextEncoder().encode(a.record.text);
  const chunks: Chunk[] = [];
  const part = (start: number, end: number) =>
    new TextDecoder("utf-8", { fatal: true }).decode(raw.slice(start, end));
  let i = 0;
  for (const f of a.record.facets ?? []) {
    const { byteStart: s, byteEnd: e } = f.index;
    if (s < i || e <= s || e > raw.length) continue;
    const k = f.features[0];
    const href =
      k.uri ||
      (k.did
        ? "https://bsky.app/profile/" + k.did
        : k.tag
          ? "https://bsky.app/hashtag/" + encodeURIComponent(k.tag)
          : "");
    if (s > i) chunks.push({ text: part(i, s) });
    chunks.push({ text: part(s, e), href: hrefOf(href) });
    i = e;
  }
  if (i < raw.length) chunks.push({ text: part(i, raw.length) });
  const external = a.record.embed?.external;
  if (hrefOf(external?.uri))
    chunks.push(
      { text: "\n" },
      { text: external.title || external.uri, href: external.uri },
    );
  return chunks;
}

const actions = {
  vi: ["Chép liên kết", "Đã chép", "Đọc nguyên văn"],
  fil: ["Kopyahin ang link", "Nakopya", "Basahin nang buo"],
  th: ["คัดลอกลิงก์", "คัดลอกแล้ว", "อ่านฉบับเต็ม"],
  ja: ["リンクをコピー", "コピー済み", "全文を読む"],
  ko: ["링크 복사", "복사 완료", "전문 읽기"],
  en: ["Copy link", "Copied", "Read full text"],
  zh: ["复制链接", "已复制", "阅读原文"],
  fr: ["Copier le lien", "Copié", "Lire le texte intégral"],
  es: ["Copiar enlace", "Copiado", "Leer texto completo"],
  ru: ["Копировать ссылку", "Скопировано", "Читать оригинал"],
};
// Use only the public text and link nodes. Never mount third-party HTML or scripts.
async function xText(p: Post, signal: AbortSignal): Promise<Chunk[]> {
  const path = new URL(p.url).pathname.match(/^\/(\w+)\/status\/(\d+)\/?$/);
  if (!path) throw Error();
  const user = "https://x.com/" + path[1].toLowerCase();
  const canonical = user + "/status/" + path[2];
  const response = await fetch(
    "https://publish.x.com/oembed?omit_script=true&url=" +
      encodeURIComponent(canonical),
    { signal, credentials: "omit", referrerPolicy: "no-referrer" },
  );
  if (!response.ok) throw Error();
  const data = await response.json();
  if (
    data.url?.toLowerCase() !== canonical ||
    data.author_url?.toLowerCase() !== user ||
    typeof data.html !== "string"
  )
    throw Error();
  const template = document.createElement("template");
  template.innerHTML = data.html;
  const body = template.content.querySelector("blockquote.twitter-tweet > p");
  if (
    !body ||
    (body.getAttribute("lang") && body.getAttribute("lang") !== p.lang)
  )
    throw Error();
  // A repost can keep the reposter's ID and username in the envelope.
  // The signature after the paragraph identifies who actually wrote it.
  const signature = body.parentElement
    ?.querySelector(":scope > a:last-child")
    ?.getAttribute("href");
  const signer = signature
    ?.split(/[?#]/)[0]
    .replace(/^https:\/\/twitter\.com\//, "https://x.com/");
  if (signer?.toLowerCase() !== canonical) throw Error();
  const chunks: Chunk[] = [];
  for (const node of body.childNodes) {
    if (node.nodeType === Node.TEXT_NODE)
      chunks.push({ text: node.textContent || "" });
    else if (node instanceof HTMLBRElement) chunks.push({ text: "\n" });
    else if (node instanceof HTMLAnchorElement) {
      const href = hrefOf(node.getAttribute("href") || "");
      if (!href) throw Error();
      chunks.push({ text: node.textContent || href, href });
    } else throw Error();
  }
  const prose = chunks
    .filter((c) => !c.href)
    .map((c) => c.text)
    .join("")
    .trim();
  if (!prose || /(?:…|\.\.\.)$/.test(prose)) throw Error();
  return chunks;
}
type Status = "loading" | "ready" | "failed";
const showEmbed = {
  vi: "Mở bài nhúng",
  fil: "Ipakita ang naka-embed na post",
  th: "ดูโพสต์ที่ฝังไว้",
  ja: "埋め込みを表示",
  ko: "임베드 보기",
  en: "Show embed",
  zh: "展开嵌入内容",
  fr: "Afficher la publication intégrée",
  es: "Ver publicación insertada",
  ru: "Показать публикацию",
};
const closeLabel = {
  vi: "Thu gọn",
  fil: "Itiklop",
  th: "ย่อ",
  ja: "折りたたむ",
  ko: "접기",
  en: "Collapse",
  zh: "收起",
  es: "Contraer",
  ru: "Свернуть",
  fr: "Réduire",
};
const external = { target: "_blank", rel: "noreferrer" };
function Facebook({
  url,
  lang,
  onStatus,
}: {
  url: string;
  lang: Lang;
  onStatus: (s: Status) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, resize] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      resize(Math.max(350, Math.floor(entry.contentRect.width))),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="fbViewport">
      {width > 0 && (
        <MediaFrame
          onStatus={onStatus}
          lang={lang}
          url={url}
          className="nativePost"
          title="Facebook"
          src={
            "https://www.facebook.com/plugins/post.php?show_text=true&width=" +
            width +
            "&href=" +
            encodeURIComponent(url)
          }
        />
      )}
    </div>
  );
}
function embed(p: Post, lang: Lang, onStatus: (s: Status) => void) {
  const path = new URL(p.url).pathname;
  if (p.platform === "X" || p.platform === "GitHub" || p.platform === "Blog") {
    const plan = sourcePlan(p.url, lang);
    if (p.platform === "X" && plan.kind === "embed")
      return (
        <MediaFrame
          onStatus={onStatus}
          className="nativePost nativeX"
          url={p.url}
          lang={lang}
          src={plan.src}
          title={p.title || p.platform}
        />
      );
    if (plan.kind !== "external")
      return (
        <SourceReader
          url={p.url}
          lang={lang}
          title={p.title || p.platform}
          hasNotes={false}
          preferTranslation
        />
      );
  }
  if (p.platform === "YouTube") {
    const id = new URL(p.url).searchParams.get("v");
    if (id && /^[a-zA-Z0-9_-]{11}$/.test(id))
      return (
        <MediaFrame
          onStatus={onStatus}
          url={p.url}
          lang={lang}
          className="nativePost nativeVideo"
          title={p.title || p.platform}
          src={"https://www.youtube-nocookie.com/embed/" + id + "?hl=" + lang}
        />
      );
  }
  let src = "";
  if (p.platform === "Instagram" && /^\/(?:p|reel)\/[\w-]+/.test(path))
    src =
      "https://www.instagram.com" + path.replace(/\/?$/, "/embed/captioned/");
  if (p.platform === "Facebook")
    return <Facebook url={p.url} lang={lang} onStatus={onStatus} />;
  if (p.platform === "Threads" && /^\/@[\w.]+\/post\/[\w-]+/.test(path))
    src = "https://www.threads.com" + path.replace(/\/?$/, "/embed");
  return src ? (
    <MediaFrame
      onStatus={onStatus}
      url={p.url}
      lang={lang}
      title={p.platform}
      className="nativePost"
      src={src}
    />
  ) : null;
}

type TranslatorApi = {
  availability: (options: {
    sourceLanguage: string;
    targetLanguage: string;
  }) => Promise<string>;
  create: (options: {
    sourceLanguage: string;
    targetLanguage: string;
    signal: AbortSignal;
  }) => Promise<{
    translate: (s: string) => Promise<string>;
    destroy: () => void;
  }>;
};
export function Body({
  p,
  lang,
  near,
  byline,
}: {
  p: Post;
  lang: Lang;
  near: boolean;
  byline: ReactNode;
}) {
  const t = strings(lang),
    w = phrases[lang];
  const social = ["X", "Threads", "Instagram", "Facebook", "YouTube"].includes(
    p.platform,
  );
  const native = social && p.platform !== "YouTube";
  const [opened, open] = useState(native);
  const [status, statusChange] = useState<Status>("loading");
  const [original, set] = useState(false);
  const [busy, wait] = useState(false);
  const [failed, fail] = useState<"load" | "translation" | null>(null);
  const [live, show] = useState<Chunk[]>();
  const [machine, translated] = useState<Chunk[]>();
  const ref = useRef<AbortController | null>(null);
  useEffect(() => () => ref.current?.abort(), []);
  const local = (
    globalThis as typeof globalThis & { Translator?: TranslatorApi }
  ).Translator;
  const source = live ?? split(p.text || p.title || p.preview || "", p.links);
  const translatedText =
    live || (p.translations?.[lang] === p.title && !p.text)
      ? undefined
      : p.translations?.[lang];
  const translation =
    machine ?? (translatedText ? split(translatedText, p.links) : null);
  const active = !!translation && !original;
  const full = !!p.text || !!live;
  const widget = embed(p, lang, statusChange);
  const linkOnly = source.every((c) => !!c.href || !c.text.trim());
  useEffect(() => {
    const recoverX = p.platform === "X" && status === "failed";
    if (near && !full && (p.uri || recoverX)) void run(true);
  }, [near, p.url, status, full]);
  const otherLanguage = lang !== p.lang;
  const canTranslate =
    full &&
    otherLanguage &&
    !translation &&
    !linkOnly &&
    local &&
    p.lang === "en" &&
    p.platform !== "LKML" &&
    failed !== "translation";
  // Only use a previously installed on-device model automatically.
  // A model download stays behind the explicit translate action.
  useEffect(() => {
    if (!canTranslate || !local?.availability) return;
    let cancelled = false;
    local
      .availability({ sourceLanguage: p.lang, targetLanguage: lang })
      .then((value) => {
        if (
          value === "available" &&
          !cancelled &&
          !ref.current?.signal.aborted &&
          !busy
        )
          void run(false);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [live, lang, p.version, canTranslate, busy]);
  const google =
    "https://translate.google.com/translate?sl=auto&tl=" +
    (lang === "zh" ? "zh-CN" : lang === "fil" ? "tl" : lang) +
    "&u=" +
    encodeURIComponent(p.url);
  async function run(load: boolean) {
    if (busy) return;
    const task = new AbortController();
    ref.current?.abort();
    ref.current = task;
    wait(true);
    fail(null);
    try {
      if (load) {
        const chunks = await (p.platform === "X" ? xText : bluesky)(
          p,
          AbortSignal.any([task.signal, AbortSignal.timeout(10000)]),
        );
        show(chunks);
        translated(undefined);
        set(false);
        open(false);
        return;
      }
      const tr = await local!.create({
        sourceLanguage: p.lang,
        targetLanguage: lang,
        signal: task.signal,
      });
      try {
        const result = [];
        for (const chunk of source) {
          if (task.signal.aborted) return;
          const s = chunk.text;
          if (chunk.href || !s.trim()) {
            result.push(chunk);
            continue;
          }
          const lines = [];
          for (const line of s.split("\n")) {
            const translatedLine = line.trim()
              ? await tr.translate(line.trim())
              : "";
            lines.push(
              line.trim()
                ? line.replace(line.trim(), () => translatedLine)
                : line,
            );
          }
          result.push({ text: lines.join("\n") });
        }
        translated(result);
        set(false);
      } finally {
        tr.destroy();
      }
    } catch {
      if (!task.signal.aborted) fail(load ? "load" : "translation");
    } finally {
      if (!task.signal.aborted) wait(false);
    }
  }
  const showNative = native && opened && !!widget;
  const paper = !showNative || status === "failed";
  const visibleText = full || (!native && !p.uri && !!p.title);
  const label = full
    ? active
      ? machine
        ? w[2]
        : t.translated
      : t.original
    : active
      ? w[6] + " · " + t.translated
      : w[6];
  const locale = (active ? lang : p.lang).toUpperCase();
  const day = displayDay(p);
  const date = new Date(day).toLocaleDateString(lang, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const canReadLive = !full && (p.platform === "X" || !!p.uri);
  const showLocal = () => {
    open(false);
    set(false);
  };
  const nativeAction = () => {
    statusChange("loading");
    open(true);
  };
  const [copied, copy] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => copy(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(p.url);
      copy(true);
    } catch {
      window.prompt(actions[lang][0], p.url);
    }
  };
  if (p.platform === "Blog" && !full) {
    const intro = p.intro?.[lang] || p.intro?.en;
    const localTitle = p.translations?.[lang];
    const more = {
      vi: "Đọc tiếp",
      fil: "Magbasa pa",
      th: "อ่านต่อ",
      ja: "続きを読む",
      ko: "계속 읽기",
      en: "Read more",
      zh: "继续阅读",
      fr: "Lire la suite",
      ru: "Читать дальше",
      es: "Leer más",
    }[lang];
    return (
      <div className="postPaper blogCard">
        {byline}
        <a
          className="blogLead"
          href={p.reader || p.url}
          {...(!p.reader ? external : {})}
        >
          <h3 lang={localTitle ? lang : p.lang}>{localTitle || p.title}</h3>
          {intro && (
            <p lang={p.intro?.[lang] ? lang : "en"}>
              {!p.intro?.[lang] && <small>EN · </small>}
              {intro}
            </p>
          )}
          <span>
            {more}{" "}
            {p.reader ? <ArrowRight size={16} /> : <ArrowUpRight size={16} />}
          </span>
        </a>
        <div className="postFoot">
          <a href={p.url} {...external}>
            <time dateTime={day}>{date}</time>
            <ArrowUpRight size={14} />
          </a>
          <button
            onClick={copyLink}
            aria-label={copied ? actions[lang][1] : actions[lang][0]}
          >
            {copied ? <Check size={16} /> : <Link2 size={16} />}
          </button>
        </div>
      </div>
    );
  }
  const targetLanguage = paper && active ? p.lang : lang;
  const translationLabel =
    paper && active
      ? t.original + " · " + p.lang.toUpperCase()
      : translation
        ? (machine ? w[2] : t.translated) + " · " + lang.toUpperCase()
        : w[1];
  const control =
    visibleText && (translation || (!linkOnly && canTranslate)) ? (
      <button
        className="readTranslation"
        title={translationLabel}
        aria-label={translationLabel}
        disabled={busy}
        onClick={() => {
          if (showNative && status !== "failed") {
            showLocal();
            if (!translation) void run(false);
          } else if (translation) set(!original);
          else void run(false);
        }}
      >
        <Languages size={16} />
        {translation && !full ? targetLanguage.toUpperCase() : translationLabel}
      </button>
    ) : null;
  const menu = (
    <div className="postActions">
      {control}
      {canReadLive && (
        <button disabled={busy} onClick={() => run(true)}>
          <BookOpen size={15} />
          {actions[lang][2]}
        </button>
      )}
      {full && !paper && !control && (
        <button onClick={showLocal}>
          <BookOpen size={15} />
          {actions[lang][2]}
        </button>
      )}
      {native && !opened && (
        <button onClick={nativeAction}>
          <PanelTopOpen size={15} />
          {showEmbed[lang]}
        </button>
      )}
      {!social && widget && (
        <button aria-expanded={opened} onClick={() => open(!opened)}>
          <BookOpen size={15} />
          {opened
            ? closeLabel[lang]
            : p.platform === "GitHub" && p.url.includes("/pull/")
              ? {
                  vi: "Đọc PR",
                  fil: "Basahin ang PR",
                  th: "อ่าน PR",
                  ja: "PR を読む",
                  ko: "PR 읽기",
                  en: "Read PR",
                  es: "Leer PR",
                  fr: "Lire la PR",
                  zh: "阅读 PR",
                  ru: "Читать PR",
                }[lang]
              : w[0]}
        </button>
      )}
      {full &&
        otherLanguage &&
        !translation &&
        !canTranslate &&
        !linkOnly &&
        p.platform !== "LKML" && (
          <a href={google} {...external}>
            {w[7]}
            <ArrowUpRight size={14} />
          </a>
        )}
      {busy && <LoaderCircle className="spinner" size={16} />}
      {p.reader && <a href={p.reader}>{w[4]}</a>}
      {!paper && (
        <a
          className="sourceLink"
          href={p.url}
          {...external}
          aria-label={t.original + " · " + p.platform + " · " + date}
        >
          <time dateTime={day}>{date}</time>
          <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  );
  return (
    <>
      {showNative && (
        <div className={"nativeSheet " + status}>
          {status === "loading" && (
            <div className="postPending" aria-hidden="true" inert>
              {byline}
              {full ? (
                <p lang={active ? lang : p.lang}>
                  {(active ? translation! : source).map((c) => c.text).join("")}
                </p>
              ) : (
                <div className="loadingLines" />
              )}
            </div>
          )}
          {near && widget}
        </div>
      )}
      {paper && (
        <div className="postPaper">
          {byline}
          {visibleText && (
            <>
              <div className="postStamp">
                {label} · {locale}
              </div>
              <p className="postText" lang={active ? lang : p.lang} dir="auto">
                {(active ? translation! : source).map((chunk, i) =>
                  chunk.href ? (
                    <a key={i} href={chunk.href} {...external}>
                      {chunk.text}
                    </a>
                  ) : (
                    chunk.text
                  ),
                )}
              </p>
            </>
          )}
          {p.platform === "YouTube" && near && widget}
          {!social && opened && widget}
          <div className="postFoot">
            <a href={p.url} {...external}>
              <time dateTime={day}>{date}</time>
              <ArrowUpRight size={14} />
            </a>
            {menu}
            <button
              onClick={copyLink}
              title={actions[lang][0]}
              aria-label={copied ? actions[lang][1] : actions[lang][0]}
            >
              {copied ? <Check size={16} /> : <Link2 size={16} />}
            </button>
          </div>
        </div>
      )}
      {!paper && menu}
      {failed && <small role="status">{w[3]}</small>}
    </>
  );
}
