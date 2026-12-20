import { useEffect, useState, useRef } from "react";
import type { Lang } from "./ui";
import { strings } from "./ui";
import {
  Languages,
  ArrowUpRight,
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
  text?: string;
  title?: string;
  preview?: string;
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

const topic = {
  vi: "Chủ đề",
  en: "Topic",
  zh: "主题",
  fr: "Sujet",
  es: "Tema",
  ru: "Тема",
};
const showEmbed = {
  vi: "Mở bài nhúng",
  en: "Show embed",
  zh: "展开嵌入内容",
  fr: "Afficher la publication intégrée",
  es: "Ver publicación insertada",
  ru: "Показать публикацию",
};
const closeLabel = {
  vi: "Thu gọn",
  en: "Collapse",
  zh: "收起",
  es: "Contraer",
  ru: "Свернуть",
  fr: "Réduire",
};
const external = { target: "_blank", rel: "noreferrer" };
function Tweet({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.origin !== "https://platform.twitter.com" ||
        !ref.current ||
        event.source !== ref.current.contentWindow
      )
        return;
      const data = event.data?.["twttr.embed"];
      const h = data?.params?.[0]?.height;
      if (data?.method === "twttr.private.resize" && Number.isFinite(h))
        setHeight(Math.min(1600, Math.max(180, h)));
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  return (
    <iframe
      ref={ref}
      className="nativePost nativeX"
      style={{ height }}
      src={src}
      title={title}
      referrerPolicy="no-referrer"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
    />
  );
}
function Facebook({ url }: { url: string }) {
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
        <iframe
          className="nativePost"
          title="Facebook"
          src={
            "https://www.facebook.com/plugins/post.php?show_text=true&width=" +
            width +
            "&href=" +
            encodeURIComponent(url)
          }
          referrerPolicy="no-referrer"
        />
      )}
    </div>
  );
}
function embed(p: Post, lang: Lang) {
  const path = new URL(p.url).pathname;
  if (p.platform === "X" || p.platform === "GitHub" || p.platform === "Blog") {
    const plan = sourcePlan(p.url, lang);
    if (p.platform === "X" && plan.kind === "embed")
      return <Tweet src={plan.src} title={p.title || p.platform} />;
    if (plan.kind !== "external")
      return (
        <SourceReader
          url={p.url}
          lang={lang}
          title={p.title || p.platform}
          hasNotes={false}
        />
      );
  }
  let src = "";
  if (p.platform === "Instagram" && /^\/(?:p|reel)\/[\w-]+/.test(path))
    src =
      "https://www.instagram.com" + path.replace(/\/?$/, "/embed/captioned/");
  if (p.platform === "Facebook") return <Facebook url={p.url} />;
  if (p.platform === "Threads" && /^\/@[\w.]+\/post\/[\w-]+/.test(path))
    src = "https://www.threads.com" + path.replace(/\/?$/, "/embed");
  return src ? (
    <iframe
      title={p.platform}
      className="nativePost"
      src={src}
      referrerPolicy="no-referrer"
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
export function Body({ p, lang }: { p: Post; lang: Lang }) {
  const t = strings(lang),
    w = phrases[lang];
  const [opened, open] = useState(false);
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
  const source = live ?? split(p.text || p.preview || p.title || "", p.links);
  const translatedText = live ? undefined : p.translations?.[lang];
  const translation =
    machine ?? (translatedText ? split(translatedText, p.links) : null);
  const active = !!translation && !original;
  const full = !!p.text || !!live;
  const widget = embed(p, lang);
  const canExpand =
    (!!widget &&
      (!full || !!p.links?.some((l) => l.label.includes("pic.twitter.com")))) ||
    (!!p.uri && !p.text);
  const linkOnly = source.every((c) => !!c.href || !c.text.trim());
  function togglePost() {
    if (live) {
      open(false);
      show(undefined);
      translated(undefined);
      set(false);
      fail(null);
    } else if (p.uri) void run(true);
    else open(!opened);
  }
  const otherLanguage = lang !== p.lang;
  const canTranslate =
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
    (lang === "zh" ? "zh-CN" : lang) +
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
        const chunks = await bluesky(
          p,
          AbortSignal.any([task.signal, AbortSignal.timeout(10000)]),
        );
        show(chunks);
        translated(undefined);
        set(false);
        open(true);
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
  const label = [
    !full &&
      (p.preview
        ? w[5]
        : p.reader || p.platform === "LKML"
          ? w[6]
          : topic[lang]),
    active ? (machine ? w[2] : t.translated) : full ? t.original : null,
    (active ? lang : p.lang).toUpperCase(),
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <>
      <div className="postStamp">{label}</div>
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
      {failed && <small role="status">{w[3]}</small>}
      <div className="postActions">
        {translation && (
          <button onClick={() => set(!original)}>
            <Languages size={15} />
            {active
              ? (full ? t.original + " · " : "") + p.lang.toUpperCase()
              : (machine ? w[2] : t.translated) + " · " + lang.toUpperCase()}
          </button>
        )}
        {canTranslate && (
          <button disabled={busy} onClick={() => run(false)}>
            <Languages size={15} />
            {w[1]}
          </button>
        )}
        {canExpand && (
          <button aria-expanded={opened} disabled={busy} onClick={togglePost}>
            <PanelTopOpen size={14} />
            {opened ? closeLabel[lang] : widget ? showEmbed[lang] : w[0]}
          </button>
        )}
        {busy && <LoaderCircle className="spinner" size={16} />}
        {otherLanguage &&
          !translation &&
          !canTranslate &&
          !linkOnly &&
          p.platform !== "LKML" && (
            <a href={google} {...external}>
              {w[7]}
              <ArrowUpRight size={14} />
            </a>
          )}
        {(!canExpand || failed === "load" || opened) && (
          <a href={p.url} {...external}>
            {p.platform === "Blog"
              ? new URL(p.url).hostname.replace(/^www\./, "")
              : p.platform}
            <ArrowUpRight size={14} />
          </a>
        )}
        {p.reader && <a href={p.reader}>{w[4]}</a>}
      </div>
      {opened && !live && widget}
    </>
  );
}
