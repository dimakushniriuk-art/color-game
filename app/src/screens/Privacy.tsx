import { useT } from '../i18n';
import { IconBack } from '../components/Icons';

// Placeholder: replace with the real privacy policy before store submission
// (Apple and Google both require a public privacy policy URL as well).
export function Privacy({ onBack }: { onBack(): void }) {
  const { t } = useT();
  return (
    <div className="screen-scroll">
      <div className="subpage-top"><button className="icon-btn" onClick={onBack} aria-label={t('common.back')}><IconBack /></button><h2>{t('privacy.title')}</h2></div>
      <div className="prose">
        <p><b>{t('privacy.draft')}</b></p>
        <p>{t('privacy.p1')}</p>
        <p>{t('privacy.p2')}</p>
        <p>{t('privacy.contacts')}</p>
      </div>
    </div>
  );
}
