import { useEffect, useRef, useState } from 'react';
import { go } from '../App';
import { autofill } from '../lib/autofill';
import { fetchArtwork, setPublishDate, updateArtwork, useLoad } from '../lib/data';
import { dayValue, fmtTime, toIso } from '../lib/dates';
import { CATEGORIES, UNTITLED, type Artwork } from '../lib/types';
import { showError } from '../components/ui';
import { IconCalendar, IconChevronDown, IconClock } from '../components/Icons';
import { ArtImages } from './Details';

type Form = {
  title: string; artist: string; year: string; category: string; height_cm: string; width_cm: string;
  wiki_url: string; license: string; reference_number: string; iiif_manifest: string; day: string; time: string;
};

const toForm = (a: Artwork & { publish_at: string | null }): Form => ({
  title: a.title ?? '', artist: a.artist ?? '', year: a.year ?? '', category: a.category ?? '',
  height_cm: a.height_cm != null ? String(a.height_cm) : '', width_cm: a.width_cm != null ? String(a.width_cm) : '',
  wiki_url: a.wiki_url ?? '', license: a.license ?? '', reference_number: a.reference_number ?? '', iiif_manifest: a.iiif_manifest ?? '',
  day: a.publish_at ? dayValue(a.publish_at) : '', time: a.publish_at ? fmtTime(a.publish_at) : '',
});

const txt = (s: string) => (s.trim() ? s.trim() : null);
const num = (s: string) => { const n = parseFloat(s.replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };

export function Edit({ id }: { id: string }) {
  const { data: art, error } = useLoad(() => fetchArtwork(id), [id]);
  const [f, setF] = useState<Form | null>(null);
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => { if (art) { setF(toForm(art)); setLink(art.wiki_url ?? ''); } }, [art]);

  if (error) return <main className="content"><p className="field-error">{error}</p></main>;
  if (!art || !f) return <main className="content" />;
  const published = art.pubStatus === 'published';
  const set = (k: keyof Form) => (v: string) => setF({ ...f, [k]: v });

  async function fill() {
    if (!link.trim()) return;
    setBusy('fill');
    try {
      const a = await autofill(link);
      setF((cur) => cur && ({
        ...cur,
        title: a.title ?? cur.title, artist: a.artist ?? cur.artist, year: a.year ?? cur.year, category: a.category ?? cur.category,
        height_cm: a.height_cm != null ? String(a.height_cm) : cur.height_cm, width_cm: a.width_cm != null ? String(a.width_cm) : cur.width_cm,
        wiki_url: a.wiki_url ?? cur.wiki_url, license: a.license ?? cur.license, reference_number: a.reference_number ?? cur.reference_number,
        iiif_manifest: a.iiif_manifest ?? cur.iiif_manifest,
      }));
    } catch (e) { showError(e); }
    setBusy(null);
  }

  async function save() {
    if (!f) return;
    if (!published && (f.day ? !f.time : !!f.time)) return showError('Pick both the date and the time, or leave both empty.');
    setBusy('save');
    try {
      await updateArtwork(id, {
        title: txt(f.title) ?? UNTITLED, artist: txt(f.artist), year: txt(f.year),
        ...(CATEGORIES.includes(f.category as never) ? { category: f.category } : {}),
        height_cm: num(f.height_cm), width_cm: num(f.width_cm),
        wiki_url: txt(f.wiki_url), license: txt(f.license), reference_number: txt(f.reference_number), iiif_manifest: txt(f.iiif_manifest),
      });
      if (!published) {
        const iso = f.day && f.time ? toIso(f.day, f.time) : null;
        if (iso !== (art!.publish_at ?? null)) await setPublishDate(id, iso);
      }
      go(`catalogue/${id}`);
    } catch (e) { showError(e); setBusy(null); }
  }

  return (
    <main className="content">
      <div className="title-row edit">
        <h1 className="title">{f.title || UNTITLED}</h1>
        <div className="actions">
          <button className="btn light" onClick={() => history.length > 1 ? history.back() : go(`catalogue/${id}`)}>Cancel</button>
          <button className="btn dark" disabled={!!busy} onClick={save}>Save</button>
        </div>
      </div>
      <div className="art-layout">
        <ArtImages art={art} />
        <div className="art-fields form">
          <div className="autofill">
            <span>Fill details automatically</span>
            <AutoText className="input" placeholder="Paste link" value={link} onChange={setLink} />
            <button className="btn dark" disabled={!!busy} onClick={fill}>Submit</button>
          </div>
          <section>
            <Field label="Name"><input className="input" value={f.title} onChange={(e) => set('title')(e.target.value)} placeholder="-" /></Field>
            <Field label="Author"><input className="input" value={f.artist} onChange={(e) => set('artist')(e.target.value)} placeholder="-" /></Field>
            <Field label="Year"><input className="input" value={f.year} onChange={(e) => set('year')(e.target.value)} placeholder="-" /></Field>
            <Field label="Category">
              <span className="select">
                <select className={`input${f.category ? '' : ' placeholder'}`} value={f.category} onChange={(e) => set('category')(e.target.value)}>
                  <option value="" disabled>Select</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <IconChevronDown />
              </span>
            </Field>
            <Field label="Height"><span className="unit"><input className="input short" inputMode="decimal" value={f.height_cm} onChange={(e) => set('height_cm')(e.target.value)} placeholder="-" />cm</span></Field>
            <Field label="Width"><span className="unit"><input className="input short" inputMode="decimal" value={f.width_cm} onChange={(e) => set('width_cm')(e.target.value)} placeholder="-" />cm</span></Field>
          </section>
          {!published && (
            <section>
              <h3>Publishing date</h3>
              <Field label="Date"><Picker type="date" value={f.day} onChange={set('day')} icon={<IconCalendar />} /></Field>
              <Field label="Time"><Picker type="time" value={f.time} onChange={set('time')} icon={<IconClock />} /></Field>
            </section>
          )}
          <section>
            <h3>Source</h3>
            <Field label="Link" top><AutoText className="input" value={f.wiki_url} onChange={set('wiki_url')} placeholder="-" /></Field>
            <Field label="License"><input className="input" value={f.license} onChange={(e) => set('license')(e.target.value)} placeholder="-" /></Field>
            <Field label="Reference Number"><input className="input" value={f.reference_number} onChange={(e) => set('reference_number')(e.target.value)} placeholder="-" /></Field>
            <Field label="IIIF Manifest"><input className="input" value={f.iiif_manifest} onChange={(e) => set('iiif_manifest')(e.target.value)} placeholder="-" /></Field>
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({ label, children, top }: { label: string; children: React.ReactNode; top?: boolean }) {
  return <label className={`kv field${top ? ' top' : ''}`}><span className="label">{label}</span><span className="value">{children}</span></label>;
}

/** Text field that grows with long links (like the design's two-line link fields). */
function AutoText({ value, onChange, className, placeholder }: { value: string; onChange: (v: string) => void; className: string; placeholder?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const t = ref.current; if (t) { t.style.height = '0'; t.style.height = t.scrollHeight + 2 + 'px'; } }, [value]);
  return <textarea ref={ref} rows={1} className={`${className} grow`} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value.replace(/\n/g, ''))} />;
}

function Picker({ type, value, onChange, icon }: { type: 'date' | 'time'; value: string; onChange: (v: string) => void; icon: React.ReactNode }) {
  const ref = useRef<HTMLInputElement>(null);
  const open = () => { try { ref.current?.showPicker(); } catch { ref.current?.focus(); } };
  return (
    <span className="picker" onClick={open}>
      <input ref={ref} className={`input${value ? '' : ' empty'}`} type={type} value={value} onChange={(e) => onChange(e.target.value)} />
      {!value && <span className="picker-ph">Select</span>}
      <span className="picker-icon">{icon}</span>
    </span>
  );
}
