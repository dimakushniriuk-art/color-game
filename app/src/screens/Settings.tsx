import { LANGS, useT } from '../i18n';
import { useState } from 'react';
import { resetPlayer } from '../state/rewards';
import { resetProgress, updateSettings, useSettings, type Settings as S } from '../state/store';
import { Modal } from '../components/Modal';
import { IconChevron } from '../components/Icons';

const Toggle = ({ label, hint, k }: { label: string; hint?: string; k: keyof S }) => {
  const s = useSettings();
  const on = !!s[k];
  return (
    <label className="row">
      <div className="row-text"><span>{label}</span>{hint && <small>{hint}</small>}</div>
      <button role="switch" aria-checked={on} className={`switch ${on ? 'on' : ''}`} onClick={() => updateSettings({ [k]: !on } as Partial<S>)} />
    </label>
  );
};

export function Settings({ onPrivacy }: { onPrivacy(): void }) {
  const { t, lang, setLang } = useT();
  const s = useSettings();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="screen-scroll">
      <header className="page-head"><h1>{t('settings.title')}</h1></header>

      <div className="group-title">{t('settings.game')}</div>
      <div className="group">
        <Toggle k="highlight" label={t('settings.highlight')} hint={t('settings.highlightHint')} />
        <Toggle k="autoNextColor" label={t('settings.autoNext')} hint={t('settings.autoNextHint')} />
        <Toggle k="sound" label={t('settings.sound')} />
        <Toggle k="haptics" label={t('settings.haptics')} />
      </div>

      <div className="group-title">{t('settings.look')}</div>
      <div className="group">
        <div className="row">
          <div className="row-text"><span>{t('settings.theme')}</span></div>
          <div className="mini-seg">
            {(['system', 'light', 'dark'] as const).map((th) => (
              <button key={th} className={s.theme === th ? 'on' : ''} onClick={() => updateSettings({ theme: th })}>
                {th === 'system' ? t('settings.themeSystem') : th === 'light' ? t('settings.themeLight') : t('settings.themeDark')}
              </button>
            ))}
          </div>
        </div>
        <div className="row">
          <div className="row-text"><span>{t('settings.language')}</span></div>
          <div className="mini-seg">
            {LANGS.map((l) => (
              <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="group-title">{t('settings.other')}</div>
      <div className="group">
        <button className="row row-link" onClick={() => updateSettings({ onboardingDone: false, coachDone: false })}>
          <div className="row-text"><span>{t('settings.tutorial')}</span></div><IconChevron size={18} />
        </button>
        <button className="row row-link" onClick={onPrivacy}>
          <div className="row-text"><span>{t('settings.privacy')}</span></div><IconChevron size={18} />
        </button>
        <button className="row row-link danger" onClick={() => setConfirm(true)}>
          <div className="row-text"><span>{t('settings.reset')}</span></div>
        </button>
      </div>
      <p className="version">{t('settings.version', { version: '0.1.0' })}</p>

      {confirm && (
        <Modal
          title={t('settings.resetTitle')}
          text={t('settings.resetText')}
          confirmLabel={t('settings.resetConfirm')}
          danger
          onConfirm={() => { resetProgress(); resetPlayer(); setConfirm(false); }}
          onCancel={() => setConfirm(false)}
        />
      )}
    </div>
  );
}
