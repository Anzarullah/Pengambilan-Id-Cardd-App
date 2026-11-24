'use client';
import { useState } from 'react';
import ThemeToggle from '@/components/ThemeToggle';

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
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="fixed right-3 top-3"><ThemeToggle /></div>
      <div className="w-full max-w-sm space-y-6">
        <header className="space-y-1 text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-muted">MagangHub Batch 3</p>
          <h1 className="text-2xl font-semibold tracking-tight">Pengambilan ID Card</h1>
        </header>

        <div className="card space-y-4">
          <p className="text-sm text-muted">
            Masukkan email yang terdaftar. Tautan berisi QR akan dikirim ke email tersebut.
          </p>
          {state === 'done' ? (
            <p className="alert-ok">{msg}</p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <input type="email" required autoComplete="email" placeholder="email@contoh.com"
                value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
              <button disabled={state === 'loading'} className="btn-primary w-full">
                {state === 'loading' ? 'Memproses...' : 'Kirim tautan QR'}
              </button>
              {state === 'error' && <p className="alert-err">{msg}</p>}
            </form>
          )}
        </div>
      </div>
    </main>
  );
}