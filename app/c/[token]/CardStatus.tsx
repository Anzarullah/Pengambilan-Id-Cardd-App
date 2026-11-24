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
    return <p className="alert-ok">Pengambilan sudah dikonfirmasi. Terima kasih.</p>;

  if (status === 'pending')
    return (
      <p className="text-sm text-muted">
        Belum diambil. Tunjukkan QR ini ke petugas. Setelah discan, kamu bisa keluar antrean dan
        menekan konfirmasi di halaman ini.
      </p>
    );

  return (
    <div className="space-y-3 text-left">
      <p className="alert-warn">QR sudah discan. Tekan tombol di bawah setelah kartu ada di tanganmu.</p>
      <input value={collector} onChange={(e) => setCollector(e.target.value)} maxLength={100}
        placeholder="Diambil oleh (opsional, isi jika dititipkan)" className="input" />
      <button onClick={confirm} disabled={busy} className="btn-primary w-full">
        {busy ? 'Memproses...' : 'Saya sudah menerima ID card'}
      </button>
      {err && <p className="alert-err">{err}</p>}
    </div>
  );
}