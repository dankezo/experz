import { useState, useEffect } from "react";
import type { Post } from "./PostBody";
import type { Activity } from "./News";
import type { Lang } from "./ui";

export const newsWords = {
  vi: [
    "Nền tảng",
    "Ngày đăng mới nhất",
    "Chưa có bài trong khoảng này",
    "Tải thêm",
    "Các bài đã chọn lọc. Có thể thiếu bài trên tài khoản gốc.",
    "Thử lại",
    "Không tải được bản tin",
    "ngày",
    "Phân tích",
  ],
  en: [
    "Platform",
    "Latest publication",
    "No posts in this period",
    "Load more",
    "Selected posts. Original accounts may have more.",
    "Retry",
    "Feed unavailable",
    "days",
    "Analysis",
  ],
  zh: [
    "平台",
    "最新发布日期",
    "此时段暂无帖子",
    "加载更多",
    "精选帖子，原账号可能有更多内容。",
    "重试",
    "动态加载失败",
    "天",
    "分析",
  ],
  fr: [
    "Plateforme",
    "Dernière publication",
    "Aucune publication pour cette période",
    "Voir plus",
    "Sélection de publications. Le compte source peut en contenir davantage.",
    "Réessayer",
    "Fil indisponible",
    "jours",
    "Analyses",
  ],
  es: [
    "Plataforma",
    "Última publicación",
    "No hay publicaciones en este periodo",
    "Ver más",
    "Selección de publicaciones. La cuenta original puede contener más.",
    "Reintentar",
    "No se pudo cargar el feed",
    "días",
    "Análisis",
  ],
  ru: [
    "Платформа",
    "Последняя публикация",
    "За этот период публикаций нет",
    "Ещё",
    "Подборка публикаций. У автора могут быть и другие записи.",
    "Повторить",
    "Не удалось загрузить ленту",
    "дн.",
    "Анализ",
  ],
};
export function useBulletin(file: string, base: string) {
  const [data, save] = useState<{
    file: string;
    items: Post[];
    error?: boolean;
  }>();
  const [attempt, retry] = useState(0);
  const [today, tick] = useState(() => new Date().toISOString().slice(0, 10));
  useEffect(() => {
    if (!file) return;
    const c = new AbortController();
    const load = () =>
      fetch(base + "posts/" + file + ".json", {
        signal: AbortSignal.any([c.signal, AbortSignal.timeout(15000)]),
        cache: "no-cache",
      })
        .then(async (r) => {
          if (!r.ok) throw Error();
          const json = await r.json();
          if (!Array.isArray(json.items)) throw Error();
          if (!c.signal.aborted) save({ file, items: json.items });
        })
        .catch(() => {
          if (!c.signal.aborted) save({ file, items: [], error: true });
        });
    load();
    const interval = window.setInterval(
      () => tick(new Date().toISOString().slice(0, 10)),
      60000,
    );
    return () => {
      c.abort();
      clearInterval(interval);
    };
  }, [file, base, attempt, today]);
  return {
    today,
    items: data?.file === file ? data.items : [],
    pending: data?.file !== file,
    error: data?.file === file && data.error,
    reload: () => {
      save(undefined);
      retry((n) => n + 1);
    },
  };
}
export type Bulletin = ReturnType<typeof useBulletin>;
export { digest, recentDate } from "./bulletinRows.mjs";
export type Entry = {
  person: string;
  date: string;
  href: string;
  post?: Post;
  story?: Activity;
};
export function description(row: Entry, lang: Lang) {
  const p = row.post;
  if (row.story && lang === "vi") return row.story.headline;
  return (
    p?.translations?.[lang] ||
    p?.title ||
    p?.text ||
    p?.preview ||
    row.story?.title ||
    ""
  );
}
