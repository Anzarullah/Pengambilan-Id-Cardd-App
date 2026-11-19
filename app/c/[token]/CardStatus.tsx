'use client';
import { useEffect, useState } from 'react';

type Status = 'pending' | 'handed_over' | 'confirmed';

export default function CardStatus({ token, initialStatus }: { token: string; initialStatus: Status }) {
  const [status, setStatus] = useState<Status>(initialStatus);
  const [collector, setCollector] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (status === 'confirmed') return;
    const id = setInterval(async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('/api/status', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        if (res.ok) { const d = await res.json(); if (d.status) setStatus(d.status); }
      } catch { /* abaikan, coba lagi di putaran berikut */ }
    }, 4000);
    return () => clearInterval(id);
  }, [status, token]);

  async function confirm() {
    setBusy(true); setErr('');
    try {
      const res = await fetch('/api/confirm', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, collector }),
      });
      const d = await res.json();
      if (d.status) setStatus(d.status);
      if (!d.ok && d.error) setErr(d.error);
    } catch { setErr('Koneksi gagal. Coba lagi.'); }
    setBusy(false);
  }

  if (status === 'confirmed')
    return <p className="text-sm bg-green-50 text-green-800 rounded-lg p-3">Pengambilan sudah dikonfirmasi. Terima kasih.</p>;

  if (status === 'pending')
    return <p className="text-sm text-gray-700">Belum diambil. Tunjukkan QR ini ke petugas. Setelah discan, kamu bisa keluar antrean dan menekan konfirmasi di halaman ini.</p>;

  return (
    <div className="space-y-3 text-left">
      <p className="text-sm bg-amber-50 text-amber-900 rounded-lg p-3">
        QR sudah discan. Tekan tombol di bawah setelah kartu ada di tanganmu.
      </p>
      <input
        value={collector} onChange={(e) => setCollector(e.target.value)} maxLength={100}
        placeholder="Diambil oleh (opsional, isi jika dititipkan)"
        className="w-full border rounded-lg px-3 py-2 text-sm"
      />
      <button onClick={confirm} disabled={busy}
        className="w-full bg-black text-white rounded-lg py-2 disabled:opacity-50">
        {busy ? 'Memproses...' : 'Saya sudah menerima ID card'}
      </button>
      {err && <p className="text-sm text-red-600">{err}</p>}
    </div>
  );
}