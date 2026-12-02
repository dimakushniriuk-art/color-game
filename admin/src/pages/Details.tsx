import { useState, type ReactNode } from 'react';
import { go } from '../App';
import { deleteArtwork, fetchArtwork, publishNow, unpublish, useLoad } from '../lib/data';
import { fmtAt } from '../lib/dates';
import { publicUrl } from '../lib/supabase';
import type { Artwork } from '../lib/types';
import { confirmDelete, Dash, showError, StatusBadge } from '../components/ui';
import { IconArrowLeft, IconPencil, IconSend, IconTrash, IconX } from '../components/Icons';

/** Preview (original painting) and Outlined (coloring page) images of an artwork. */
export function ArtImages({ art }: { art: Artwork }) {
  const pkg = art.package_path;
  const preview = [pkg && `${pkg}/originale.jpg`, art.images[0]?.path, art.thumb_path].filter(Boolean) as string[];
  const outline = [pkg && `${pkg}/outline.png`, pkg && `${pkg}/schizzo.png`].filter(Boolean) as string[];
  return (
    <div className="art-images">
      <figure><Fallback paths={preview} className="art-preview" /><figcaption>Preview</figcaption></figure>
      <figure><Fallback paths={outline} className="art-outline" /><figcaption>Outlined</figcaption></figure>
    </div>
  );
}

function Fallback({ paths, className }: { paths: string[]; className: string }) {
  const [i, setI] = useState(0);
  if (i >= paths.length) return <div className={`${className} placeholder`} />;
  return <img className={className} src={publicUrl(paths[i])!} alt="" onError={() => setI(i + 1)} />;
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="kv"><span className="label">{label}</span><span className="value">{children}</span></div>;
}

export function Details({ id }: { id: string }) {
  const { data: art, error, reload } = useLoad(() => fetchArtwork(id), [id]);
  const [busy, setBusy] = useState(false);
  async function act(fn: () => Promise<unknown>, after?: () => void) {
    setBusy(true);
    try { await fn(); after ? after() : reload(); } catch (e) { showError(e); }
    setBusy(false);
  }
  if (error) return <main className="content"><p className="field-error">{error}</p></main>;
  if (!art) return <main className="content" />;

  return (
    <main className="content">
      <a className="back" href="#/catalogue"><IconArrowLeft /> Back</a>
      <div className="title-row">
        <h1 className="title">{art.title}</h1>
        <div className="actions">
          <button className="btn light" onClick={() => go(`catalogue/${id}/edit`)}><IconPencil /> Edit</button>
          {art.pubStatus === 'published' && <button className="btn light" disabled={busy} onClick={() => act(() => unpublish(id))}><IconX /> Unpublish</button>}
          {art.pubStatus === 'unpublished' && <button className="btn light" disabled={busy || !art.package_path} onClick={() => act(() => publishNow(id))}><IconSend /> Publish now</button>}
          <button className="btn red" disabled={busy} onClick={() => { if (confirmDelete(art.title)) act(() => deleteArtwork(id), () => go('catalogue')); }}><IconTrash /> Delete</button>
        </div>
      </div>
      <div className="art-layout">
        <ArtImages art={art} />
        <div className="art-fields">
          <section>
            <Row label="Status"><StatusBadge status={art.pubStatus} /></Row>
            <Row label="Publishing date">{art.publish_at ? fmtAt(art.publish_at) : '-'}</Row>
          </section>
          <section>
            <Row label="Name">{art.title}</Row>
            <Row label="Author"><Dash v={art.artist} /></Row>
            <Row label="Year"><Dash v={art.year} /></Row>
            <Row label="Category"><Dash v={art.category} /></Row>
            <Row label="Height">{art.height_cm != null ? `${art.height_cm} cm` : '-'}</Row>
            <Row label="Width">{art.width_cm != null ? `${art.width_cm} cm` : '-'}</Row>
          </section>
          <section>
            <h3>Technical Specs</h3>
            <Row label="Colours"><Dash v={art.colors} /></Row>
            <Row label="Sections"><Dash v={art.zones} /></Row>
          </section>
          <section>
            <h3>Source</h3>
            <Row label="Source">{art.wiki_url ? <a className="link-muted" href={art.wiki_url} target="_blank" rel="noopener">Open link</a> : '-'}</Row>
            <Row label="License"><Dash v={art.license} /></Row>
            <Row label="Reference Number"><Dash v={art.reference_number} /></Row>
            <Row label="IIIF Manifest"><Dash v={art.iiif_manifest} /></Row>
          </section>
        </div>
      </div>
    </main>
  );
}
