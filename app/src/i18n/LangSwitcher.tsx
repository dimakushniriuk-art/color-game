import { LANGS, useT, type Lang } from './index';

const FLAGS: Record<Lang, JSX.Element> = {
  en: (
    <svg viewBox="0 0 60 40" aria-hidden>
      <clipPath id="cg-uk"><rect width="60" height="40" rx="4" /></clipPath>
      <g clipPath="url(#cg-uk)">
        <rect width="60" height="40" fill="#012169" />
        <path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" />
        <path d="M0 0 60 40M60 0 0 40" stroke="#C8102E" strokeWidth="3" />
        <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
        <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="8" />
      </g>
    </svg>
  ),
  it: (
    <svg viewBox="0 0 60 40" aria-hidden>
      <clipPath id="cg-it"><rect width="60" height="40" rx="4" /></clipPath>
      <g clipPath="url(#cg-it)">
        <rect width="20" height="40" fill="#009246" />
        <rect x="20" width="20" height="40" fill="#fff" />
        <rect x="40" width="20" height="40" fill="#CE2B37" />
      </g>
    </svg>
  ),
  ru: (
    <svg viewBox="0 0 60 40" aria-hidden>
      <clipPath id="cg-ru"><rect width="60" height="40" rx="4" /></clipPath>
      <g clipPath="url(#cg-ru)">
        <rect width="60" height="14" fill="#fff" />
        <rect y="13" width="60" height="14" fill="#0039A6" />
        <rect y="26" width="60" height="14" fill="#D52B1E" />
      </g>
    </svg>
  ),
};

const NAMES: Record<Lang, string> = { en: 'English', it: 'Italiano', ru: 'Русский' };

/** Fixed top-right flag switcher; sits in the strip reserved by --safe-top. */
export function LangSwitcher() {
  const { lang, setLang, t } = useT();
  return (
    <div className="lang-switcher" role="group" aria-label={t('lang.switch')}>
      {LANGS.map((l) => (
        <button key={l} className={l === lang ? 'on' : ''} onClick={() => setLang(l)} aria-label={NAMES[l]} aria-pressed={l === lang} title={NAMES[l]}>
          {FLAGS[l]}
        </button>
      ))}
    </div>
  );
}
