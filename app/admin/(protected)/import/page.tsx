'use client';
import { useState } from 'react';

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(commit: boolean) {
    if (!file) return;
    setBusy(true);
    const fd = new FormData();
    fd.append('file', file);
    if (commit) fd.append('commit', 'true');
    try {
      const res = await fetch('/api/admin/import', { method: 'POST', body: fd });
      const data = await res.json();
      setOut(`HTTP ${res.status}\n` + JSON.stringify(data, null, 2));
    } catch {
      setOut('Gagal menghubungi server');
    }
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold tracking-tight">Import peserta dari Excel</h1>
      <div className="card space-y-3">
        <input type="file" accept=".xlsx,.xls,.csv" onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-subtle file:px-3 file:py-2 file:text-sm file:font-medium file:text-fg" />
        <div className="grid grid-cols-2 gap-2">
          <button disabled={!file || busy} onClick={() => run(false)} className="btn-ghost">Preview</button>
          <button disabled={!file || busy} onClick={() => run(true)} className="btn-primary">Commit</button>
        </div>
      </div>
      {out && <pre className="max-h-96 overflow-auto rounded-xl border border-line bg-subtle p-3 text-xs text-fg">{out}</pre>}
    </div>
  );
}