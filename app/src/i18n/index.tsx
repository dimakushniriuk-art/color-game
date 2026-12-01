import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { it, type Dict } from './it';
import { en } from './en';
import { ru } from './ru';

export type Lang = 'en' | 'it' | 'ru';
export const LANGS: Lang[] = ['en', 'it', 'ru'];
export const LANG_KEY = 'cg_lang';
export type Params = Record<string, string | number>;

const DICTS: Record<Lang, Dict> = { en, it, ru };
const isLang = (v: unknown): v is Lang => v === 'en' || v === 'it' || v === 'ru';

function detect(): Lang {
  try {
    const s = localStorage.getItem(LANG_KEY);
    if (isLang(s)) return s;
  } catch { /* storage unavailable */ }
  const list = (typeof navigator !== 'undefined' ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : []) as string[];
  for (const l of list) {
    const p = (l ?? '').toLowerCase();
    if (p.startsWith('it')) return 'it';
    if (p.startsWith('ru')) return 'ru';
    if (p.startsWith('en')) return 'en';
  }
  return 'en';
}

export function makeT(lang: Lang) {
  const rules = new Intl.PluralRules(lang);
  return (key: string, params?: Params): string => {
    let k = key;
    if (params && typeof params.count === 'number') {
      const d = DICTS[lang];
      k = d[`${key}.${rules.select(params.count)}`] !== undefined ? `${key}.${rules.select(params.count)}` : `${key}.other`;
    }
    const str = DICTS[lang][k] ?? it[k] ?? en[k] ?? key;
    return params ? str.replace(/\{(\w+)\}/g, (m, n) => (n in params ? String(params[n]) : m)) : str;
  };
}

interface Ctx { lang: Lang; setLang(l: Lang): void; t: (key: string, params?: Params) => string }
const LangContext = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detect);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = 'Color Game';
  }, [lang]);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === LANG_KEY && isLang(e.newValue)) setLangState(e.newValue); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const value = useMemo<Ctx>(() => ({ lang, setLang, t: makeT(lang) }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useT(): Ctx {
  const c = useContext(LangContext);
  if (!c) throw new Error('useT must be used inside <LangProvider>');
  return c;
}

/** Display name of a catalog category (known demo categories are translated, others kept as-is). */
export const catLabel = (t: Ctx['t'], c: string) => {
  const k = `cat.${c}`;
  const v = t(k);
  return v === k ? c : v;
};
