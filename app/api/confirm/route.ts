import { NextResponse } from 'next/server';
import { lookupToken, sha256 } from '@/lib/tokens';
import { allowRequest } from '@/lib/rate-limit';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const token = String(body.token ?? '');
  const collector = String(body.collector ?? '').trim().slice(0, 100);

  const info = await lookupToken(token);
  if (!info.valid) return NextResponse.json({ error: 'Tautan tidak valid' }, { status: 404 });

  if (!(await allowRequest(`confirm:${sha256(token)}`, 10, 60 * 60 * 1000)))
    return NextResponse.json({ error: 'Terlalu banyak percobaan' }, { status: 429 });

  const { data, error } = await supabaseAdmin.rpc('confirm_pickup', {
    p_participant: info.participantId, p_collector: collector,
  });
  const row = data?.[0];
  if (error || !row) return NextResponse.json({ error: 'Gagal memproses' }, { status: 500 });

  if (row.ok) return NextResponse.json({ ok: true, status: 'confirmed' });
  return NextResponse.json({
    ok: false,
    status: row.new_status,
    error: row.new_status === 'pending'
      ? 'Kartu belum discan di meja. Tunggu sampai QR kamu discan petugas.'
      : undefined,
  });
}