import { NextResponse } from 'next/server';
import { COOKIE, tokenFor } from '@/lib/auth';

export async function POST(request: Request) {
  const { password } = await request.json().catch(() => ({}));
  const expected = process.env.SITE_PASSWORD;
  if (!expected) return NextResponse.json({ error: 'The site password has not been set up yet.' }, { status: 500 });
  if (typeof password !== 'string' || password.trim().toLowerCase() !== expected.trim().toLowerCase()) {
    await new Promise((r) => setTimeout(r, 800)); // slows down guessing
    return NextResponse.json({ error: 'That is not the family password.' }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE, await tokenFor(expected), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  return response;
}
