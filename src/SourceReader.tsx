import { MediaFrame } from "./MediaFrame";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { ArrowUpRight, ArrowDown, Languages } from "lucide-react";
import type { Lang } from "./ui";
import { sourcePlan, readSource, getEdition } from "./source";

const Markdown = lazy(() => import("./SourceMarkdown"));
const copy = {
  vi: [
    "Bản gốc",
    "Bản dịch",
    "Mở nguồn",
    "Ghi chú",
    "Đang tải bài…",
    "Đọc toàn văn trên trang nguồn.",
    "Dịch trên máy",
    "Bản dịch máy",
    "Dịch trang",
    "Không tải được bài tại đây.",
  ],
  en: [
    "Original",
    "Translation",
    "Open source",
    "Notes",
    "Loading…",
    "Read the full text on the source site.",
    "Translate locally",
    "Machine translation",
    "Translate page",
    "Could not load this source.",
  ],
  zh: [
    "原文",
    "译文",
    "打开来源",
    "笔记",
    "加载中…",
    "请在来源网站阅读原文。",
    "本地翻译",
    "机器翻译",
    "翻译网页",
    "无法加载原文。",
  ],
  ru: [
    "Оригинал",
    "Перевод",
    "Источник",
    "Заметки",
    "Загрузка…",
    "Полный текст на сайте источника.",
    "Перевести локально",
    "Машинный перевод",
    "Перевести страницу",
    "Не удалось загрузить текст.",
  ],
  es: [
    "Original",
    "Traducción",
    "Ver fuente",
    "Notas",
    "Cargando…",
    "Texto completo en la fuente.",
    "Traducir aquí",
    "Traducción automática",
    "Traducir página",
    "No se pudo cargar el texto.",
  ],
  fr: [
    "Original",
    "Traduction",
    "Voir la source",
    "Notes",
    "Chargement…",
    "Texte intégral sur le site source.",
    "Traduire ici",
    "Traduction automatique",
    "Traduire la page",
    "Impossible de charger le texte.",
  ],
};
const external = { target: "_blank", rel: "noreferrer" };
type LocalTranslator = {
  create: (options: {
    sourceLanguage: string;
    targetLanguage: string;
    signal: AbortSignal;
  }) => Promise<{
    translate: (text: string) => Promise<string>;
    destroy: () => void;
  }>;
};
export function SourceReader({
  url,
  lang,
  title,
  hasNotes = true,
  preferTranslation = false,
}: {
  hasNotes?: boolean;
  preferTranslation?: boolean;
  url: string;
  lang: Lang;
  title: string;
}) {
  const w = copy[lang],
    plan = sourcePlan(url, lang),
    host = new URL(url).hostname.replace(/^www\./, "");
  const [body, setBody] = useState(""),
    [edition, setEdition] = useState<{ version: number; text?: string }>(),
    [translated, toggle] = useState(false),
    [failed, fail] = useState(false);
  const [machine, setMachine] = useState<Map<string, string>>();
  const [busy, pending] = useState(false),
    [blocked, block] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const task = useRef<AbortController | null>(null);
  const api = (
    globalThis as typeof globalThis & { Translator?: LocalTranslator }
  ).Translator;
  const inline = plan.kind !== "external" && plan.kind !== "embed";
  useEffect(() => {
    if (!inline) return;
    const job = new AbortController();
    readSource(plan, job.signal)
      .then(async (text) => {
        if (!text.trim()) throw Error("Empty source");
        if (job.signal.aborted) return;
        const edition = await getEdition(url, text, lang);
        if (!job.signal.aborted) {
          setBody(text);
          setEdition(edition);
          if (preferTranslation && edition?.text) toggle(true);
        }
      })
      .catch(() => {
        if (!job.signal.aborted) fail(true);
      });
    return () => {
      job.abort();
      task.current?.abort();
    };
  }, [url, lang, preferTranslation]);
  async function local() {
    if (!api || !root.current || busy) return;

    const nodes = document.createTreeWalker(root.current, NodeFilter.SHOW_TEXT);
    const phrases = new Set<string>();
    while (nodes.nextNode()) {
      const node = nodes.currentNode;
      if (node.textContent?.trim() && !node.parentElement?.closest("code,pre"))
        phrases.add(node.textContent.trim());
    }
    if (!phrases.size) {
      block(true);
      return;
    }
    const job = new AbortController();
    task.current = job;
    pending(true);
    try {
      const translator = await api.create({
        sourceLanguage: "en",
        targetLanguage: lang,
        signal: job.signal,
      });
      try {
        const translations = new Map<string, string>();
        for (const phrase of phrases) {
          if (job.signal.aborted) return;
          translations.set(phrase, await translator.translate(phrase));
        }
        setMachine(translations);
        setEdition({ version: 0, text: body });
        toggle(true);
      } finally {
        translator.destroy();
      }
    } catch {
      block(true);
    } finally {
      pending(false);
    }
  }
  const locale = {
    en: "en",
    vi: "vi-VN",
    zh: "zh-Hans",
    ru: "ru-RU",
    es: "es-ES",
    fr: "fr-FR",
  }[lang];
  const official = url.startsWith(
    "https://openai.com/index/harness-engineering/",
  )
    ? "https://openai.com/" + locale + "/index/harness-engineering/"
    : null;
  const translation =
    "https://translate.google.com/translate?sl=en&tl=" +
    (lang === "zh" ? "zh-CN" : lang) +
    "&u=" +
    encodeURIComponent(url);
  const isTranslation = translated && !!edition?.text;
  if (failed || plan.kind === "external")
    return (
      <div className="sourceReader outsideSource">
        <div className="publication">
          <a href={url} {...external}>
            {w[2]} · {host}
            <ArrowUpRight size={14} />
          </a>
          {lang !== "en" && (
            <a
              className="translateExternal"
              href={official || translation}
              {...external}
            >
              <Languages size={15} />
              {official ? w[1] : w[8]}
              <ArrowUpRight size={13} />
            </a>
          )}
        </div>
      </div>
    );
  return (
    <div className="sourceReader">
      <div className="readingBar">
        {body && edition?.text ? (
          <>
            <button onClick={() => toggle(false)} aria-pressed={!isTranslation}>
              {w[0]} · EN
            </button>
            <button onClick={() => toggle(true)} aria-pressed={isTranslation}>
              {edition.version ? w[1] : w[7]} · {lang.toUpperCase()}
            </button>
          </>
        ) : null}
        {body &&
          lang !== "en" &&
          !body.startsWith("~~~~python") &&
          !edition?.text &&
          (official ? (
            <a href={official} {...external}>
              {w[1]} · OpenAI <ArrowUpRight size={14} />
            </a>
          ) : body && api && !blocked ? (
            <button disabled={busy} onClick={local}>
              <Languages size={15} />
              {busy ? w[4] : w[6]}
            </button>
          ) : (
            <a href={translation} {...external}>
              {w[8]}
              <ArrowUpRight size={14} />
            </a>
          ))}
        {hasNotes && body && (
          <button
            className="toNotes"
            onClick={() =>
              document
                .querySelector<HTMLElement>(".editorial")
                ?.scrollIntoView({ block: "start" })
            }
          >
            {w[3]}
            <ArrowDown size={15} />
          </button>
        )}
      </div>
      <div className="publication">
        <a href={url} {...external}>
          {w[2]} · {host}
          {plan.kind === "pr"
            ? " #" + url.split("/").pop()
            : plan.kind === "readme"
              ? " / README"
              : ""}
          <ArrowUpRight size={14} />
        </a>
        {isTranslation && (
          <span>
            {edition?.version ? "Experz · v" + edition.version : w[7]}
          </span>
        )}
      </div>
      {plan.kind === "embed" && host === "x.com" ? (
        <MediaFrame
          lang={lang}
          url={url}
          className="nativePost nativeX"
          src={plan.src}
          title={title}
        />
      ) : plan.kind === "embed" ? (
        <iframe
          className={
            "sourceEmbed " + (host === "podcasts.apple.com" ? "audioEmbed" : "")
          }
          src={plan.src}
          title={title}
          referrerPolicy="no-referrer"
          allow="encrypted-media; fullscreen"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        />
      ) : body ? (
        <div
          className="sourceBody"
          ref={root}
          lang={isTranslation ? lang : "en"}
        >
          <Suspense fallback={<div className="loading">{w[4]}</div>}>
            <Markdown
              translations={isTranslation ? machine : undefined}
              url={url}
              text={isTranslation ? edition!.text! : body}
            />
          </Suspense>
        </div>
      ) : (
        <div
          className={"sourceStatus" + (inline && !failed ? " loading" : "")}
          role="status"
        >
          {failed ? w[9] : inline ? w[4] : w[5]}
        </div>
      )}
    </div>
  );
}
