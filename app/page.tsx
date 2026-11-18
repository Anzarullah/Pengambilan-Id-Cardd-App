'use client';
import { useState } from 'react';

type State = 'idle' | 'loading' | 'done' | 'error';

export default function Home() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<State>('idle');
  const [msg, setMsg] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('loading');
    try {
      const res = await fetch('/api/request-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMsg(data.message ?? data.error ?? 'Terjadi kesalahan');
      setState(res.ok ? 'done' : 'error');
    } catch {
      setMsg('Tidak bisa terhubung ke server. Coba lagi.');
      setState('error');
    }
  }

  return (
    <main className="min-h-dvh flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow p-6 space-y-4">
        <h1 className="text-xl font-semibold">Pengambilan ID Card</h1>
        <p className="text-sm text-gray-600">
          Masukkan email yang terdaftar. Tautan berisi QR akan dikirim ke email tersebut.
        </p>

        {state === 'done' ? (
          <p className="text-sm bg-green-50 text-green-800 rounded-lg p-3">{msg}</p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input
              type="email" required autoComplete="email" placeholder="email@contoh.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
            <button
              disabled={state === 'loading'}
              className="w-full bg-black text-white rounded-lg py-2 disabled:opacity-50"
            >
              {state === 'loading' ? 'Memproses...' : 'Kirim tautan QR'}
            </button>
            {state === 'error' && <p className="text-sm text-red-600">{msg}</p>}
          </form>
        )}
      </div>
    </main>
  );
}