import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { Header, Toast } from './components/ui';
import { Login } from './pages/Login';
import { Catalogue } from './pages/Catalogue';
import { Details } from './pages/Details';
import { Edit } from './pages/Edit';
import { Studio } from './pages/Studio';
import { StudioUpload } from './pages/StudioUpload';

type Route =
  | { name: 'catalogue' }
  | { name: 'details'; id: string }
  | { name: 'edit'; id: string }
  | { name: 'studio' }
  | { name: 'studio-upload'; id: string };

function parse(hash: string): Route {
  const p = hash.replace(/^#\/?/, '').split('?')[0].split('/');
  if (p[0] === 'catalogue' && p[1] && p[2] === 'edit') return { name: 'edit', id: p[1] };
  if (p[0] === 'catalogue' && p[1]) return { name: 'details', id: p[1] };
  if (p[0] === 'studio' && p[1] && p[2] === 'upload') return { name: 'studio-upload', id: p[1] };
  if (p[0] === 'studio') return { name: 'studio' };
  return { name: 'catalogue' };
}
export const go = (path: string) => { location.hash = '#/' + path; };

export function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [member, setMember] = useState<boolean | null>(null);
  const [route, setRoute] = useState<Route>(() => parse(location.hash));

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    const onHash = () => { setRoute(parse(location.hash)); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => { data.subscription.unsubscribe(); window.removeEventListener('hashchange', onHash); };
  }, []);

  useEffect(() => {
    if (!session) { setMember(null); return; }
    supabase.rpc('am_i_team_member').then(({ data, error }) => setMember(!error && data === true));
  }, [session?.user.id]);

  if (session === undefined) return <div className="page"><Header /><Toast /></div>;
  if (!session) return <div className="page"><Header /><Login /><Toast /></div>;
  const email = session.user.email ?? '';
  if (member === null) return <div className="page"><Header email={email} /></div>;
  if (!member) return (
    <div className="page">
      <Header email={email} />
      <main className="content narrow-msg">
        <h1 className="title">No access</h1>
        <p className="muted">{email} is not in the team. Ask an admin to add it to <code>team_members</code>.</p>
      </main>
    </div>
  );

  const section = route.name.startsWith('studio') ? 'studio' : 'catalogue';
  return (
    <div className="page">
      <Header section={section} email={email} demo={section === 'studio'} />
      <Toast />
      {route.name === 'catalogue' && <Catalogue />}
      {route.name === 'details' && <Details key={route.id} id={route.id} />}
      {route.name === 'edit' && <Edit key={route.id} id={route.id} />}
      {route.name === 'studio' && <Studio />}
      {route.name === 'studio-upload' && <StudioUpload key={route.id} id={route.id} />}
    </div>
  );
}
