import { addDays, nightsBetween, overlaps, parseISODate } from "./dates.js";

export const LONG_RENT_DAYS = 7;
export const LONG_RENT_DISCOUNT = 0.1;

export function calcPrice(pricePerDay, from, to) {
  const days = nightsBetween(from, to);
  const base = days * pricePerDay;
  const discount = days >= LONG_RENT_DAYS ? Math.round(base * LONG_RENT_DISCOUNT) : 0;
  return { days, base, discount, total: base - discount };
}

// Пока бэкенда нет, занятость придумываем детерминированно: у каждой машины свои даты.
export function demoBusyRanges(carId, today) {
  return [0, 1, 2].map((k) => {
    const from = addDays(today, ((carId * 7 + k * 13) % 45) + 2);
    const to = addDays(from, 2 + ((carId + k) % 4));
    return { from, to, source: "demo" };
  });
}

export function busyRangesFor(carId, bookings, today) {
  const mine = bookings
    .filter((b) => b.carId === carId && b.status === "confirmed")
    .map((b) => ({ from: parseISODate(b.from), to: parseISODate(b.to), source: "mine" }));
  return [...demoBusyRanges(carId, today), ...mine].sort((a, b) => a.from - b.from);
}

export function findConflict(ranges, from, to) {
  return ranges.find((range) => overlaps(from, to, range.from, range.to)) ?? null;
}
