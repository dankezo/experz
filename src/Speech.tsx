import { ArrowUpRight, Captions, FileText } from "lucide-react";
import sources from "../data/transcript-sources.json";
import type { Lang } from "./ui";

const copy = {
  vi: [
    "Có bản chép",
    "Trích đoạn",
    "Bản đầy đủ",
    "Bản chép của nhà phát hành",
    "Bản chép bên thứ ba",
    "Diễn giả ghi lại",
    "Bản viết",
    "Bản dịch bên thứ ba",
    "Phụ đề tự động",
    "Phụ đề trên video",
    "Chờ đối chiếu",
    "Đã loại chat",
  ],
  fil: [
    "May transkripsiyon",
    "Mga sipi ng video",
    "Buong video",
    "Transkripsiyon ng tagapaglathala",
    "Transkripsiyon mula sa iba",
    "Tala ng tagapagsalita",
    "Nakasulat na bersiyon",
    "Salin mula sa iba",
    "Awtomatikong subtitle",
    "Subtitle ng video",
    "Para sa pagsusuri",
    "Hindi kasama ang chat",
  ],
  th: [
    "มีบทถอดเสียง",
    "คลิปสั้น",
    "วิดีโอเต็ม",
    "บทถอดเสียงจากผู้เผยแพร่",
    "บทถอดเสียงจากบุคคลอื่น",
    "บันทึกของผู้พูด",
    "ฉบับเขียน",
    "คำแปลจากบุคคลอื่น",
    "คำบรรยายอัตโนมัติ",
    "คำบรรยายวิดีโอ",
    "รอตรวจสอบ",
    "ไม่นับข้อความแชต",
  ],
  ja: [
    "文字起こしあり",
    "クリップ",
    "全編",
    "配信元の文字起こし",
    "第三者の文字起こし",
    "登壇者のメモ",
    "文章版",
    "第三者の翻訳",
    "自動字幕",
    "動画の字幕",
    "確認待ち",
    "チャット除外",
  ],
  ko: [
    "녹취록 있음",
    "클립",
    "전체 영상",
    "게시자 녹취록",
    "외부 녹취록",
    "발표자 노트",
    "서면 자료",
    "외부 번역",
    "자동 자막",
    "동영상 자막",
    "검토 대기",
    "채팅 제외",
  ],
  en: [
    "With transcript",
    "Clips",
    "Full recording",
    "Publisher transcript",
    "Third-party transcript",
    "Speaker notes",
    "Written version",
    "Third-party translation",
    "Auto captions",
    "Video captions",
    "Pending review",
    "Chat excluded",
  ],
  zh: [
    "有文字稿",
    "片段",
    "完整录像",
    "发布方文字稿",
    "第三方文字稿",
    "讲者整理稿",
    "书面版",
    "第三方翻译",
    "自动字幕",
    "视频字幕",
    "待核对",
    "已排除聊天记录",
  ],
  fr: [
    "Avec transcription",
    "Extraits",
    "Vidéo intégrale",
    "Transcription de l’éditeur",
    "Transcription tierce",
    "Notes de l’intervenant",
    "Version écrite",
    "Traduction tierce",
    "Sous-titres automatiques",
    "Sous-titres vidéo",
    "À vérifier",
    "Chat exclu",
  ],
  es: [
    "Con transcripción",
    "Fragmentos",
    "Grabación completa",
    "Transcripción del editor",
    "Transcripción de terceros",
    "Notas del ponente",
    "Versión escrita",
    "Traducción de terceros",
    "Subtítulos automáticos",
    "Subtítulos del vídeo",
    "Pendiente de revisión",
    "Chat excluido",
  ],
  ru: [
    "С расшифровкой",
    "Отрывки",
    "Полная запись",
    "Расшифровка издателя",
    "Сторонняя расшифровка",
    "Запись спикера",
    "Письменная версия",
    "Сторонний перевод",
    "Автосубтитры",
    "Субтитры видео",
    "Требует проверки",
    "Чат исключён",
  ],
};
const editions = {
  vi: ["Hồ sơ thư viện", "Bản dựng khác", "Toàn sự kiện", "Chưa đọc được tệp"],
  fil: [
    "Tala ng aklatan",
    "Ibang bersiyon",
    "Buong kaganapan",
    "Hindi pa nasusuri ang file",
  ],
  th: ["ระเบียนห้องสมุด", "ฉบับตัดต่ออื่น", "ทั้งกิจกรรม", "ยังไม่ได้ตรวจไฟล์"],
  ja: ["所蔵情報", "別の編集版", "イベント全編", "ファイル未確認"],
  ko: ["소장 정보", "다른 편집본", "전체 행사", "파일 미확인"],
  en: ["Library record", "Different cut", "Full event", "File not verified"],
  zh: ["馆藏记录", "其他剪辑", "完整活动", "文件未核实"],
  fr: [
    "Notice de bibliothèque",
    "Autre montage",
    "Événement complet",
    "Fichier non vérifié",
  ],
  es: [
    "Ficha de biblioteca",
    "Otra edición",
    "Evento completo",
    "Archivo sin verificar",
  ],
  ru: ["Запись библиотеки", "Другая версия", "Всё событие", "Файл не проверен"],
};
const labels: Record<string, number> = {
  publisher: 3,
  third_party: 4,
  author_notes: 5,
  written: 6,
  translation: 7,
};
type Source = {
  status: string;
  text?: { kind: string; url: string; lang: string; edition?: string };
  tracks?: { kind: string; lang: string }[];
  chat_excluded?: boolean;
};
const records: Record<string, Source> = sources.items;
const lookup = (id: string) => records[id];
export const hasTranscript = (id: string) =>
  lookup(id)?.status === "text_ready";
export const speechLabels = (lang: Lang) => copy[lang];

export function Speech({ id, lang }: { id: string; lang: Lang }) {
  const entry = lookup(id);
  if (!entry) return null;
  const words = copy[lang],
    text = entry.text;
  const tracks = entry.tracks || [];
  const matches = (code: string) =>
    tracks.find(
      (t) => t.lang.split("-")[0] === code && t.kind === "uploaded",
    ) || tracks.find((t) => t.lang.split("-")[0] === code);
  const track = matches(lang) || matches("en") || tracks[0];
  if (!text && !track && !entry.chat_excluded) return null;
  return (
    <div className="speechSource">
      {text ? (
        <>
          <a
            href={text.url}
            target="_blank"
            rel="noreferrer"
            title={new URL(text.url).hostname}
          >
            <FileText size={15} />
            {text.kind === "catalog"
              ? editions[lang][0]
              : words[labels[text.kind]]}{" "}
            · {text.lang.toUpperCase()} <ArrowUpRight size={14} />
          </a>
          {text.edition && (
            <span>{editions[lang][text.edition === "other_cut" ? 1 : 2]}</span>
          )}
          <span>{text.kind === "catalog" ? editions[lang][3] : words[10]}</span>
        </>
      ) : (
        track && (
          <span>
            <Captions size={17} />
            {words[track.kind === "asr" ? 8 : 9]} · {track.lang.toUpperCase()}
          </span>
        )
      )}
      {entry.chat_excluded && <span>{words[11]}</span>}
    </div>
  );
}
