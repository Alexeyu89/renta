const DAY = 24 * 60 * 60 * 1000;

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseISODate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function nightsBetween(from, to) {
  return Math.round((to - from) / DAY);
}

// Периоды [from, to) пересекаются, если каждый начинается раньше, чем кончается другой.
// Возврат машины и новая выдача в один день конфликтом не считаются.
export function overlaps(aFrom, aTo, bFrom, bTo) {
  return aFrom < bTo && bFrom < aTo;
}

const short = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" });

export function formatRange(from, to) {
  return `${short.format(from)} — ${short.format(to)}`;
}
