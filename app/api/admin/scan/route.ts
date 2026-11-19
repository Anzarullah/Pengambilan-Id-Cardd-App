import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { lookupToken } from '@/lib/tokens';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const device = String(body.device ?? 'Kiosk').trim().slice(0, 40) || 'Kiosk';

  let participantId: string;
  if (typeof body.token === 'string') {
    const info = await lookupToken(body.token);
    if (!info.valid) return NextResponse.json({ result: 'invalid' });
    participantId = info.participantId;
  } else if (typeof body.participantId === 'string' && UUID_RE.test(body.participantId)) {
    participantId = body.participantId;
  } else {
    return NextResponse.json({ error: 'Permintaan tidak valid' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin.rpc('handover_participant', {
    p_participant: participantId, p_admin: admin.id, p_device: device,
  });
  const row = data?.[0];
  if (error || !row) return NextResponse.json({ error: 'Gagal memproses' }, { status: 500 });

  const { data: p } = await supabaseAdmin
    .from('participants').select('nama, tempat_tugas').eq('id', participantId).single();

  return NextResponse.json({
    result: row.ok ? 'handed_over' : 'already',
    participantId,
    nama: p?.nama, tempatTugas: p?.tempat_tugas,
    status: row.status, handedAt: row.handed_at,
  });
}