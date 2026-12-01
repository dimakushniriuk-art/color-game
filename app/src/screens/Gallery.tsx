import { catLabel, useT } from '../i18n';
import { useMemo, useState } from 'react';
import type { CatalogItem } from '../engine/types';
import { Card } from '../components/Card';
import { useProgressVersion } from '../state/store';
import { pickDaily } from '../data/catalog';
import { Wallet } from '../components/Wallet';

const ALL = '__all__';

export function Gallery({ items, onOpen, onWallet }: { items: CatalogItem[]; onOpen(item: CatalogItem): void; onWallet(): void }) {
  const { t } = useT();
  useProgressVersion();
  const [cat, setCat] = useState(ALL);
  const cats = useMemo(() => [ALL, ...new Set(items.map((i) => i.category))], [items]);
  const daily = useMemo(() => pickDaily(items), [items]);
  const shown = cat === ALL ? items : items.filter((i) => i.category === cat);

  return (
    <div className="screen-scroll">
      <div className="top-wallet"><Wallet onClick={onWallet} /></div>
      <header className="page-head">
        <h1>Color Game</h1>
        <p>{t('gallery.subtitle')}</p>
      </header>

      {daily && cat === ALL && (
        <section className="daily">
          <div className="section-row"><div className="section-title">{t('gallery.daily')}</div><span className="bonus">{t('gallery.bonus')}</span></div>
          <Card item={daily} onOpen={onOpen} large />
        </section>
      )}

      <div className="chips" role="tablist">
        {cats.map((c) => (
          <button key={c} role="tab" aria-selected={c === cat} className={`chip ${c === cat ? 'chip-on' : ''}`} onClick={() => setCat(c)}>
            {c === ALL ? t('cat.all') : catLabel(t, c)}
          </button>
        ))}
      </div>

      <div className="grid">
        {shown.map((it, i) => <div key={it.id} className="stagger" style={{ animationDelay: `${i * 45}ms` }}><Card item={it} onOpen={onOpen} /></div>)}
      </div>
    </div>
  );
}
