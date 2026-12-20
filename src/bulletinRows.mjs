/**
 * Inclusive calendar days ending at UTC today. A zero window means all past dates.
 * @param {string|null} date
 * @param {number} days
 * @param {string} today
 */
export const recentDate = (date, days, today) =>
  !!date &&
  date <= today &&
  (!days || Date.parse(today) - Date.parse(date) < days * 86400000);
/**
 * @param {{today:string,items:import('./PostBody').Post[]}} data
 * @param {import('./News').Activity[]} stories
 * @returns {import('./bulletin').Entry[]}
 */
export function digest(data, stories) {
  const byId = new Map(stories.map((a) => ["#read/" + a.id, a]));
  const seen = new Set();
  const entries = [];
  for (const post of data.items) {
    if (!recentDate(post.date, 365, data.today) || seen.has(post.url)) continue;
    const story = byId.get(post.reader || "");
    seen.add(post.url);
    if (story) seen.add(story.url);
    entries.push({
      date: post.date,
      person: post.person,
      post,
      story,
      href: "#news/" + (post.key || post.version),
    });
  }
  for (const story of stories) {
    if (
      !story.date ||
      !recentDate(story.date, 365, data.today) ||
      seen.has(story.url) ||
      (story.kind === "post" && !story.study.video)
    )
      continue;
    entries.push({
      date: story.date,
      person: story.person,
      story,
      href: "#read/" + story.id,
    });
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}
