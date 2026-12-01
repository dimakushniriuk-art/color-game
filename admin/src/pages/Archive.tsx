import { useEffect, useMemo, useRef, useState } from 'react';
import { go } from '../App';
import { confirmDelete, createArtwork, deleteArtwork, fetchArtworks, fetchPublications, publishNow, updateArtwork, useLoad } from '../lib/data';
import { useT } from '../i18n';
import { tr } from '../i18n/core';
import { fmtDateTime, fmtShortDateTime } from '../lib/dates';
import { parseStudioZip, uploadPackage } from '../lib/studioPackage';
import { INBOX_BUCKET, INBOX_DIR, publicUrl, supabase, upload } from '../lib/supabase';
import { STATUSES, type Artwork, type Status } from '../lib/types';

export function coverOf(a: Artwork) { return publicUrl(a.images[0]?.path ?? a.thumb_path); }

/** Crea un'opera nuova partendo da uno zip dello Studio (pacchetto + originale come prima foto). */
export async function importZip(file: File, onStep: (m: string) => void): Promise<Artwork> {
  onStep(tr('step.reading', { name: file.name }));
  const pkg = await parseStudioZip(file);
  const art = await createArtwork({ title: pkg.name });
  const folder = await uploadPackage(art.id, pkg, onStep);
  const images = [];
  if (pkg.original) {
    const p = `opere/${art.id}/foto/${Date.now().toString(36)}-originale.jpg`;
    await upload(p, pkg.original, 'image/jpeg');
    images.push({ path: p, caption: tr('archive.originalCaption') });
  }
  return updateArtwork(art.id, {
    package_path: folder, thumb_path: `${folder}/thumb.jpg`, width: pkg.width, height: pkg.height,
    colors: pkg.colors, zones: pkg.zones, images, status: 'pronta',
  });
}

export function Archive() {
  const { t } = useT();
  const arts = useLoad(fetchArtworks);
  const pubs = useLoad(() => fetchPublications(new Date().toISOString()));
  const pubs_all = useLoad(() => fetchPublications());
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<Status | 'tutte'>('tutte');
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const zipInput = useRef<HTMLInputElement>(null);

  const nextPub = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of pubs.data ?? []) if (!m.has(p.artwork_id)) m.set(p.artwork_id, p.publish_at);
    return m;
  }, [pubs.data]);

  const shown = (arts.data ?? []).filter((a) => {
    if (status !== 'tutte' && a.status !== status) return false;
    const s = q.trim().toLowerCase();
    return !s || [a.title, a.artist, a.year, a.location, a.movement, ...a.tags].some((v) => v?.toLowerCase().includes(s));
  });

  async function remove(a: Artwork) {
    const pubs = (pubs_all.data ?? []).filter((p) => p.artwork_id === a.id).length;
    if (!confirmDelete(a.title, pubs)) return;
    setErr(null); setBusy(t('archive.deleting', { title: a.title }));
    try { await deleteArtwork(a.id); arts.setData((list) => (list ?? []).filter((x) => x.id !== a.id)); pubs_all.reload(); }
    catch (e: any) { setErr(e.message); }
    setBusy(null);
  }
  async function pubNow(a: Artwork) {
    if (!confirm(t('confirm.publishNow', { title: a.title }))) return;
    setErr(null); setBusy(t('archive.publishing', { title: a.title }));
    try { await publishNow(a, false); arts.reload(); pubs_all.reload(); setBusy(null); setOk(t('archive.published', { title: a.title })); }
    catch (e: any) { setErr(e.message); setBusy(null); }
  }
  async function newArtwork() {
    try { const a = await createArtwork(); go('opere/' + a.id + '?modifica'); } catch (e: any) { setErr(e.message); }
  }
  async function importFiles(list: FileList | null) {
    const files = Array.from(list ?? []); // copia: svuotare l'input svuota anche la FileList
    if (!files.length) return;
    setErr(null);
    let last: Artwork | null = null;
    try {
      for (const f of files) last = await importZip(f, setBusy);
      arts.reload();
      if (files.length === 1 && last) go('opere/' + last.id);
    } catch (e: any) { setErr(e.message); }
    setBusy(null);
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{t('nav.archive')}</h1>
          <p className="muted">{arts.data ? t('archive.count', { count: arts.data.length }) : t('common.loading')} · {t('archive.intro')}</p>
        </div>
        <div className="actions">
          <button className="ghost" onClick={() => zipInput.current?.click()} disabled={!!busy}>⬆ {t('archive.importZip')}</button>
          <button onClick={newArtwork}>＋ {t('archive.newArtwork')}</button>
          <input ref={zipInput} type="file" accept=".zip,application/zip" multiple hidden onChange={(e) => { importFiles(e.target.files); e.target.value = ''; }} />
        </div>
      </div>

      {busy && <div className="notice">{busy}</div>}
      {ok && !busy && <div className="notice ok">{ok}</div>}
      {(err || arts.error) && <div className="notice err">{err || arts.error}</div>}

      <Inbox busy={!!busy} setBusy={setBusy} setErr={setErr} onImported={(a) => go('opere/' + a.id)} />

      <div className="filters">
        <input className="search" placeholder={t('archive.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="seg">
          {(['tutte', ...STATUSES] as const).map((s) => (
            <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>{s === 'tutte' ? t('archive.all') : t('status.' + s)}</button>
          ))}
        </div>
      </div>

      {arts.data && !arts.data.length && (
        <div className="empty">
          <h3>{t('archive.emptyTitle')}</h3>
          <p>{t('archive.emptyBody', { send: '📤 ' + t('archive.sendToAdmin'), inbox: t('inbox.title'), newArt: '＋ ' + t('archive.newArtwork') })}</p>
        </div>
      )}

      <div className="cards">
        {shown.map((a) => {
          const cover = coverOf(a), next = nextPub.get(a.id);
          return (
            <a key={a.id} className="art-card" href={`#/opere/${a.id}`}>
              <div className="art-img">{cover ? <img src={cover} alt="" loading="lazy" /> : <span>{t('common.noImage')}</span>}
                {a.package_path && a.status !== 'archiviata' && (pubs_all.data ?? []).every((p) => p.artwork_id !== a.id || new Date(p.publish_at).getTime() > Date.now()) && (
                  <button className="art-pub" title={t('archive.publishTitle')} disabled={!!busy} onClick={(e) => { e.preventDefault(); e.stopPropagation(); pubNow(a); }}>🚀 {t('common.publishNow')}</button>
                )}
                <button className="art-del" title={t('artwork.deleteTitle')} disabled={!!busy} onClick={(e) => { e.preventDefault(); e.stopPropagation(); remove(a); }}>🗑</button>
              </div>
              <div className="art-body">
                <div className="art-title">{a.title}</div>
                <div className="muted small">{[a.artist, a.year].filter(Boolean).join(', ') || '—'}</div>
                <div className="art-tags">
                  <span className={`badge st-${a.status}`}>{t('status.' + a.status)}</span>
                  {!a.package_path && <span className="badge warn">{t('archive.noPackage')}</span>}
                  {(pubs_all.data ?? []).some((p) => p.artwork_id === a.id && new Date(p.publish_at).getTime() <= Date.now()) && a.status !== 'archiviata' && <span className="badge st-pronta">✓ {t('archive.inApp')}</span>}
                  {next && <span className="badge cal">📅 {fmtDateTime(next)}</span>}
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

interface InboxItem { name: string; size: number; at: string }

/** Pacchetti inviati dallo Studio col pulsante "📤 Invia all'admin" (bucket privato, cartella inbox/). */
function Inbox({ onImported, setBusy, setErr, busy }: { onImported(a: Artwork): void; setBusy(m: string | null): void; setErr(m: string | null): void; busy: boolean }) {
  const { t } = useT();
  const [items, setItems] = useState<InboxItem[] | null>(null);
  const load = () => supabase.storage.from(INBOX_BUCKET).list(INBOX_DIR, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
    .then(({ data }) => setItems((data ?? []).filter((f) => f.name.endsWith('.zip')).map((f) => ({
      name: f.name, size: (f.metadata as { size?: number } | null)?.size ?? 0, at: f.created_at ?? '' }))));
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);
  if (!items?.length) return null;

  const label = (n: string) => n.replace(/^[0-9TZ-]+_/, '').replace(/\.zip$/, '').replace(/-/g, ' ');
  async function importa(it: InboxItem) {
    setErr(null);
    try {
      setBusy(t('inbox.downloading', { name: label(it.name) }));
      const { data, error } = await supabase.storage.from(INBOX_BUCKET).download(`${INBOX_DIR}/${it.name}`);
      if (error || !data) throw new Error(error?.message ?? t('err.downloadFailed'));
      const art = await importZip(new File([data], it.name, { type: 'application/zip' }), setBusy);
      await supabase.storage.from(INBOX_BUCKET).remove([`${INBOX_DIR}/${it.name}`]);
      setBusy(null); onImported(art);
    } catch (e: any) { setErr(e.message); setBusy(null); }
  }
  async function scarta(it: InboxItem) {
    if (!confirm(t('confirm.discard', { name: label(it.name) }))) return;
    await supabase.storage.from(INBOX_BUCKET).remove([`${INBOX_DIR}/${it.name}`]);
    load();
  }
  return (
    <section className="inbox panel">
      <h3>📥 {t('inbox.title')} <span className="badge cal">{items.length}</span></h3>
      <p className="muted small">{t('inbox.hint', { send: '📤 ' + t('archive.sendToAdmin') })}</p>
      <ul>
        {items.map((it) => (
          <li key={it.name}>
            <span><b>{label(it.name)}</b> <span className="muted small">{it.at && fmtShortDateTime(it.at)} · {(it.size / 1048576).toFixed(1)} MB</span></span>
            <button className="small" disabled={busy} onClick={() => importa(it)}>{t('inbox.import')}</button>
            <button className="link danger" disabled={busy} onClick={() => scarta(it)}>{t('inbox.discard')}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
