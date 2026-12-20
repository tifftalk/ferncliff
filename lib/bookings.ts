import { Redis } from '@upstash/redis';
import { promises as fs } from 'fs';
import path from 'path';
import { isIso, nights, shift } from './dates';
import { isAdmin, isFamily } from './family';
import { notify } from './notify';

export type Booking = { id: string; who: string; from: string; to: string; note?: string };

const KEY = 'ferncliff:bookings';
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
// Without Redis (local development) bookings live in a file.
const FILE = path.join(process.cwd(), '.data', 'bookings.json');

export async function load(): Promise<Booking[]> {
  if (redis) return (await redis.get<Booking[]>(KEY)) ?? [];
  if (process.env.VERCEL) throw new Error('No database connected. Add Upstash Redis in the Vercel dashboard.');
  try { return JSON.parse(await fs.readFile(FILE, 'utf8')); } catch { return []; }
}

async function save(list: Booking[]) {
  if (redis) { await redis.set(KEY, list); return; }
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 2));
}

export const MAX_NIGHTS = 30;

// Returns an error message, or null when the dates are fine. One empty day is kept between stays.
function problem(list: Booking[], from: unknown, to: unknown, ignoreId?: string): string | null {
  if (!isIso(from) || !isIso(to)) return 'Those dates are not valid.';
  if (to <= from) return 'Pick an arrival day and a later departure day.';
  if (nights(from, to) > MAX_NIGHTS) return `Stays can be at most ${MAX_NIGHTS} nights.`;
  const yesterday = shift(new Date().toISOString().slice(0, 10), -1);
  if (from < yesterday) return 'That stay starts in the past.';
  const clash = list.some((b) => b.id !== ignoreId && shift(b.from, -1) <= to && shift(b.to, 1) >= from);
  return clash ? 'That stretch runs into another stay or its buffer day.' : null;
}

type Result = { ok: true; bookings: Booking[] } | { ok: false; status: number; error: string };
const fail = (status: number, error: string): Result => ({ ok: false, status, error });

export async function create(input: { who?: unknown; from?: unknown; to?: unknown; note?: unknown }): Promise<Result> {
  if (typeof input.who !== 'string' || !isFamily(input.who)) return fail(400, 'Pick your name from the list.');
  const list = await load();
  const error = problem(list, input.from, input.to);
  if (error) return fail(409, error);
  const note = typeof input.note === 'string' ? input.note.trim().slice(0, 200) : '';
  const booking: Booking = { id: crypto.randomUUID(), who: input.who, from: input.from as string, to: input.to as string, ...(note ? { note } : {}) };
  list.push(booking);
  await save(list);
  await notify('booked', booking, booking.who);
  return { ok: true, bookings: list };
}

function allowed(list: Booking[], id: string, as: unknown): Booking | Result {
  if (typeof as !== 'string' || !isFamily(as)) return fail(400, 'Pick your name from the list first.');
  const booking = list.find((b) => b.id === id);
  if (!booking) return fail(404, 'That stay no longer exists.');
  if (booking.who !== as && !isAdmin(as)) return fail(403, `Only ${booking.who}, Andy or Kristin can change that stay.`);
  return booking;
}

export async function change(id: string, input: { as?: unknown; from?: unknown; to?: unknown }): Promise<Result> {
  const list = await load();
  const booking = allowed(list, id, input.as);
  if ('ok' in booking) return booking;
  const error = problem(list, input.from, input.to, id);
  if (error) return fail(409, error);
  const before = { ...booking };
  booking.from = input.from as string;
  booking.to = input.to as string;
  await save(list);
  await notify('changed', booking, input.as as string, before);
  return { ok: true, bookings: list };
}

export async function cancel(id: string, as: unknown): Promise<Result> {
  const list = await load();
  const booking = allowed(list, id, as);
  if ('ok' in booking) return booking;
  const rest = list.filter((b) => b.id !== id);
  await save(rest);
  await notify('cancelled', booking, as as string);
  return { ok: true, bookings: rest };
}
