import { useEffect, useRef, useState, type ReactNode } from 'react';
import { supabase, DEMO_URL } from '../lib/supabase';
import { STATUS_LABEL, type PubStatus } from '../lib/types';
import { IconArrowLeft, IconArrowRight, IconMore, IconSearch } from './Icons';

// ---------- header ----------
export function Header({ section, email, demo }: { section?: 'catalogue' | 'studio'; email?: string; demo?: boolean }) {
  return (
    <header className="topbar">
      <a className="brand" href="#/catalogue">Color Game Admin</a>
      {section && (
        <nav className="segmented">
          <a className={section === 'catalogue' ? 'on' : ''} href="#/catalogue">Catalogue</a>
          <a className={section === 'studio' ? 'on' : ''} href="#/studio">Studio</a>
        </nav>
      )}
      {email && (
        <div className="who">
          {demo && <a className="btn dark" href={DEMO_URL} target="_blank" rel="noopener">Demo</a>}
          <span>{email}</span>
          <button className="btn outline" onClick={() => supabase.auth.signOut()}>Exit</button>
        </div>
      )}
    </header>
  );
}

// ---------- status badge ----------
export function StatusBadge({ status }: { status: PubStatus }) {
  return <span className={`badge ${status}`}>{STATUS_LABEL[status]}</span>;
}
export function Badge({ tone, children }: { tone: 'gray' | 'yellow' | 'red'; children: ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

// ---------- tabs + search ----------
export function Tabs<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {options.map(([v, label]) => (
        <button key={v} role="tab" aria-selected={v === value} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="search">
      <input placeholder="Search" value={value} onChange={(e) => onChange(e.target.value)} />
      <IconSearch />
    </label>
  );
}

// ---------- pagination: ← Previous 1 2 3 … 67 68 Next → ----------
export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  const nums = pages <= 7
    ? Array.from({ length: pages }, (_, i) => i + 1)
    : [...new Set([1, 2, 3, page, pages - 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const items: (number | '…')[] = [];
  nums.forEach((n, i) => { if (i && n - nums[i - 1] > 1) items.push('…'); items.push(n); });
  return (
    <nav className="pager">
      <button className="pager-step" disabled={page <= 1} onClick={() => onChange(page - 1)}><IconArrowLeft size={16} /> Previous</button>
      {items.map((n, i) => n === '…'
        ? <span key={'e' + i} className="pager-gap">…</span>
        : <button key={n} className={n === page ? 'pager-num on' : 'pager-num'} onClick={() => onChange(n)}>{n}</button>)}
      <button className="pager-step next" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next <IconArrowRight size={16} /></button>
    </nav>
  );
}

// ---------- row menu (⋯) ----------
export interface MenuItem { icon: ReactNode; label: string; onClick: () => void; disabled?: boolean }
export function RowMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  return (
    <div className="rowmenu" ref={ref}>
      <button className="more" aria-label="Actions" onClick={() => setOpen(!open)}><IconMore active={open} /></button>
      {open && (
        <div className="menu">
          {items.map((it) => (
            <button key={it.label} disabled={it.disabled} onClick={() => { setOpen(false); it.onClick(); }}>{it.icon}<span>{it.label}</span></button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- error / busy toast ----------
let pushToast: (t: { kind: 'error' | 'info'; text: string } | null) => void = () => undefined;
export const showError = (e: unknown) => pushToast({ kind: 'error', text: e instanceof Error ? e.message : String(e) });
export const showInfo = (text: string | null) => pushToast(text ? { kind: 'info', text } : null);

export function Toast() {
  const [t, setT] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  useEffect(() => { pushToast = setT; return () => { pushToast = () => undefined; }; }, []);
  useEffect(() => {
    if (!t || t.kind !== 'error') return;
    const id = setTimeout(() => setT(null), 8000);
    return () => clearTimeout(id);
  }, [t]);
  if (!t) return null;
  return <div className={`toast ${t.kind}`} role="status" onClick={() => setT(null)}>{t.text}</div>;
}

export const confirmDelete = (name: string) => confirm(`Delete "${name}"? This cannot be undone.`);

export function Dash({ v }: { v: ReactNode }) {
  return <>{v === null || v === undefined || v === '' ? '-' : v}</>;
}
