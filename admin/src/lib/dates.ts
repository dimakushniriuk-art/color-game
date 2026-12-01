// Le date si scelgono nell'ora locale del browser e si salvano in UTC (timestamptz).
import { getLocale } from '../i18n/core';

const pad = (n: number) => String(n).padStart(2, '0');

export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const timeOf = (iso: string) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const toIso = (day: string, time: string) => new Date(`${day}T${time}:00`).toISOString();

export function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString(getLocale(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function fmtShortDateTime(iso: string) {
  return new Date(iso).toLocaleString(getLocale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function fmtLongDay(day: string) {
  return new Date(`${day}T12:00:00`).toLocaleDateString(getLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function fmtRelative(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  const abs = Math.abs(ms), min = Math.round(abs / 60000), h = Math.round(abs / 3600000), g = Math.round(abs / 86400000);
  const [n, unit]: [number, Intl.RelativeTimeFormatUnit] = min < 60 ? [min, 'minute'] : h < 48 ? [h, 'hour'] : [g, 'day'];
  return new Intl.RelativeTimeFormat(getLocale(), { numeric: 'always' }).format(ms >= 0 ? n : -n, unit);
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const monthName = (m: number) => cap(new Date(2021, m, 1).toLocaleDateString(getLocale(), { month: 'long' }));
/** Lun→dom nella lingua corrente. */
export const weekdays = () => Array.from({ length: 7 }, (_, i) => cap(new Date(2021, 0, 4 + i).toLocaleDateString(getLocale(), { weekday: 'short' }).replace(/\.$/, '')));

/** 6 settimane (lun→dom) che coprono il mese. */
export function monthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - ((first.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}
