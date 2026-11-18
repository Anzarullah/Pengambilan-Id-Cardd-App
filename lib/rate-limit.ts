import 'server-only';
import { supabaseAdmin } from '@/lib/supabase-admin';

// true = diizinkan. Tidak atomik sempurna, tetapi cukup untuk skala 100 peserta.
export async function allowRequest(bucket: string, max: number, windowMs: number): Promise<boolean> {
  const since = new Date(Date.now() - windowMs).toISOString();
  const { count, error } = await supabaseAdmin
    .from('rate_limits')
    .select('*', { count: 'exact', head: true })
    .eq('bucket', bucket)
    .gte('created_at', since);
  if (error) throw error;
  if ((count ?? 0) >= max) return false;

  const { error: insErr } = await supabaseAdmin.from('rate_limits').insert({ bucket });
  if (insErr) throw insErr;
  return true;
}