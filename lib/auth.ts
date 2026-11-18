import 'server-only';
import { createSupabaseServer } from '@/lib/supabase-server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function requireAdmin(_req?: Request): Promise<{ id: string; email?: string } | null> {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser(); // validasi ke server Supabase, bukan sekadar baca cookie
  if (!user) return null;

  const { data } = await supabaseAdmin
    .from('admins').select('user_id').eq('user_id', user.id).maybeSingle();

  return data ? { id: user.id, email: user.email } : null;
}