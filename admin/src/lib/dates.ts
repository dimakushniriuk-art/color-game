// Dates are picked in the browser's local time and stored in UTC (timestamptz).
const pad = (n: number) => String(n).padStart(2, '0');

/** "1 / 12 / 2026" */
export const fmtDay = (iso: string, compact = false) => {
  const d = new Date(iso);
  return compact ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` : `${d.getDate()} / ${d.getMonth() + 1} / ${d.getFullYear()}`;
};
/** "12:00" */
export const fmtTime = (iso: string) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
/** "1 / 12 / 2026 at 12:00" */
export const fmtAt = (iso: string) => `${fmtDay(iso)} at ${fmtTime(iso)}`;

/** value for <input type="date"> */
export const dayValue = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const toIso = (day: string, time: string) => new Date(`${day}T${time || '12:00'}:00`).toISOString();
