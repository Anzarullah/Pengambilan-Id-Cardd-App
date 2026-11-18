import { NextResponse, after } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { generateToken, sha256 } from '@/lib/tokens';
import { allowRequest } from '@/lib/rate-limit';
import { sendQrEmail } from '@/lib/mailer';

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOUR = 60 * 60 * 1000;
const NEUTRAL = {
  message: 'Jika email terdaftar, tautan QR telah dikirim. Periksa juga folder spam.',
};

async function issueAndSend(email: string) {
  const { data: p } = await supabaseAdmin
    .from('participants').select('id, nama').eq('email', email).maybeSingle();
  if (!p) return; // tidak terdaftar: diam

  const token = generateToken();
  const { error } = await supabaseAdmin
    .from('qr_tokens').insert({ participant_id: p.id, token_hash: sha256(token) });
  if (error) throw error;

  await supabaseAdmin.from('audit_log').insert({ participant_id: p.id, action: 'issue_qr' });

  const base = (process.env.NEXT_PUBLIC_APP_URL ?? '').replace(/\/$/, '');
  await sendQrEmail({ to: email, nama: p.nama, link: `${base}/c/${token}` });
}

export async function POST(req: Request) {
  let email = '';
  try {
    const body = await req.json();
    email = String(body.email ?? '').trim().toLowerCase();
  } catch { /* body tidak valid */ }

  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Format email tidak valid' }, { status: 400 });
  }

  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
    const okIp = await allowRequest(`ip:${ip}`, 300, HOUR);
    const okEmail = okIp && (await allowRequest(`email:${sha256(email)}`, 3, HOUR));
    if (!okIp || !okEmail) {
      return NextResponse.json(
        { error: 'Terlalu banyak permintaan. Coba lagi dalam 1 jam.' }, { status: 429 });
    }
  } catch (e) {
    console.error('rate limit error', e);
    return NextResponse.json({ error: 'Terjadi kesalahan, coba lagi.' }, { status: 500 });
  }

  // Kerja sesungguhnya dijalankan setelah respons dikirim, supaya waktu respons
  // email terdaftar dan tidak terdaftar sama (tidak bisa dipakai menebak data peserta).
  after(async () => {
    try { await issueAndSend(email); } catch (e) { console.error('issueAndSend gagal', e); }
  });

  return NextResponse.json(NEUTRAL);
}