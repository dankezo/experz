// The authored title and channel stay in the source catalog. Render an English
// display edition for a Vietnamese recording, retaining the original URL.
export function englishEntry(item, briefs) {
  const [tag, short, detail] = briefs[item.id];
  const entry = {
    ...item,
    brief: { ...item.brief, lang: "en", tag, short, detail },
  };
  if (item.id === "deitke-ben-le") {
    entry.title = "Matt Deitke and his recruitment at Meta";
    entry.recording = { ...item.recording, channel: "Nguoi Ben Le" };
  }
  return entry;
}
