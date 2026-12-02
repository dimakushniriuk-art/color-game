import { useMemo, useState } from 'react';
import { go } from '../App';
import { deleteArtwork, fetchCatalogue, publishNow, unpublish, useLoad } from '../lib/data';
import { fmtDay, fmtTime } from '../lib/dates';
import { publicUrl } from '../lib/supabase';
import type { CatalogueRow, PubStatus } from '../lib/types';
import { confirmDelete, Dash, Pagination, RowMenu, SearchBox, showError, StatusBadge, Tabs, type MenuItem } from '../components/ui';
import { IconDetails, IconPencil, IconSend, IconTrash, IconX } from '../components/Icons';

type Filter = 'all' | PubStatus;
const PAGE = 10;

export function Catalogue() {
  const { data, error, reload } = useLoad(fetchCatalogue);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter((r) => (filter === 'all' || r.pubStatus === filter)
      && (!s || [r.title, r.artist, r.year, r.category].some((v) => v?.toLowerCase().includes(s))));
  }, [data, filter, q]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const shown = rows.slice((Math.min(page, pages) - 1) * PAGE, Math.min(page, pages) * PAGE);

  async function act(fn: () => Promise<unknown>) {
    try { await fn(); } catch (e) { showError(e); }
    reload();
  }
  const menu = (r: CatalogueRow): MenuItem[] => [
    { icon: <IconDetails />, label: 'Details', onClick: () => go(`catalogue/${r.id}`) },
    { icon: <IconPencil />, label: 'Edit', onClick: () => go(`catalogue/${r.id}/edit`) },
    r.pubStatus === 'published'
      ? { icon: <IconX />, label: 'Unpublish', onClick: () => act(() => unpublish(r.id)) }
      : { icon: <IconSend />, label: 'Publish now', disabled: !r.package_path, onClick: () => act(() => publishNow(r.id)) },
    { icon: <IconTrash />, label: 'Delete', onClick: () => { if (confirmDelete(r.title)) act(() => deleteArtwork(r.id)); } },
  ];

  return (
    <main className="content">
      <div className="title-row"><h1 className="title">Catalogue</h1></div>
      <div className="filters">
        <Tabs<Filter> value={filter} onChange={(f) => { setFilter(f); setPage(1); }}
          options={[['all', 'All'], ['not_scheduled', 'Not scheduled'], ['unpublished', 'Unpublished'], ['published', 'Published']]} />
        <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} />
      </div>
      <div className="count">{rows.length} {rows.length === 1 ? 'picture' : 'pictures'}</div>
      {error && <p className="field-error">{error}</p>}
      <table className="grid catalogue">
        <thead>
          <tr><th>Preview</th><th>Name</th><th>Author</th><th>Year</th><th>Category</th><th>Status</th><th>Publishing date</th><th className="right">Actions</th></tr>
        </thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id}>
              <td><a href={`#/catalogue/${r.id}`} className="thumb">{(r.thumb_path || r.images[0]) && <img src={publicUrl(r.thumb_path ?? r.images[0]?.path)!} alt="" />}</a></td>
              <td><a href={`#/catalogue/${r.id}`}>{r.title}</a></td>
              <td><Dash v={r.artist} /></td>
              <td><Dash v={r.year} /></td>
              <td><Dash v={r.category} /></td>
              <td><StatusBadge status={r.pubStatus} /></td>
              <td>{r.publish_at ? <>{fmtDay(r.publish_at)}<br />{fmtTime(r.publish_at)}</> : '-'}</td>
              <td className="right"><RowMenu items={menu(r)} /></td>
            </tr>
          ))}
          {data && !shown.length && <tr><td colSpan={8} className="empty">No pictures. New pictures come from the Studio.</td></tr>}
        </tbody>
      </table>
      <Pagination page={Math.min(page, pages)} pages={pages} onChange={setPage} />
    </main>
  );
}
