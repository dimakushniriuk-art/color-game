import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { applyLang, getLang, LANGS, STORAGE_KEY, tr, type Lang } from './core';

export type { Lang };
interface Ctx { lang: Lang; setLang(l: Lang): void; t: typeof tr }
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getLang());
  const setLang = useCallback((l: Lang) => { applyLang(l); setLangState(l); }, []);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || (e.newValue !== 'en' && e.newValue !== 'it' && e.newValue !== 'ru')) return;
      applyLang(e.newValue, false); setLangState(e.newValue);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  // `t` cambia identità col cambio lingua, così i componenti con useT() si ridisegnano.
  const value = useMemo<Ctx>(() => ({ lang, setLang, t: (k, p) => tr(k, p) }), [lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT(): Ctx {
  const c = useContext(I18nContext);
  if (!c) throw new Error('useT outside I18nProvider');
  return c;
}

const FLAGS: Record<Lang, ReactNode> = {
  en: (<svg viewBox="0 0 60 40" aria-hidden="true"><clipPath id="fl-uk"><rect width="60" height="40" rx="3" /></clipPath><g clipPath="url(#fl-uk)">
    <rect width="60" height="40" fill="#012169" /><path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="8" /><path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" />
    <path d="M30 0V40M0 20H60" stroke="#fff" strokeWidth="13" /><path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="8" /></g></svg>),
  it: (<svg viewBox="0 0 60 40" aria-hidden="true"><clipPath id="fl-it"><rect width="60" height="40" rx="3" /></clipPath><g clipPath="url(#fl-it)">
    <rect width="20" height="40" fill="#009246" /><rect x="20" width="20" height="40" fill="#fff" /><rect x="40" width="20" height="40" fill="#CE2B37" /></g></svg>),
  ru: (<svg viewBox="0 0 60 40" aria-hidden="true"><clipPath id="fl-ru"><rect width="60" height="40" rx="3" /></clipPath><g clipPath="url(#fl-ru)">
    <rect width="60" height="14" fill="#fff" /><rect y="13" width="60" height="14" fill="#0039A6" /><rect y="26" width="60" height="14" fill="#D52B1E" /></g></svg>),
};

export function LangSwitcher({ className = '' }: { className?: string }) {
  const { lang, setLang } = useT();
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button key={l.code} type="button" className={`flag ${lang === l.code ? 'on' : ''}`} aria-label={l.name} title={l.name}
          aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{FLAGS[l.code]}</button>
      ))}
    </div>
  );
}
