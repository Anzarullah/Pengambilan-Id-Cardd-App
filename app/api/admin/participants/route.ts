import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const q = (new URL(req.url).searchParams.get('q') ?? '').replace(/[%_\\,()]/g, '').trim().slice(0, 60);
  let query = supabaseAdmin
    .from('participants')
    .select('id, nama, tempat_tugas, pickups(status, handed_at)')
    .order('nama').limit(30);
  if (q) query = query.ilike('nama', `%${q}%`);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: 'Gagal memuat' }, { status: 500 });

  const items = (data ?? []).map((r: any) => {
    const k = Array.isArray(r.pickups) ? r.pickups[0] : r.pickups;
    return { id: r.id, nama: r.nama, tempatTugas: r.tempat_tugas,
             status: k?.status ?? 'pending', handedAt: k?.handed_at ?? null };
  });
  return NextResponse.json({ items });
}