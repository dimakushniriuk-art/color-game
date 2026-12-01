import { useState } from 'react';
import { LangSwitcher, useT } from '../i18n';
import { supabase } from '../lib/supabase';

export function Login() {
  const { t } = useT();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setMsg({ text: error.message === 'Invalid login credentials' ? t('login.badCreds') : error.message });
    setBusy(false);
  }
  async function magicLink() {
    if (!email.trim()) return setMsg({ text: t('login.needEmail') });
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } });
    setMsg(error ? { text: error.message } : { ok: true, text: t('login.linkSent') });
    setBusy(false);
  }

  return (
    <div className="center">
      <LangSwitcher className="floating" />
      <form className="panel narrow login" onSubmit={signIn}>
        <div className="brand big">Color Game <span>Admin</span></div>
        <p className="muted">{t('login.subtitle')}</p>
        <label>{t('login.email')}<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>{t('login.password')}<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button disabled={busy || !password}>{t('login.signIn')}</button>
        <button type="button" className="link" disabled={busy} onClick={magicLink}>{t('login.magic')}</button>
        {msg && <p className={msg.ok ? 'ok' : 'err'}>{msg.text}</p>}
      </form>
    </div>
  );
}
