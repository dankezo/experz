export function localDay(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
}

// X Snowflake IDs encode milliseconds. Only localize if the source's UTC day agrees.
export function displayDay(post) {
  const id =
    post.platform === "X" &&
    /\/status\/(\d{15,20})(?:[/?#]|$)/.exec(post.url)?.[1];
  if (!id) return post.date;
  const d = new Date(Number(BigInt(id) >> 22n) + 1288834974657);
  return d.toISOString().slice(0, 10) === post.date ? localDay(d) : post.date;
}

/**
 * Inclusive calendar days ending at today. A zero window means all past dates.
 * @param {string|null} date
 * @param {number} days
 * @param {string} today
 */
export const recentDate = (date, days, today) =>
  !!date &&
  date <= today &&
  (!days || Date.parse(today) - Date.parse(date) < days * 86400000);
/**
 * @param {{today:string,items:import('./PostBody').Post[],press?:import('./bulletin').Coverage[]}} data
 * @param {import('./News').Activity[]} stories
 * @returns {import('./bulletin').Entry[]}
 */
export function digest(data, stories, local = false) {
  const byId = new Map(stories.map((a) => ["#read/" + a.id, a]));
  const seen = new Set();
  const entries = [];
  for (const post of data.items) {
    const date = local ? displayDay(post) : post.date;
    if (!recentDate(date, 365, data.today) || seen.has(post.url)) continue;
    const story = byId.get(post.reader || "");
    seen.add(post.url);
    if (story) seen.add(story.url);
    entries.push({
      date,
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
    seen.add(story.url);
    entries.push({
      date: story.date,
      person: story.person,
      story,
      href: "#read/" + story.id,
    });
  }
  for (const press of data.press || []) {
    if (!recentDate(press.date, 365, data.today) || seen.has(press.url))
      continue;
    seen.add(press.url);
    entries.push({
      person: press.person,
      date: press.date,
      press,
      href: "#news/" + press.key,
    });
  }
  return entries.sort(
    (a, b) =>
      b.date.localeCompare(a.date) || Number(!!b.press) - Number(!!a.press),
  );
}
