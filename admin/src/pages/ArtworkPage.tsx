import { useEffect, useRef, useState } from 'react';
import { go } from '../App';
import { confirmDelete, deleteArtwork as eliminaOpera, publishNow, updateArtwork, useLoad } from '../lib/data';
import { useT } from '../i18n';
import { getLocale, tr } from '../i18n/core';
import { dayKey, fmtDateTime, fmtRelative, toIso } from '../lib/dates';
import { parseStudioZip, uploadPackage } from '../lib/studioPackage';
import { publicUrl, removeFolder, supabase, upload } from '../lib/supabase';
import { CATEGORIES, DIFFICULTIES, STATUSES, UNTITLED, type ArtImage, type Artwork, type Publication } from '../lib/types';

const cm = (v: number | null) => (v == null ? null : `${new Intl.NumberFormat(getLocale()).format(v)} ${tr('unit.cm')}`);
const num = (t: string) => { const n = parseFloat(t.replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };

async function loadArtwork(id: string) {
  const [a, p] = await Promise.all([
    supabase.from('artworks').select('*').eq('id', id).single(),
    supabase.from('publications').select('*').eq('artwork_id', id).order('publish_at'),
  ]);
  if (a.error) throw new Error(a.error.code === 'PGRST116' ? tr('artwork.notFound') : a.error.message);
  return { art: a.data as Artwork, pubs: (p.data ?? []) as Publication[] };
}

export function ArtworkPage({ id }: { id: string }) {
  const { t } = useT();
  const { data, setData, error, reload } = useLoad(() => loadArtwork(id), [id]);
  const [editing, setEditing] = useState(() => location.hash.includes('?modifica'));
  const [draft, setDraft] = useState<Artwork | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const zipRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (data && editing && !draft) setDraft(structuredClone(data.art)); }, [data, editing, draft]);

  if (error) return <div className="page"><div className="notice err">{error}</div><a href="#/opere">← {t('artwork.backToArchive')}</a></div>;
  if (!data) return <div className="page muted">{t('common.loading')}</div>;
  const art = editing && draft ? draft : data.art;
  const set = (patch: Partial<Artwork>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label); setMsg(null);
    try { await fn(); } catch (e: any) { setMsg({ text: e.message ?? String(e) }); }
    setBusy(null);
  };
  const saveFields = (patch: Partial<Artwork>) => updateArtwork(id, patch).then((a) => {
    setData((d) => (d ? { ...d, art: a } : d));
    if (draft) setDraft((dr) => (dr ? { ...dr, ...patch } : dr));
  });

  async function save() {
    if (!draft) return;
    const { id: _i, created_at: _c, updated_at: _u, images: _im, package_path: _p, thumb_path: _t, ...fields } = draft;
    await run(t('artwork.saving'), async () => {
      const a = await updateArtwork(id, { ...fields, title: fields.title.trim() || UNTITLED, category: (CATEGORIES as readonly string[]).includes(fields.category) ? fields.category : 'Portrait' });
      setData((d) => (d ? { ...d, art: a } : d)); setEditing(false); setDraft(null);
      history.replaceState(null, '', `#/opere/${id}`); setMsg({ ok: true, text: t('artwork.saved') });
    });
  }

  async function onZip(file?: File) {
    if (!file) return;
    await run(t('artwork.readingPkg'), async () => {
      const pkg = await parseStudioZip(file);
      const folder = await uploadPackage(id, pkg, setBusy);
      const old = data!.art.package_path;
      await saveFields({ package_path: folder, thumb_path: `${folder}/thumb.jpg`, width: pkg.width, height: pkg.height, colors: pkg.colors, zones: pkg.zones,
        ...(data!.art.title === UNTITLED ? { title: pkg.name } : {}), ...(data!.art.status === 'bozza' ? { status: 'pronta' as const } : {}) });
      if (old && old !== folder) await removeFolder(old).catch(() => {});
      setMsg({ ok: true, text: t('artwork.pkgLoaded', { colors: pkg.colors, zones: pkg.zones, width: pkg.width, height: pkg.height }) });
    });
  }

  async function onImages(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    await run(t('artwork.uploadingPhotos'), async () => {
      const added: ArtImage[] = [];
      for (const f of files) {
        const safe = f.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').slice(-60);
        const path = `opere/${id}/foto/${Date.now().toString(36)}-${safe}`;
        setBusy(t('step.uploading', { name: f.name }));
        await upload(path, f, f.type || 'image/jpeg');
        added.push({ path, caption: '' });
      }
      await saveFields({ images: [...data!.art.images, ...added] });
    });
  }
  const setImages = (images: ArtImage[]) => run(t('artwork.updatingPhotos'), () => saveFields({ images }));
  async function removeImage(i: number) {
    const img = data!.art.images[i];
    if (!confirm(t('artwork.confirmDeletePhoto'))) return;
    await run(t('artwork.deletingPhoto'), async () => {
      await saveFields({ images: data!.art.images.filter((_, k) => k !== i) });
      await supabase.storage.from('artworks').remove([img.path]);
    });
  }

  async function publishNowClick() {
    if (!confirm(t('confirm.publishNowLong', { title: data!.art.title }))) return;
    await run(t('artwork.publishing'), async () => {
      await publishNow(data!.art, false);
      reload(); setMsg({ ok: true, text: t('artwork.publishedNow') });
    });
  }
  async function deleteArtwork() {
    if (!confirmDelete(data!.art.title, data!.pubs.length)) return;
    await run(t('artwork.deleting'), async () => { await eliminaOpera(id); go('opere'); });
  }

  const cover = publicUrl(art.images[0]?.path ?? art.thumb_path);
  const now = Date.now();

  return (
    <div className="page wiki">
      <div className="crumbs"><a href="#/opere">{t('nav.archive')}</a> › {data.art.title}</div>
      <div className="wiki-head">
        <h1>{art.title || UNTITLED}</h1>
        <div className="actions">
          {editing ? (<>
            <button className="ghost" onClick={() => { setEditing(false); setDraft(null); history.replaceState(null, '', `#/opere/${id}`); }}>{t('common.cancel')}</button>
            <button onClick={save} disabled={!!busy}>{t('artwork.saveCard')}</button>
          </>) : (<>
            <button className="ghost danger-btn" onClick={deleteArtwork} disabled={!!busy}>🗑 {t('common.delete')}</button>
            <button className="ghost" onClick={() => { setDraft(structuredClone(data.art)); setEditing(true); }}>✎ {t('artwork.edit')}</button>
            <button className="ghost" onClick={() => document.getElementById('programma')?.scrollIntoView({ behavior: 'smooth' })}>📅 {t('artwork.schedule')}</button>
            <button className="publish-now" disabled={!!busy || !data.art.package_path} title={data.art.package_path ? t('artwork.publishNowTitle') : t('artwork.needPackageFirst')} onClick={publishNowClick}>🚀 {t('common.publishNow')}</button>
          </>)}
        </div>
      </div>
      <div className="subtitle muted">{[art.artist, art.year].filter(Boolean).join(' · ') || t('artwork.noAuthorYear')}</div>

      {busy && <div className="notice">{busy}</div>}
      {msg && <div className={`notice ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}

      <div className="wiki-grid">
        <article className="wiki-main">
          <section>
            <div className="sec-head">
              <h2>{t('artwork.images')}</h2>
              <button className="ghost small" onClick={() => imgRef.current?.click()} disabled={!!busy}>＋ {t('artwork.uploadPhotos')}</button>
              <input ref={imgRef} type="file" accept="image/*" multiple hidden onChange={(e) => { onImages(e.target.files); e.target.value = ''; }} />
            </div>
            {!data.art.images.length && <p className="muted">{t('artwork.noPhotosHint')}</p>}
            <div className="gallery">
              {data.art.images.map((img, i) => (
                <figure key={img.path}>
                  <a href={publicUrl(img.path)!} target="_blank" rel="noopener"><img src={publicUrl(img.path)!} alt={img.caption ?? ''} loading="lazy" /></a>
                  <input className="caption" placeholder={t('artwork.caption')} defaultValue={img.caption ?? ''}
                    onBlur={(e) => { if (e.target.value !== (img.caption ?? '')) setImages(data.art.images.map((x, k) => (k === i ? { ...x, caption: e.target.value } : x))); }} />
                  <div className="fig-actions">
                    {i === 0 ? <span className="badge">{t('artwork.main')}</span>
                      : <button className="link" onClick={() => setImages([img, ...data.art.images.filter((_, k) => k !== i)])}>{t('artwork.makeMain')}</button>}
                    <button className="link danger" onClick={() => removeImage(i)}>{t('common.delete')}</button>
                  </div>
                </figure>
              ))}
            </div>
          </section>

          <section id="programma">
            <h2>{t('artwork.publications')}</h2>
            <Schedule artwork={data.art} pubs={data.pubs} onChange={reload} now={now} busy={!!busy} run={run} saveFields={saveFields} setMsg={setMsg} />
          </section>

          {!editing && <section className="danger-zone"><button className="link danger" onClick={deleteArtwork}>🗑 {t('artwork.deleteTitle')}</button></section>}
        </article>

        <aside className="infobox">
          <div className="ib-title">{art.title}</div>
          {cover ? <img src={cover} alt="" /> : <div className="ib-noimg">{t('common.noImage')}</div>}
          {art.images[0]?.caption && <div className="ib-caption">{art.images[0].caption}</div>}
          <table><tbody>
            <tr><th>{t('artwork.fTitle')}</th><td>{editing ? <input value={art.title} onChange={(e) => set({ title: e.target.value })} placeholder={t('artwork.titlePh')} /> : art.title}</td></tr>
            <tr><th>{t('artwork.fAuthor')}</th><td>{editing ? <input value={art.artist ?? ''} onChange={(e) => set({ artist: e.target.value || null })} placeholder={t('artwork.authorPh')} /> : art.artist || <span className="muted">—</span>}</td></tr>
            <tr><th>{t('artwork.fYear')}</th><td>{editing ? <input value={art.year ?? ''} onChange={(e) => set({ year: e.target.value || null })} placeholder={t('artwork.yearPh')} /> : art.year || <span className="muted">—</span>}</td></tr>
            <tr><th>{t('artwork.fHeight')}</th><td>{editing ? <span className="with-unit"><input inputMode="decimal" defaultValue={art.height_cm ?? ''} onChange={(e) => set({ height_cm: num(e.target.value) })} placeholder={t('artwork.heightPh')} /> {t('unit.cm')}</span> : cm(art.height_cm) ?? <span className="muted">—</span>}</td></tr>
            <tr><th>{t('artwork.fWidth')}</th><td>{editing ? <span className="with-unit"><input inputMode="decimal" defaultValue={art.width_cm ?? ''} onChange={(e) => set({ width_cm: num(e.target.value) })} placeholder={t('artwork.widthPh')} /> {t('unit.cm')}</span> : cm(art.width_cm) ?? <span className="muted">—</span>}</td></tr>
            <tr><th>{t('artwork.fLink')}</th><td>{editing
              ? <input type="url" value={art.wiki_url ?? ''} placeholder="https://…" onChange={(e) => set({ wiki_url: e.target.value || null })} />
              : art.wiki_url ? <a href={art.wiki_url} target="_blank" rel="noopener noreferrer">{t('artwork.openLink')} ↗</a> : <span className="muted">—</span>}</td></tr>
          </tbody></table>

          <div className="ib-section">{t('artwork.inApp')}</div>
          <table><tbody>
            <tr><th>{t('artwork.fCategory')}</th><td>{editing
              ? <select value={art.category} onChange={(e) => set({ category: e.target.value })}>{CATEGORIES.map((c) => <option key={c} value={c}>{t('cat.' + c)}</option>)}</select>
              : (CATEGORIES as readonly string[]).includes(art.category) ? t('cat.' + art.category) : art.category}</td></tr>
            <tr><th>{t('artwork.fDifficulty')}</th><td>{editing
              ? <select value={art.difficulty} onChange={(e) => set({ difficulty: e.target.value as Artwork['difficulty'] })}>{DIFFICULTIES.map((v) => <option key={v} value={v}>{t('diff.' + v)}</option>)}</select>
              : t('diff.' + art.difficulty)}</td></tr>
            <tr><th>{t('artwork.fStatus')}</th><td>{editing
              ? <select value={art.status} onChange={(e) => set({ status: e.target.value as Artwork['status'] })}>{STATUSES.map((v) => <option key={v} value={v}>{t('status.' + v)}</option>)}</select>
              : <span className={`badge st-${art.status}`}>{t('status.' + art.status)}</span>}</td></tr>
          </tbody></table>

          <div className="ib-section">{t('artwork.package')}</div>
          {data.art.package_path ? (
            <div className="pkg">
              {data.art.thumb_path && <img src={publicUrl(data.art.thumb_path)!} alt={t('artwork.previewAlt')} />}
              <div className="small">{t('artwork.pkgInfo', { colors: data.art.colors ?? 0, zones: data.art.zones ?? 0, width: data.art.width ?? 0, height: data.art.height ?? 0 })}</div>
            </div>
          ) : <p className="small muted">{t('artwork.noPackage')}</p>}
          <button className="ghost small wide" disabled={!!busy} onClick={() => zipRef.current?.click()}>{data.art.package_path ? '↻ ' + t('artwork.replacePkg') : '⬆ ' + t('artwork.uploadPkg')}</button>
          <input ref={zipRef} type="file" accept=".zip,application/zip" hidden onChange={(e) => { onZip(e.target.files?.[0]); e.target.value = ''; }} />
          <div className="small muted ib-foot">{t('artwork.updated', { when: fmtRelative(data.art.updated_at) })}</div>
        </aside>
      </div>
    </div>
  );

}

interface ScheduleProps {
  artwork: Artwork; pubs: Publication[]; now: number; busy: boolean;
  onChange(): void; run(label: string, fn: () => Promise<void>): Promise<void>;
  saveFields(patch: Partial<Artwork>): Promise<void>; setMsg(m: { ok?: boolean; text: string }): void;
}

function Schedule({ artwork, pubs, onChange, now, busy, run, saveFields, setMsg }: ScheduleProps) {
  const { t } = useT();
  const [day, setDay] = useState(dayKey(new Date(now + 86400000)));
  const [time, setTime] = useState('09:00');
  const [featured, setFeatured] = useState(true);
  const add = () => run(t('artwork.scheduling'), async () => {
    const at = toIso(day, time);
    const { error } = await supabase.from('publications').insert({ artwork_id: artwork.id, publish_at: at, featured });
    if (error) throw error;
    if (artwork.status === 'bozza') await saveFields({ status: 'pronta' });
    setMsg({ ok: true, text: t('artwork.scheduledFor', { when: fmtDateTime(at) }) }); onChange();
  });
  const nowPub = () => run(t('artwork.publishing'), async () => {
    await publishNow(artwork, featured);
    setMsg({ ok: true, text: t(featured ? 'artwork.publishedFeatured' : 'artwork.publishedPlain') }); onChange();
  });
  const del = (p: Publication) => confirm(t('artwork.confirmRemovePub', { when: fmtDateTime(p.publish_at) })) && run(t('artwork.removing'), async () => {
    const { error } = await supabase.from('publications').delete().eq('id', p.id);
    if (error) throw error; onChange();
  });
  return (
    <div className="schedule">
      {pubs.length ? (
        <ul className="pub-list">
          {pubs.map((p) => {
            const past = new Date(p.publish_at).getTime() <= now;
            return (
              <li key={p.id} className={past ? 'past' : ''}>
                <span>{past ? '✓ ' + t('artwork.released') : '⏳ ' + t('artwork.releases')} <b>{fmtDateTime(p.publish_at)}</b> <span className="muted">({fmtRelative(p.publish_at)})</span></span>
                {p.featured && <span className="badge cal">{t('common.featured')}</span>}
                <button className="link danger" onClick={() => del(p)}>{t('artwork.remove')}</button>
              </li>
            );
          })}
        </ul>
      ) : <p className="muted">{t('artwork.notScheduled')}</p>}
      {artwork.package_path ? (
        <div className="pub-form">
          <label>{t('common.day')}<input type="date" value={day} onChange={(e) => setDay(e.target.value)} /></label>
          <label>{t('artwork.time')}<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <label className="check"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> {t('common.featured')}</label>
          <button onClick={add} disabled={busy || !day || !time}>{t('artwork.addToCal')}</button>
          <button className="publish-now" onClick={nowPub} disabled={busy}>🚀 {t('common.publishNow')}</button>
        </div>
      ) : <p className="small muted">{t('artwork.needPackageSched')}</p>}
    </div>
  );
}
