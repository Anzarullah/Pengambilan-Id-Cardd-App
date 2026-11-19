'use client';
import { useCallback, useEffect, useState } from 'react';

type Item = { id: string; nama: string; tempatTugas: string; status: 'pending' | 'handed_over' | 'confirmed'; handedAt: string | null };
const LABEL = { pending: 'Belum', handed_over: 'Diserahkan', confirmed: 'Dikonfirmasi' };

export default function DaftarPage() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/participants?q=${encodeURIComponent(q)}`);
    if (r.ok) setItems((await r.json()).items);
  }, [q]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  async function handover(id: string) {
    const r = await fetch('/api/admin/scan', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participantId: id, device: 'Manual' }),
    });
    const d = await r.json();
    setMsg(d.result === 'handed_over' ? `Diserahkan: ${d.nama}` : d.result === 'already' ? `${d.nama} sudah diambil sebelumnya` : 'Gagal');
    load();
  }

  async function undo(id: string) {
    const reason = window.prompt('Alasan membatalkan?');
    if (!reason) return;
    const r = await fetch('/api/admin/undo', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participantId: id, reason }),
    });
    setMsg(r.ok ? 'Dibatalkan' : 'Gagal membatalkan');
    load();
  }

  return (
    <div className="space-y-3">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama..."
        className="w-full border rounded-lg px-3 py-2" />
      {msg && <p className="text-sm bg-blue-50 text-blue-900 rounded-lg p-2">{msg}</p>}
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.id} className="bg-white rounded-xl shadow p-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium truncate">{i.nama}</p>
              <p className="text-sm text-gray-600 truncate">{i.tempatTugas} · {LABEL[i.status]}</p>
            </div>
            {i.status === 'pending'
              ? <button onClick={() => handover(i.id)} className="bg-black text-white rounded-lg px-3 py-1.5 text-sm shrink-0">Serahkan</button>
              : <button onClick={() => undo(i.id)} className="border rounded-lg px-3 py-1.5 text-sm shrink-0">Undo</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}