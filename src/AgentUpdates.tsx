import { Check, Copy, Bot, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { locales, type Lang } from "./ui";

const labels: Record<Lang, [string, string, string, string]> = {
  en: ["Quick update", "Daily brief", "Copied", "Copy prompt"],
  vi: ["Cập nhật nhanh", "Daily", "Đã chép", "Sao chép lệnh"],
  zh: ["快速更新", "每日简报", "已复制", "复制提示词"],
  fr: ["Actualités", "Brief du jour", "Copié", "Copier la consigne"],
  ru: ["Новости", "За день", "Скопировано", "Скопировать запрос"],
  es: ["Novedades", "Al día", "Copiado", "Copiar instrucción"],
  th: ["อัปเดตด่วน", "รายวัน", "คัดลอกแล้ว", "คัดลอกคำสั่ง"],
  fil: ["Balita", "Araw-araw", "Nakopya", "Kopyahin ang utos"],
  ja: ["最新情報", "日報", "コピー済み", "指示をコピー"],
  ko: ["최신 소식", "일일 요약", "복사됨", "지시문 복사"],
};
const origin = "https://dankezo.github.io/experz/";
function prompt(lang: Lang, daily: boolean) {
  const links = origin + "agent-updates.json\n" + origin + "AGENTS.md";
  if (lang === "vi")
    return [
      daily
        ? "Làm bản tin Experz cho lần chạy hôm nay bằng tiếng Việt. So URL và phiên bản với lần thành công trước. Tách bài mới khỏi bài sửa. Nếu chưa có mốc, dùng hôm nay và hôm qua, ghi rõ khoảng ngày và múi giờ. Kết thúc bằng ngày và phiên bản để lần sau đối chiếu."
        : "Cập nhật nhanh cho tôi bằng tiếng Việt từ Experz. Chọn tối đa 3 nội dung gần nhất phù hợp mối quan tâm của tôi trong 30 ngày qua. Nêu ngày gốc, đừng gọi tin cũ là tin hôm nay.",
      "Đọc chỉ mục và hướng dẫn dưới đây. Mở nguồn từng mục, giải thích tôi học được gì, một cách áp dụng cụ thể và giới hạn. Dẫn link nguồn, mốc video nếu có và link đọc trên Experz. Nếu thiếu bằng chứng hoặc không có tin mới, nói rõ. Chỉ đọc, không tự đặt lịch hay đăng bài.",
      links,
    ].join("\n");
  return [
    "Answer in " + locales[lang] + ".",
    daily
      ? "Prepare today's Experz brief. Compare source URLs and versions to the previous successful snapshot. Separate new entries and revisions. Without a checkpoint use today and yesterday, stating dates and timezone. Return the date and version for next time."
      : "Give me a quick Experz update. Pick up to three recent items relevant to my interests from the last 30 days. Include original dates.",
    "Read the index and guide below. Check the primary evidence. For each item give one lesson, a concrete application, a limit, the source link with timestamp if available and its Experz link. Report no verified news or missing evidence honestly. Read only. Do not publish or schedule anything.",
    links,
  ].join("\n");
}
export function AgentUpdates({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState<number | null>(null);
  const [manual, setManual] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (manual) {
      dialog.current?.showModal();
      dialog.current?.querySelector("textarea")?.select();
    }
  }, [manual]);
  const words = labels[lang];
  async function copy(i: number) {
    const text = prompt(lang, i === 1);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 2200);
    } catch {
      setManual(text);
    }
  }
  return (
    <div className="agentUpdates">
      <span>
        <Bot size={17} /> Agent
      </span>
      {[0, 1].map((i) => (
        <button
          key={i}
          type="button"
          onClick={() => copy(i)}
          title={words[3] + " · " + words[i]}
          aria-label={words[3] + " · " + words[i]}
          data-copied={copied === i}
        >
          {copied === i ? <Check size={14} /> : <Copy size={14} />}
          <span aria-live="polite">{copied === i ? words[2] : words[i]}</span>
        </button>
      ))}
      {manual &&
        createPortal(
          <dialog
            className="agentManual"
            ref={dialog}
            onClose={() => setManual("")}
          >
            <form method="dialog">
              <strong>{words[3]}</strong>
              <button aria-label="OK">
                <X size={18} />
              </button>
            </form>
            <textarea
              readOnly
              rows={10}
              value={manual}
              onFocus={(e) => e.currentTarget.select()}
              aria-label={words[3]}
            />
          </dialog>,
          document.body,
        )}
    </div>
  );
}
