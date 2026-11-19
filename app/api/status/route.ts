import { NextResponse } from 'next/server';
import { lookupToken } from '@/lib/tokens';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const info = await lookupToken(String(body.token ?? ''));
  if (!info.valid) return NextResponse.json({ error: 'invalid' }, { status: 404 });
  return NextResponse.json({ status: info.status });
}