export type Announcement = {
  title: string;
  date: string;
  timeZone: string;
  location: string;
  people: string[];
  url: string;
  // ISO instants with offset for the event, not an individual talk.
  startsAt?: string;
  endsAt?: string;
};

export function venueDate(when: Date, timeZone: string) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone }).format(when);
}

export function schedule(entries: Announcement[], at: Date, person?: string) {
  const now = at.getTime();
  return entries
    .filter((e) => !person || e.people.includes(person))
    .flatMap((e) => {
      const today = venueDate(at, e.timeZone);
      const start = e.startsAt && Date.parse(e.startsAt);
      const end = e.endsAt && Date.parse(e.endsAt);
      // Date-only announcements don't establish that a session is live.
      if (end ? end <= now : e.date < today) return [];
      const weekday = new Date(today).getUTCDay() || 7;
      const days = (Date.parse(e.date) - Date.parse(today)) / 86400000;
      const status =
        start && end && start <= now
          ? "ongoing"
          : days === 0
            ? "today"
            : days <= 7 - weekday
              ? "week"
              : "upcoming";
      return [{ event: e, status, time: start || Date.parse(e.date) }] as const;
    })
    .sort(
      (a, b) =>
        Number(b.status === "ongoing") - Number(a.status === "ongoing") ||
        a.time - b.time,
    );
}
