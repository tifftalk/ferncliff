'use client';
import Link from 'next/link';

export default function Header() {
  const signOut = async () => { await fetch('/api/logout', { method: 'POST' }); window.location.href = '/login'; };
  return (
    <header className="header">
      <Link href="/" className="brand">3004 Ferncliff</Link>
      <nav className="nav">
        <Link href="/#calendar">Calendar</Link>
        <Link href="/rules">House rules</Link>
        <button className="linkbtn" onClick={signOut}>Sign out</button>
      </nav>
    </header>
  );
}
