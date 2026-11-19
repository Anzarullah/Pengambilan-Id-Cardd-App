import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const reason = String(body.reason ?? '').trim().slice(0, 200);
  if (typeof body.participantId !== 'string' || reason.length < 3)
    return NextResponse.json({ error: 'Alasan wajib diisi (min. 3 karakter)' }, { status: 400 });

  const { data, error } = await supabaseAdmin.rpc('undo_handover', {
    p_participant: body.participantId, p_admin: admin.id, p_reason: reason,
  });
  if (error) return NextResponse.json({ error: 'Gagal membatalkan' }, { status: 500 });
  return NextResponse.json({ ok: data === true });
}