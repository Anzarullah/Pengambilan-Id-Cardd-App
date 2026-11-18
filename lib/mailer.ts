import 'server-only';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export async function sendQrEmail(p: { to: string; nama: string; link: string }) {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.MAIL_FROM?.trim();
  if (apiKey && !from) {
    throw new Error('MAIL_FROM kosong di environment server ini');
  }

  if (!apiKey) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n[DEV MAIL] untuk ${p.nama} <${p.to}>\n${p.link}\n`);
      return;
    }
    throw new Error('Brevo Api Key Belum Dikonfigurasi (BREVO_API_KEY)');
  }

  const replyTo = process.env.MAIL_REPLY_TO;
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: {
        name: process.env.MAIL_FROM_NAME ?? 'Pengambilan ID Card',
        email: process.env.MAIL_FROM,
      },
      to: [{ email: p.to, name: p.nama }],
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      subject: 'QR Pengambilan ID Card MagangHub Batch 3',
      textContent:
        `Halo ${p.nama},\n\nBuka tautan berikut untuk menampilkan QR pengambilan ID card:\n${p.link}\n\n` +
        `Tautan berlaku 30 hari. Jangan bagikan ke orang yang tidak kamu percaya.`,
      htmlContent: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;line-height:1.5">
          <p>Halo <b>${esc(p.nama)}</b>,</p>
          <p>Klik tombol di bawah untuk menampilkan QR pengambilan ID card MagangHub Batch 3.</p>
          <p style="text-align:center;margin:28px 0">
            <a href="${esc(p.link)}" style="background:#000;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none">Buka QR Saya</a>
          </p>
          <p style="font-size:12px;color:#666">Jika tombol tidak berfungsi, salin tautan ini:<br>${esc(p.link)}</p>
          <p style="font-size:12px;color:#666">Tautan berlaku 30 hari. Jangan bagikan ke orang yang tidak kamu percaya.</p>
        </div>`,
    }),
  });

  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}
