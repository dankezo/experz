import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, ChevronRight } from "lucide-react";
import type { Lang, Person } from "./ui";
import { schedule, type Announcement } from "./schedule";
import upcoming from "../data/upcoming.json";
import "./calendar.css";

const copy = {
  vi: {
    ongoing: "Đang diễn ra",
    today: "Hôm nay",
    week: "Tuần này",
    upcoming: "Sắp tới",
    program: "Chương trình",
    quiet: "Tuần này chưa có lịch xác nhận.",
    empty: "Chưa có sự kiện mới được xác nhận.",
  },
  fil: {
    ongoing: "Kasalukuyan",
    today: "Ngayon",
    week: "Ngayong linggo",
    upcoming: "Paparating",
    program: "Iskedyul",
    quiet: "Walang kumpirmadong kaganapan ngayong linggo.",
    empty: "Wala pang kumpirmadong susunod na kaganapan.",
  },
  th: {
    ongoing: "กำลังจัดอยู่",
    today: "วันนี้",
    week: "สัปดาห์นี้",
    upcoming: "เร็ว ๆ นี้",
    program: "กำหนดการ",
    quiet: "ยังไม่มีกิจกรรมที่ยืนยันแล้วในสัปดาห์นี้",
    empty: "ยังไม่มีกิจกรรมถัดไปที่ยืนยันแล้ว",
  },
  ja: {
    ongoing: "開催中",
    today: "本日",
    week: "今週",
    upcoming: "開催予定",
    program: "日程",
    quiet: "今週の開催が確定したイベントはありません。",
    empty: "今後の開催が確定したイベントはありません。",
  },
  ko: {
    ongoing: "진행 중",
    today: "오늘",
    week: "이번 주",
    upcoming: "예정",
    program: "일정",
    quiet: "이번 주에 확정된 행사가 없습니다.",
    empty: "예정된 행사가 아직 없습니다.",
  },
  en: {
    ongoing: "In progress",
    today: "Today",
    week: "This week",
    upcoming: "Upcoming",
    program: "Schedule",
    quiet: "No confirmed events this week.",
    empty: "No upcoming events confirmed yet.",
  },
  zh: {
    ongoing: "进行中",
    today: "今天",
    week: "本周",
    upcoming: "即将举行",
    program: "活动日程",
    quiet: "本周暂无已确认的活动。",
    empty: "暂无已确认的近期活动。",
  },
  ru: {
    ongoing: "Сейчас",
    today: "Сегодня",
    week: "На этой неделе",
    upcoming: "Скоро",
    program: "Программа",
    quiet: "На этой неделе нет подтверждённых событий.",
    empty: "Новые события пока не подтверждены.",
  },
  fr: {
    ongoing: "En cours",
    today: "Aujourd’hui",
    week: "Cette semaine",
    upcoming: "À venir",
    program: "Programme",
    quiet: "Aucun événement confirmé cette semaine.",
    empty: "Aucun nouvel événement confirmé.",
  },
  es: {
    ongoing: "En curso",
    today: "Hoy",
    week: "Esta semana",
    upcoming: "Próximamente",
    program: "Programa",
    quiet: "Sin eventos confirmados esta semana.",
    empty: "No hay próximos eventos confirmados.",
  },
};

function useSchedule(person?: string) {
  // Hydrate before reading the clock. The HTML may have been built days ago.
  const [at, setAt] = useState<Date>();
  useEffect(() => {
    const sync = () => setAt(new Date());
    sync();
    const timer = setInterval(sync, 60000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return at && schedule(upcoming, at, person);
}

function EventDate({ e, lang }: { e: Announcement; lang: Lang }) {
  return (
    <time dateTime={e.date}>
      {new Date(e.date).toLocaleDateString(lang, {
        dateStyle: "medium",
        timeZone: "UTC",
      })}
    </time>
  );
}

function hours(e: Announcement, lang: Lang) {
  if (!e.startsAt) return "";
  const format = new Intl.DateTimeFormat(lang, {
    timeZone: e.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  });
  const start = new Date(e.startsAt);
  return (
    " · " +
    (e.endsAt
      ? format.formatRange(start, new Date(e.endsAt))
      : format.format(start))
  );
}

export function EventSpotlight({
  lang,
  experts,
  person,
}: {
  lang: Lang;
  experts: Person[];
  person?: string;
}) {
  const next = useSchedule(person)?.[0];
  if (!next) return null;
  const { event: e, status } = next;
  const names = experts
    .filter((p) => e.people.includes(p.id))
    .map((p) => p.name);
  return (
    <a
      className="eventSpot"
      href={"#person/" + (person || e.people[0]) + "/9"}
      data-status={status}
    >
      <CalendarDays size={18} />
      <span className="spotWhen">
        {copy[lang][status]} · <EventDate e={e} lang={lang} />
      </span>
      <span className="spotWho">
        <strong>{e.title}</strong> · {person ? e.location : names.join(" & ")}
      </span>
      <ChevronRight size={16} />
    </a>
  );
}

export function Calendar({ p, lang }: { p: Person; lang: Lang }) {
  const dates = useSchedule(p.id);
  const t = copy[lang];
  if (!dates) return null;
  if (!dates.length) return <p className="quietWeek">{t.empty}</p>;
  return (
    <>
      {dates.map(({ event: e, status }) => (
        <a
          key={e.url}
          className="upcoming"
          data-status={status}
          href={e.url}
          rel="noreferrer"
          target="_blank"
        >
          <CalendarDays size={22} />
          <div>
            <small>
              {t[status]} · <EventDate e={e} lang={lang} />
            </small>
            <strong>{e.title}</strong>
            <span>
              {e.location}
              {hours(e, lang)}
            </span>
          </div>
          <b>
            {t.program}
            <ArrowUpRight size={15} />
          </b>
        </a>
      ))}
      {dates.every((d) => d.status === "upcoming") && (
        <p className="quietWeek">{t.quiet}</p>
      )}
    </>
  );
}
