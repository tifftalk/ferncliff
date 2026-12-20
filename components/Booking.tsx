'use client';
import { useEffect, useMemo, useState } from 'react';
import { iso, MONTHS, nice, nights, shift } from '@/lib/dates';

type Booking = { id: string; who: string; from: string; to: string; note?: string };
type Person = { name: string; admin?: boolean };

const Chevron = ({ d }: { d: string }) => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export default function Booking({ family }: { family: Person[] }) {
  const now = new Date();
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [editing, setEditing] = useState<Booking | null>(null);
  const [who, setWho] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  const me = family.find((p) => p.name.toLowerCase() === who.trim().toLowerCase());
  const canEdit = (b: Booking) => !!me && (me.admin || me.name === b.who);

  useEffect(() => {
    setWho(localStorage.getItem('ferncliff-who') || '');
    fetch('/api/bookings').then(async (r) => {
      const data = await r.json();
      if (r.ok) setBookings(data.bookings); else { setBookings([]); setError(data.error || 'Could not load the calendar.'); }
    }).catch(() => { setBookings([]); setError('Could not load the calendar.'); });
  }, []);
  useEffect(() => { if (me) localStorage.setItem('ferncliff-who', me.name); }, [me]);

  // While changing a stay, its own days count as open.
  const others = useMemo(() => (bookings || []).filter((b) => b.id !== editing?.id), [bookings, editing]);
  const find = (day: string) => others.find((b) => day >= b.from && day <= b.to);

  const pick = (day: string) => {
    setDone('');
    if (!start || end || day < start) { setStart(day); setEnd(null); setError(''); return; }
    if (day === start) return;
    if (others.some((b) => shift(b.from, -1) <= day && shift(b.to, 1) >= start)) { setError('That stretch runs into another stay or its buffer day. Pick days that are all open.'); return; }
    setEnd(day); setError('');
  };
  const reset = () => { setStart(null); setEnd(null); setEditing(null); setNote(''); setError(''); };

  const send = async (url: string, method: string, body: object, message: string) => {
    setBusy(true); setError('');
    try {
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'That did not work. Try again.'); return; }
      setBookings(data.bookings); reset(); setDone(message);
    } catch { setError('Could not reach the site. Check your connection and try again.'); }
    finally { setBusy(false); }
  };
  const reserve = () => {
    if (!me) { setError('Pick your name from the list first.'); return; }
    if (editing) send(`/api/bookings/${editing.id}`, 'PATCH', { as: me.name, from: start, to: end }, 'Dates changed.');
    else send('/api/bookings', 'POST', { who: me.name, from: start, to: end, note }, 'Booked. It is on the calendar and everyone can see it.');
  };
  const cancel = (b: Booking) => {
    if (!window.confirm(`Cancel ${b.who}'s stay, ${nice(b.from)} to ${nice(b.to)}?`)) return;
    send(`/api/bookings/${b.id}`, 'DELETE', { as: me?.name }, 'Stay cancelled.');
  };
  const change = (b: Booking) => {
    const [y, m] = b.from.split('-').map(Number);
    setEditing(b); setStart(b.from); setEnd(b.to); setYm({ y, m: m - 1 }); setError(''); setDone('');
    document.getElementById('calendar')?.scrollIntoView();
  };

  const first = new Date(ym.y, ym.m, 1).getDay();
  const count = new Date(ym.y, ym.m + 1, 0).getDate();
  const atStart = ym.y === now.getFullYear() && ym.m === now.getMonth();
  const move = (n: number) => { const d = new Date(ym.y, ym.m + n, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }); };
  const hasRange = !!(start && end);
  const n = hasRange ? nights(start!, end!) : 0;
  const upcoming = (bookings || []).filter((b) => b.to >= today).sort((a, b) => a.from.localeCompare(b.from));

  return (
    <>
      <section id="calendar" className="stack" style={{ gap: 20 }}>
        <div className="stack tight">
          <h2>Who has it when</h2>
          <p className="muted" style={{ fontSize: 15 }}>Tap the day you arrive, then the day you leave. The house rests one day between stays.</p>
        </div>
        <div className="split">
          <div className="card cal stack">
            <div className="calhead">
              <button className="sq" aria-label="Previous month" disabled={atStart} onClick={() => move(-1)}><Chevron d="M15 5l-7 7 7 7" /></button>
              <h3 aria-live="polite" style={{ fontSize: 22 }}>{MONTHS[ym.m]} {ym.y}</h3>
              <button className="sq" aria-label="Next month" onClick={() => move(1)}><Chevron d="M9 5l7 7-7 7" /></button>
            </div>
            <div className="grid7 dow">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d}>{d}</div>)}</div>
            <div className="grid7">
              {Array.from({ length: first }, (_, i) => <div key={`b${i}`} />)}
              {Array.from({ length: count }, (_, i) => {
                const day = iso(ym.y, ym.m, i + 1);
                const b = find(day);
                const past = day < today;
                const buffer = !b && !past && !!(find(shift(day, -1)) || find(shift(day, 1)));
                const picked = !!start && (day === start || (!!end && day >= start && day <= end));
                const mine = !!b && !!me && b.who === me.name;
                const cls = picked ? 'picked' : b ? (mine ? 'booked mine' : 'booked') : past ? 'past' : buffer ? 'buffer' : '';
                const label = picked ? (day === start ? 'Arrive' : day === end ? 'Leave' : '') : b ? b.who : buffer ? 'Buffer' : '';
                const state = b ? `booked by ${b.who}` : past ? 'past' : buffer ? 'buffer day' : 'open';
                return (
                  <button key={day} className={`day ${cls}${day === today ? ' today' : ''}`} disabled={bookings === null || past || buffer || !!b} aria-label={`${nice(day)}, ${picked ? 'selected' : state}`} onClick={() => pick(day)}>
                    <b>{i + 1}</b><span>{label}</span>
                  </button>
                );
              })}
            </div>
            <div className="legend">
              <span><i />Open</span>
              <span><i style={{ background: 'var(--booked)', borderColor: '#9DBBA5' }} />Booked</span>
              <span><i style={{ background: 'var(--mine)', borderColor: '#C79A12' }} />Your stay</span>
              <span><i style={{ background: 'var(--rest)', border: '1px dashed #5B665E' }} />Buffer day</span>
              <span><i style={{ background: 'var(--fern)', borderColor: 'var(--fern)' }} />Picking now</span>
            </div>
          </div>

          <div className="card panel stack">
            <h3>{editing ? `Changing ${editing.who}'s stay` : 'Your reservation'}</h3>
            <div className="stack tight">
              <label htmlFor="who">Who is booking?</label>
              <input id="who" className="field" list="family" autoComplete="off" placeholder="Start typing your name" value={who} onChange={(e) => setWho(e.target.value)} />
              <datalist id="family">{family.map((p) => <option key={p.name} value={p.name} />)}</datalist>
              <span className="muted" style={{ fontSize: 12 }}>{who.trim() && !me ? 'Pick a name from the list. Not on it? Ask Andy or Kristin.' : 'Remembered on this device for next time.'}</span>
            </div>
            {!hasRange && <p className="muted" style={{ fontSize: 15, lineHeight: 1.5 }}>{start ? `Arriving ${nice(start)}. Now tap the day you leave.` : 'No days picked yet. Tap an open day on the calendar to start.'}</p>}
            {hasRange && <>
              <div className="stack" style={{ gap: 4 }}>
                <div style={{ fontSize: 17, fontWeight: 600 }}>{nice(start!)} to {nice(end!)}</div>
                <div className="muted" style={{ fontSize: 14 }}>{n} {n === 1 ? 'night' : 'nights'} · Free</div>
              </div>
              {!editing && <div className="stack tight">
                <label htmlFor="note">Note for the family (optional)</label>
                <textarea id="note" className="field" rows={3} maxLength={200} placeholder="Bringing the dog, arriving late…" value={note} onChange={(e) => setNote(e.target.value)} />
              </div>}
              <button className="btn" disabled={busy || !me} onClick={reserve}>{busy ? 'Saving…' : editing ? 'Save new dates' : 'Reserve these days'}</button>
            </>}
            {(start || editing) && <button className="btn ghost" onClick={reset}>{editing ? 'Keep the old dates' : 'Start over'}</button>}
            {error && <p role="alert" className="alert">{error}</p>}
            {done && <p role="status" className="ok">{done}</p>}
          </div>
        </div>
      </section>

      <section className="stack">
        <div className="stack tight">
          <h2>Coming up</h2>
          <p className="muted" style={{ fontSize: 15 }}>Andy and Kristin can change or cancel any stay. Everyone else can only edit stays under their own name.</p>
        </div>
        <div className="card" style={{ padding: '4px 20px' }}>
          {bookings === null && <p className="muted" style={{ padding: '14px 0' }}>Loading…</p>}
          {bookings !== null && upcoming.length === 0 && <p className="muted" style={{ padding: '14px 0' }}>Nothing booked yet. The house is all yours.</p>}
          {upcoming.map((b) => (
            <div className="row" key={b.id}>
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 16px' }}>
                  <span className="who">{b.who}</span>
                  <span className="muted" style={{ fontSize: 15 }}>{nice(b.from)} to {nice(b.to)}</span>
                </div>
                {b.note && <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>{b.note}</div>}
              </div>
              {canEdit(b) && <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn ghost" disabled={busy} onClick={() => change(b)}>Change dates</button>
                <button className="btn ghost" disabled={busy} onClick={() => cancel(b)}>Cancel</button>
              </div>}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
