export function detectNoaaStatus(html) {
  const text = stripMarkup(html).toLocaleLowerCase();
  if (text.includes("status: live") || text.includes("status: at sea")) return "unknown";
  if (text.includes("status: in port") || text.includes("is in port")) return "offline";
  return "unknown";
}

export function statusFromWindow(now, start, end) {
  const time = new Date(now).getTime();
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  if (time >= startTime && time <= endTime) return "unknown";
  if (time < startTime && startTime - time <= sevenDays) return "scheduled";
  return "offline";
}

export function stripMarkup(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}
