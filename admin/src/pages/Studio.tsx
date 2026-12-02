import { useEffect, useMemo, useState } from 'react';
import { go } from '../App';
import { deleteStudioPicture, fetchStudio, useLoad } from '../lib/data';
import { signedUrls, STUDIO_EDITOR_URL, studioDir } from '../lib/supabase';
import { Badge, confirmDelete, SearchBox, showError, Tabs } from '../components/ui';
import { IconPencil, IconPlusCircle, IconTrash, IconUpload } from '../components/Icons';

type Filter = 'all' | 'not' | 'yes';
export const editorUrl = (id?: string) => STUDIO_EDITOR_URL + (id ? `?id=${encodeURIComponent(id)}` : '');

export function Studio() {
  const { data, error, reload } = useLoad(fetchStudio);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!data?.length) return;
    signedUrls(data.flatMap((p) => [`${studioDir(p.id)}/thumb.jpg`, `${studioDir(p.id)}/outline.jpg`])).then(setUrls).catch(() => undefined);
  }, [data]);
  useEffect(() => { if (error) showError(error); }, [error]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter((p) => (filter === 'all' || (filter === 'yes') === !!p.artwork_id) && (!s || p.name.toLowerCase().includes(s)));
  }, [data, filter, q]);

  async function remove(id: string, name: string) {
    if (!confirmDelete(name)) return;
    try { await deleteStudioPicture(id); } catch (e) { showError(e); }
    reload();
  }

  return (
    <main className="content">
      <div className="title-row">
        <h1 className="title">Studio</h1>
        <a className="btn dark" href={editorUrl()}><IconPlusCircle /> New picture</a>
      </div>
      <div className="filters">
        <Tabs<Filter> value={filter} onChange={setFilter} options={[['all', 'All'], ['not', 'Not imported'], ['yes', 'Imported']]} />
        <SearchBox value={q} onChange={setQ} />
      </div>
      <div className="count">{rows.length} {rows.length === 1 ? 'picture' : 'pictures'}</div>
      <table className="grid studio">
        <thead><tr><th>Preview</th><th>Outline</th><th>Name</th><th>Status</th><th className="right">Actions</th></tr></thead>
        <tbody>
          {rows.map((p) => {
            const dir = studioDir(p.id);
            return (
              <tr key={p.id}>
                <td><a className="thumb big" href={editorUrl(p.id)}>{urls[`${dir}/thumb.jpg`] && <img src={urls[`${dir}/thumb.jpg`]} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}</a></td>
                <td><span className="thumb big outline">{urls[`${dir}/outline.jpg`] && <img src={urls[`${dir}/outline.jpg`]} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}</span></td>
                <td><a href={editorUrl(p.id)}>{p.name}</a></td>
                <td>{p.artwork_id ? <Badge tone="gray">Uploaded</Badge> : <Badge tone="yellow">Not uploaded</Badge>}</td>
                <td className="right">
                  <div className="row-actions">
                    {!p.artwork_id && <button className="btn light" disabled={!p.has_package} title={p.has_package ? '' : 'Complete step 7 in the Studio first'} onClick={() => go(`studio/${p.id}/upload`)}><IconUpload /> Upload</button>}
                    <a className="btn light" href={editorUrl(p.id)}><IconPencil /> Edit</a>
                    <button className="round-red" aria-label="Delete" onClick={() => remove(p.id, p.name)}><IconTrash size={18} /></button>
                  </div>
                </td>
              </tr>
            );
          })}
          {data && !rows.length && <tr><td colSpan={5} className="empty">No pictures yet. Start with “New picture”.</td></tr>}
        </tbody>
      </table>
    </main>
  );
}
