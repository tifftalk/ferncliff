import { NextResponse } from 'next/server';
import { cancel, change } from '@/lib/bookings';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const result = await change((await params).id, await request.json().catch(() => ({})));
  return result.ok ? NextResponse.json(result) : NextResponse.json({ error: result.error }, { status: result.status });
}

export async function DELETE(request: Request, { params }: Ctx) {
  const { as } = await request.json().catch(() => ({}));
  const result = await cancel((await params).id, as);
  return result.ok ? NextResponse.json(result) : NextResponse.json({ error: result.error }, { status: result.status });
}
