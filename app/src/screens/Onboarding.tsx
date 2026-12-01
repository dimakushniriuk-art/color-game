import { useT } from '../i18n';
import { useState } from 'react';

const SLIDES = [
  { emoji: '🎨', k: 'onb.1' },
  { emoji: '🔍', k: 'onb.2' },
  { emoji: '✨', k: 'onb.3' },
];

export function Onboarding({ onDone }: { onDone(): void }) {
  const { t } = useT();
  const [i, setI] = useState(0);
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;
  return (
    <div className="onboarding">
      <button className="skip" onClick={onDone}>{t('onb.skip')}</button>
      <div className="ob-art" key={i}><span>{s.emoji}</span></div>
      <h1>{t(`${s.k}.title`)}</h1>
      <p>{t(`${s.k}.text`)}</p>
      <div className="dots">{SLIDES.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
      <button className="btn btn-primary wide" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? t('onb.start') : t('onb.next')}</button>
    </div>
  );
}
