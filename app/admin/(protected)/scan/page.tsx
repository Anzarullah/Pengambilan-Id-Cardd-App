'use client';
import { useEffect, useRef, useState } from 'react';
import type QrScannerType from 'qr-scanner';

type Res = {
  result: 'handed_over' | 'already' | 'invalid' | 'error';
  participantId?: string; nama?: string; tempatTugas?: string;
  handedAt?: string; message?: string;
};

const TOKEN_RE = /\/c\/([A-Za-z0-9_-]{43})(?:[/?#]|$)/;

export default function ScanPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const busyRef = useRef(false);
  const lastRef = useRef({ token: '', at: 0 });
  const [device, setDevice] = useState('Meja 1');
  const deviceRef = useRef(device);
  deviceRef.current = device;

  const [res, setRes] = useState<Res | null>(null);
  const [camErr, setCamErr] = useState('');
  const [count, setCount] = useState(0);

  async function onScan(data: string) {
    const m = TOKEN_RE.exec(data);
    if (!m) return;
    const token = m[1];
    const now = Date.now();
    if (busyRef.current || (lastRef.current.token === token && now - lastRef.current.at < 5000)) return;
    busyRef.current = true;
    lastRef.current = { token, at: now };
    try {
      const r = await fetch('/api/admin/scan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, device: deviceRef.current }),
      });
      const d = await r.json();
      if (!r.ok) {
        lastRef.current.token = '';
        setRes({ result: 'error', message: d.error ?? 'Gagal memproses' });
      } else {
        setRes(d);
        navigator.vibrate?.(d.result === 'handed_over' ? 120 : [120, 80, 120]);
        if (d.result === 'handed_over') setCount((c) => c + 1);
      }
    } catch {
      lastRef.current.token = '';
      setRes({ result: 'error', message: 'Koneksi gagal. Scan ulang.' });
    } finally {
      busyRef.current = false;
    }
  }

  useEffect(() => {
    let scanner: QrScannerType | undefined;
    let wake: WakeLockSentinel | undefined;
    let cancelled = false;
    (async () => {
      const QrScanner = (await import('qr-scanner')).default;
      if (cancelled || !videoRef.current) return;
      scanner = new QrScanner(videoRef.current, (r) => onScan(r.data), {
        preferredCamera: 'environment', maxScansPerSecond: 8,
        returnDetailedScanResult: true, highlightScanRegion: true,
      });
      try { await scanner.start(); }
      catch { setCamErr('Kamera tidak bisa dibuka. Izinkan akses kamera (wajib HTTPS).'); }
      try { wake = await navigator.wakeLock?.request('screen'); } catch { /* tidak didukung */ }
    })();
    return () => { cancelled = true; scanner?.destroy(); wake?.release(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function undo() {
    if (!res?.participantId) return;
    const reason = window.prompt('Alasan membatalkan (misal: salah scan)?');
    if (!reason) return;
    const r = await fetch('/api/admin/undo', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participantId: res.participantId, reason }),
    });
    if (r.ok) { setRes(null); setCount((c) => Math.max(0, c - 1)); lastRef.current.token = ''; }
    else window.alert('Gagal membatalkan');
  }

    const tone =
    res?.result === 'handed_over' ? 'bg-ok text-ok-fg'
    : res?.result === 'already' ? 'bg-warn text-warn-fg'
    : 'bg-err text-err-fg';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-sm">
        <div className="w-32">
          <input value={device} onChange={(e) => setDevice(e.target.value)} maxLength={40}
            className="input !py-1.5" aria-label="Label meja" />
        </div>
        <span className="text-muted">Discan sesi ini: <b className="text-fg">{count}</b></span>
      </div>

      <video ref={videoRef} className="aspect-square w-full rounded-2xl bg-black object-cover" muted playsInline />
      {camErr && <p className="alert-err">{camErr}</p>}

      {res && (
        <div className={`space-y-1 rounded-2xl p-4 ${tone}`}>
          {res.result === 'handed_over' && (<>
            <p className="text-xs font-semibold tracking-wide">SERAHKAN KARTU</p>
            <p className="text-2xl font-bold leading-tight">{res.nama}</p>
            <p className="text-lg">{res.tempatTugas}</p>
          </>)}
          {res.result === 'already' && (<>
            <p className="text-xs font-semibold tracking-wide">SUDAH DIAMBIL</p>
            <p className="text-xl font-bold">{res.nama}</p>
            <p>{res.tempatTugas}</p>
            <p className="text-sm">Sejak {res.handedAt ? new Date(res.handedAt).toLocaleString('id-ID') : '-'}</p>
          </>)}
          {res.result === 'invalid' && <p className="font-semibold">QR tidak valid atau kedaluwarsa. Gunakan menu Daftar.</p>}
          {res.result === 'error' && <p className="font-semibold">{res.message}</p>}
          {(res.result === 'handed_over' || res.result === 'already') && (
            <button onClick={undo} className="mt-2 text-sm underline">Batalkan (salah scan)</button>
          )}
        </div>
      )}
    </div>
  );
}