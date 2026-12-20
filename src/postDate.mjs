/** @param {string} today UTC date in YYYY-MM-DD form */
export function cutoff(today) {
  const date = new Date(today + "T00:00:00Z");
  date.setUTCFullYear(date.getUTCFullYear() - 1);
  if (today.endsWith("-02-29")) date.setUTCDate(0);
  return date.toISOString().slice(0, 10);
}
