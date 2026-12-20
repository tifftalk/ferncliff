'use client';
import { useEffect, useState } from 'react';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const signIn = async (password: string) => {
    setBusy(true); setError('');
    const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    if (res.ok) { window.location.href = '/'; return; }
    setError((await res.json().catch(() => ({}))).error || 'Something went wrong. Try again.');
    setBusy(false);
  };
  const submit = (e: React.FormEvent) => { e.preventDefault(); signIn(password); };
  // A shared link like /login#the-password signs in by itself. The part after # never reaches the server or its logs.
  useEffect(() => {
    let fromLink = window.location.hash.slice(1);
    try { fromLink = decodeURIComponent(fromLink); } catch {}
    if (!fromLink) return;
    window.history.replaceState(null, '', window.location.pathname);
    setPassword(fromLink);
    signIn(fromLink);
  }, []);
  return (
    <div className="center">
      <form onSubmit={submit} className="card stack" style={{ width: '100%', maxWidth: 400, padding: 32, gap: 20 }}>
        <div className="stack tight">
          <div className="small" style={{ fontWeight: 600, color: 'var(--fern)' }}>3004 Ferncliff</div>
          <h1 style={{ fontSize: 32 }}>Family sign in</h1>
        </div>
        <p className="muted" style={{ fontSize: 15, lineHeight: 1.5 }}>One password for the whole family. Enter it once and this device stays signed in.</p>
        <div className="stack tight">
          <label htmlFor="pw">Family password</label>
          <input id="pw" className="field" type="password" autoComplete="current-password" autoFocus required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p role="alert" className="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Come in'}</button>
        <p className="muted small">Forgot it? Ask Andy or Kristin.</p>
      </form>
    </div>
  );
}
