import { en } from './en';
import { it } from './it';
import { ru } from './ru';

export type Lang = 'en' | 'it' | 'ru';
export const LANGS: { code: Lang; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'it', name: 'Italiano' },
  { code: 'ru', name: 'Русский' },
];
export type Dict = Record<string, string>;
const DICTS: Record<Lang, Dict> = { en, it, ru };
const LOCALES: Record<Lang, string> = { en: 'en-GB', it: 'it-IT', ru: 'ru-RU' };
export const STORAGE_KEY = 'cg_lang';

const isLang = (v: unknown): v is Lang => v === 'en' || v === 'it' || v === 'ru';

export function detectLang(): Lang {
  try { const s = localStorage.getItem(STORAGE_KEY); if (isLang(s)) return s; } catch { /* ignore */ }
  const list = (typeof navigator !== 'undefined' ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : []) as string[];
  for (const l of list) {
    const p = (l ?? '').toLowerCase();
    if (p.startsWith('it')) return 'it';
    if (p.startsWith('ru')) return 'ru';
    if (p.startsWith('en')) return 'en';
  }
  return 'en';
}

let current: Lang = detectLang();
if (typeof document !== 'undefined') document.documentElement.lang = current;

export const getLang = () => current;
export const getLocale = () => LOCALES[current];

/** Cambia lingua (senza persistere se `persist` è false, per l'evento storage). */
export function applyLang(l: Lang, persist = true) {
  current = l;
  if (persist) { try { localStorage.setItem(STORAGE_KEY, l); } catch { /* ignore */ } }
  document.documentElement.lang = l;
}

/** Traduzione fuori dai componenti React (errori, confirm). Con params.count sceglie la forma plurale (key_one/_few/_many/_other). */
export function tr(key: string, params?: Record<string, string | number>): string {
  const d = DICTS[current];
  let s: string | undefined;
  if (params && typeof params.count === 'number') {
    const cat = new Intl.PluralRules(LOCALES[current]).select(params.count);
    s = d[`${key}_${cat}`] ?? d[`${key}_other`];
  }
  s = s ?? d[key] ?? en[key] ?? key;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m));
  return s;
}
