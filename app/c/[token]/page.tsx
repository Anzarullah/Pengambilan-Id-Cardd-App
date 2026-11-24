import QRCode from 'qrcode';
import { lookupToken } from '@/lib/tokens';
import ThemeToggle from '@/components/ThemeToggle';
import CardStatus from './CardStatus';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'ID Card',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
};

export default async function CardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const info = await lookupToken(token);

  if (!info.valid) {
    return (
      <main className="grid min-h-dvh place-items-center p-4">
        <div className="fixed right-3 top-3"><ThemeToggle /></div>
        <p className="max-w-xs text-center text-muted">
          Tautan tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru di halaman utama.
        </p>
      </main>
    );
  }

  const base = (process.env.NEXT_PUBLIC_APP_URL ?? '').replace(/\/$/, '');
  const qr = await QRCode.toDataURL(`${base}/c/${token}`, {
    width: 360, margin: 2, errorCorrectionLevel: 'M',
  });

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="fixed right-3 top-3"><ThemeToggle /></div>
      <div className="card w-full max-w-sm space-y-5 text-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted">MagangHub Batch 3</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">{info.nama}</h1>
          <p className="text-sm text-muted">{info.tempatTugas}</p>
        </div>
        {/* Kotak putih permanen: QR harus gelap di atas terang agar terbaca scanner, apa pun temanya */}
        <div className="mx-auto w-fit rounded-2xl bg-white p-2 ring-1 ring-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR pengambilan ID card" className="h-60 w-60 sm:h-64 sm:w-64" />
        </div>
        <CardStatus token={token} initialStatus={info.status} />
      </div>
    </main>
  );
}