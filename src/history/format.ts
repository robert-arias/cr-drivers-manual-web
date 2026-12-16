const DAY = 86_400_000;

const startOfDay = (ms: number) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/** "Hoy", "Ayer", or a date ("lunes 14 de diciembre", with the year if it isn't this one). */
export function dayLabel(ms: number, now = Date.now()): string {
  const days = Math.round((startOfDay(now) - startOfDay(ms)) / DAY);
  if (days === 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  const sameYear = new Date(ms).getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat('es-CR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(ms);
}

/** "14:32". */
export function timeLabel(ms: number): string {
  return new Intl.DateTimeFormat('es-CR', { hour: '2-digit', minute: '2-digit' }).format(ms);
}

/** "Hoy, 14:32" / "lunes 14 de diciembre, 09:05". */
export function whenLabel(ms: number, now = Date.now()): string {
  return `${dayLabel(ms, now)}, ${timeLabel(ms)}`;
}
