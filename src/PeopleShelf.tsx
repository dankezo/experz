import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { strings, type Lang } from "./ui";

const labels = {
  vi: ["Xem nhóm trước", "Xem nhóm tiếp theo"],
  fil: ["Mga naunang eksperto", "Mga susunod na eksperto"],
  th: ["ผู้เชี่ยวชาญกลุ่มก่อนหน้า", "ผู้เชี่ยวชาญกลุ่มถัดไป"],
  ja: ["前の専門家を見る", "次の専門家を見る"],
  ko: ["이전 전문가", "다음 전문가"],
  en: ["Previous experts", "Next experts"],
  fr: ["Experts précédents", "Experts suivants"],
  es: ["Expertos anteriores", "Expertos siguientes"],
  ru: ["Предыдущие эксперты", "Следующие эксперты"],
  zh: ["上一组专家", "下一组专家"],
};

export function PeopleShelf({
  lang,
  filters,
  children,
  viewKey,
}: {
  lang: Lang;
  filters: ReactNode;
  children: ReactNode;
  viewKey: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ before: false, after: false });
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const before = el.scrollLeft > 1;
      const after = el.scrollWidth - el.clientWidth - el.scrollLeft > 1;
      setEdges((old) =>
        old.before === before && old.after === after ? old : { before, after },
      );
    };
    el.scrollLeft = 0;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [viewKey]);

  function step(direction: number) {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth });
  }
  const scrollable = edges.before || edges.after;
  return (
    <>
      <div className="filters">
        {filters}
        {scrollable && (
          <div className="shelfArrows">
            {[ChevronLeft, ChevronRight].map((Icon, i) => (
              <button
                key={i}
                aria-label={labels[lang][i]}
                aria-controls="experts"
                disabled={i ? !edges.after : !edges.before}
                onClick={() => step(i ? 1 : -1)}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        ref={track}
        id="experts"
        className="shelf"
        role="region"
        aria-label={strings(lang).experts}
        tabIndex={scrollable ? 0 : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            step(e.key === "ArrowLeft" ? -1 : 1);
            if (e.target !== e.currentTarget)
              e.currentTarget.focus({ preventScroll: true });
          }
        }}
      >
        {children}
      </div>
    </>
  );
}
