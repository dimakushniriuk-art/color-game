import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { IconEye, IconEyeOff } from '../components/Icons';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError(error.message === 'Invalid login credentials' ? 'Wrong email or password' : error.message);
    setBusy(false);
  }

  return (
    <main className="login">
      <img className="login-art" src={`${import.meta.env.BASE_URL}painter.png`} alt="" width={140} height={200} />
      <form onSubmit={signIn}>
        <label className="stack">
          <span className="label">Email</span>
          <input className="input" type="email" placeholder="Email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="stack">
          <span className="label">Password</span>
          <span className="input-wrap">
            <input className="input" type={show ? 'text' : 'password'} placeholder="********" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" className="input-icon" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <IconEye /> : <IconEyeOff />}</button>
          </span>
        </label>
        {error && <p className="field-error">{error}</p>}
        <button className="btn dark wide" disabled={busy}>Login</button>
      </form>
    </main>
  );
}
