// app/api/admin/import/route.ts
import { NextResponse } from 'next/server';
import { parseParticipantsExcel } from '@/lib/excel-import';
import { requireAdmin } from '@/lib/auth';          // verifikasi sesi + cek tabel admins (Fase 2)
import { supabaseAdmin } from '@/lib/supabase-admin'; // service_role, file ini server-only

const MAX_BYTES = 2 * 1024 * 1024;

export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const form = await req.formData();
  const file = form.get('file');
  const commit = form.get('commit') === 'true';

  if (!(file instanceof File)) return NextResponse.json({ error: 'File tidak ada' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'File terlalu besar' }, { status: 413 });
  if (!/\.(xlsx|xls|csv)$/i.test(file.name)) return NextResponse.json({ error: 'Format harus xlsx/xls/csv' }, { status: 400 });

  const result = parseParticipantsExcel(await file.arrayBuffer());

  if (!commit) return NextResponse.json({ preview: true, ...result });
  if (result.errors.length > 0)
    return NextResponse.json({ error: 'Perbaiki error di Excel dulu', ...result }, { status: 422 });

  // Upsert berdasarkan email; tabel pickups tidak disentuh sehingga status aman
  const { error } = await supabaseAdmin
    .from('participants')
    .upsert(result.valid, { onConflict: 'email' });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabaseAdmin.from('audit_log').insert({
    actor: admin.id, action: 'import',
    detail: { inserted_or_updated: result.valid.length, duplicates_skipped: result.duplicates.length },
  });

  return NextResponse.json({ committed: true, count: result.valid.length, duplicates: result.duplicates });
}