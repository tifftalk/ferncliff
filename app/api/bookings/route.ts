import { NextResponse } from 'next/server';
import { create, load } from '@/lib/bookings';

export const dynamic = 'force-dynamic';

export async function GET() {
  try { return NextResponse.json({ bookings: await load() }); }
  catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 500 }); }
}

export async function POST(request: Request) {
  const result = await create(await request.json().catch(() => ({})));
  return result.ok ? NextResponse.json(result) : NextResponse.json({ error: result.error }, { status: result.status });
}
