import { nice, nights, parse } from './dates';

type Stay = { who: string; from: string; to: string; note?: string };

const span = (s: Stay) => `${nice(s.from)} to ${nice(s.to)}, ${parse(s.to).getFullYear()} (${nights(s.from, s.to)} nights)`;

// Emails the house owner when a stay is booked, changed or cancelled.
// Needs RESEND_API_KEY and NOTIFY_EMAIL. A failed email never blocks the booking itself.
export async function notify(kind: 'booked' | 'changed' | 'cancelled', stay: Stay, by: string, before?: Stay) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;
  const lines = [
    kind === 'booked' ? `${stay.who} booked a stay.` : `${by} ${kind} ${by === stay.who ? 'their' : `${stay.who}'s`} stay.`,
    '',
    kind === 'changed' && before ? `Was: ${span(before)}\nNow: ${span(stay)}` : `Dates: ${span(stay)}`,
    ...(stay.note ? [`Note: ${stay.note}`] : []),
    '',
    'Calendar: https://ferncliff.vercel.app',
  ];
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM || 'Ferncliff house <onboarding@resend.dev>',
        to: to.split(',').map((s) => s.trim()).filter(Boolean),
        subject: `Ferncliff: ${stay.who} ${kind}, ${nice(stay.from)} to ${nice(stay.to)}`,
        text: lines.join('\n'),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error('Booking email failed:', res.status, await res.text());
  } catch (e) { console.error('Booking email failed:', e); }
}
