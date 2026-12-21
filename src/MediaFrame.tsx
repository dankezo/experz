import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, RotateCw } from "lucide-react";
import type { Lang } from "./ui";

const labels = {
  vi: ["Chưa tải được nội dung nhúng.", "Thử lại", "Mở bản gốc"],
  fil: [
    "Hindi mai-load ang naka-embed na nilalaman.",
    "Subukan muli",
    "Buksan ang orihinal",
  ],
  th: ["เปิดสื่อที่ฝังไว้ไม่ได้", "ลองอีกครั้ง", "เปิดต้นฉบับ"],
  ja: ["埋め込みを表示できません。", "再試行", "原文を開く"],
  ko: ["임베드 콘텐츠를 불러올 수 없습니다.", "다시 시도", "원본 열기"],
  en: ["Embed unavailable.", "Retry", "Open original"],
  zh: ["无法加载嵌入内容。", "重试", "打开原文"],
  fr: ["Contenu intégré indisponible.", "Réessayer", "Voir la source"],
  ru: ["Встроенный материал недоступен.", "Повторить", "Открыть оригинал"],
  es: ["No se pudo cargar el contenido.", "Reintentar", "Abrir original"],
};
type Props = {
  src: string;
  url: string;
  lang: Lang;
  title: string;
  className?: string;
  onStatus?: (state: "loading" | "ready" | "failed") => void;
};
export function MediaFrame(props: Props) {
  const [attempt, retry] = useState(0);
  return (
    <Attempt
      key={props.src + ":" + attempt}
      {...props}
      retry={() => retry((a) => a + 1)}
    />
  );
}

function Attempt({
  src,
  url,
  lang,
  title,
  className = "nativePost",
  retry,
  onStatus,
}: Props & { retry: () => void }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, resize] = useState<number>();
  const [state, set] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    onStatus?.(state);
  }, [state, onStatus]);
  const [waiting, buffer] = useState(false);
  const [slow, hint] = useState(false);
  useEffect(() => {
    if (!waiting) {
      hint(false);
      return;
    }
    const timer = window.setTimeout(() => hint(true), 10000);
    return () => clearTimeout(timer);
  }, [waiting]);
  const origin = new URL(src).origin;
  const x = origin === "https://platform.twitter.com";
  const yt = origin === "https://www.youtube-nocookie.com";
  const fb = origin === "https://www.facebook.com";
  const target =
    yt && typeof location !== "undefined"
      ? src + "&enablejsapi=1&origin=" + encodeURIComponent(location.origin)
      : src;
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let timer: number | undefined, poll: number | undefined;
    const stop = () => {
      clearTimeout(timer);
      clearInterval(poll);
    };
    const send = (data: object) =>
      frame.contentWindow?.postMessage(JSON.stringify(data), origin);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (state !== "loading") return;
        timer = window.setTimeout(() => {
          stop();
          set("failed");
        }, 14000);
        if (yt)
          poll = window.setInterval(
            () => send({ event: "listening", id: 1 }),
            450,
          );
      },
      { rootMargin: "300px" },
    );
    if (state === "loading") observer.observe(frame);
    function receive(e: MessageEvent) {
      if (
        e.origin !== origin ||
        !frame?.contentWindow ||
        e.source !== frame.contentWindow
      )
        return;
      let data = e.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      let h;
      if (yt) {
        if (data?.event === "onError" || data?.info?.errorCode > 0) {
          stop();
          set("failed");
          return;
        }
        // A loaded YouTube document can still be stuck before its first frame.
        const status =
          data?.event === "onStateChange" ? data.info : data?.info?.playerState;
        if (status === 3) buffer(true);
        else if (
          [0, 1, 2, 5].includes(status) ||
          data?.event === "onAutoplayBlocked"
        )
          buffer(false);
        if (!["initialDelivery", "onReady"].includes(data?.event)) return;
        if (data.event === "onReady")
          for (const event of ["onError", "onStateChange", "onAutoplayBlocked"])
            send({
              event: "command",
              func: "addEventListener",
              args: [event],
            });
      } else if (x) {
        const widget = data?.["twttr.embed"];
        if (widget?.method !== "twttr.private.resize") return;
        h = widget.params?.[0]?.height;
        if (!Number.isFinite(h) || h <= 0) return;
      } else if (origin === "https://www.instagram.com") {
        if (!["MEASURE", "MOUNTED"].includes(data?.type)) return;
        h = data.details?.height;
      } else if (origin === "https://www.threads.com") {
        if (!Number.isFinite(data)) return;
      } else return;
      if (Number.isFinite(h) && h > 0)
        resize(Math.min(x ? 4800 : 1600, Math.max(180, Math.ceil(h))));
      stop();
      set("ready");
    }
    window.addEventListener("message", receive);
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("message", receive);
    };
  }, [origin, yt, x, state]);
  const t = labels[lang];
  const fallback = (
    <div role="status" className="mediaFailure">
      <span>{t[0]}</span>
      <button type="button" onClick={retry}>
        <RotateCw size={15} />
        {t[1]}
      </button>
      <a href={url} target="_blank" rel="noreferrer">
        {t[2]} <ArrowUpRight size={15} />
      </a>
    </div>
  );
  if (state === "failed") return fallback;
  return (
    <>
      <div
        hidden={state !== "loading"}
        className="mediaLoading"
        role="progressbar"
        aria-label={title}
      />
      <iframe
        ref={ref}
        key={src}
        loading="lazy"
        src={target}
        title={title}
        className={className}
        style={{ height, opacity: state === "loading" && !fb ? 0 : 1 }}
        onError={() => set("failed")}
        onLoad={fb ? () => set("ready") : undefined}
        referrerPolicy={yt ? "strict-origin-when-cross-origin" : "no-referrer"}
        allow={
          yt
            ? "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            : undefined
        }
        allowFullScreen={yt}
        sandbox={
          x
            ? "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            : undefined
        }
      />
      {slow && fallback}
    </>
  );
}
