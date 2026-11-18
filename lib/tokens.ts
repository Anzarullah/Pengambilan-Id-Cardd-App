import 'server-only';
import { randomBytes, createHash } from 'crypto';
import { supabaseAdmin } from '@/lib/supabase-admin';

export const generateToken = () => randomBytes(32).toString('base64url'); // 43 karakter
export const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');

export type TokenLookup =
  | { valid: false }
  | {
      valid: true;
      participantId: string;
      nama: string;
      tempatTugas: string;
      status: 'pending' | 'handed_over' | 'confirmed';
    };

export async function lookupToken(token: string): Promise<TokenLookup> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return { valid: false };

  const { data: t } = await supabaseAdmin
    .from('qr_tokens')
    .select('participant_id, revoked, expires_at')
    .eq('token_hash', sha256(token))
    .maybeSingle();

  if (!t || t.revoked || new Date(t.expires_at) < new Date()) return { valid: false };

  const [{ data: p }, { data: k }] = await Promise.all([
    supabaseAdmin.from('participants').select('id, nama, tempat_tugas').eq('id', t.participant_id).single(),
    supabaseAdmin.from('pickups').select('status').eq('participant_id', t.participant_id).single(),
  ]);
  if (!p || !k) return { valid: false };

  return { valid: true, participantId: p.id, nama: p.nama, tempatTugas: p.tempat_tugas, status: k.status };
}