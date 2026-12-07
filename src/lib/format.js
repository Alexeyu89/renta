const rub = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

export function formatRub(value) {
  return `${rub.format(Math.round(value))} ₽`;
}

export function pluralDays(count) {
  const last = count % 10;
  const lastTwo = count % 100;
  if (last === 1 && lastTwo !== 11) return `${count} день`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${count} дня`;
  return `${count} дней`;
}
