'use client';
import { useCallback, useEffect, useState } from 'react';

type Item = { id: string; nama: string; tempatTugas: string; status: 'pending' | 'handed_over' | 'confirmed'; handedAt: string | null };
const LABEL = { pending: 'Belum', handed_over: 'Diserahkan', confirmed: 'Dikonfirmasi' };
const BADGE = { pending: 'bg-subtle text-muted', handed_over: 'bg-info text-info-fg', confirmed: 'bg-ok text-ok-fg' };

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
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama..." className="input" />
      {msg && <p className="alert-info">{msg}</p>}
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.id} className="card flex items-center justify-between gap-3 !p-3">
            <div className="min-w-0 space-y-1">
              <p className="truncate font-medium">{i.nama}</p>
              <p className="truncate text-sm text-muted">{i.tempatTugas}</p>
              <span className={`badge ${BADGE[i.status]}`}>{LABEL[i.status]}</span>
            </div>
            {i.status === 'pending'
              ? <button onClick={() => handover(i.id)} className="btn-primary shrink-0 !px-3 !py-1.5">Serahkan</button>
              : <button onClick={() => undo(i.id)} className="btn-ghost shrink-0 !px-3 !py-1.5">Undo</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}