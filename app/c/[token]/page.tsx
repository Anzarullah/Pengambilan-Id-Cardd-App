import QRCode from 'qrcode';
import { lookupToken } from '@/lib/tokens';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'ID Card',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
};

const STATUS_TEXT = {
  pending: 'Belum diambil. Tunjukkan QR ini di meja pengambilan.',
  handed_over: 'ID card sudah diserahkan.',
  confirmed: 'Pengambilan sudah dikonfirmasi.',
};

export default async function CardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const info = await lookupToken(token);

  if (!info.valid) {
    return (
      <main className="min-h-dvh flex items-center justify-center p-4">
        <p className="text-center text-gray-700 max-w-xs">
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
    <main className="min-h-dvh flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow p-6 space-y-4 text-center">
        <div>
          <h1 className="text-xl font-semibold">{info.nama}</h1>
          <p className="text-gray-600">{info.tempatTugas}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="QR pengambilan ID card" className="mx-auto w-64 h-64" />
        <p className="text-sm text-gray-700">{STATUS_TEXT[info.status]}</p>
      </div>
    </main>
  );
}