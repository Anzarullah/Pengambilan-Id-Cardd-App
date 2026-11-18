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
    <div className="space-y-3">
      <h1 className="text-lg font-semibold">Import peserta dari Excel</h1>
      <input type="file" accept=".xlsx,.xls,.csv"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <div className="flex gap-2">
        <button disabled={!file || busy} onClick={() => run(false)}
          className="border rounded-lg px-4 py-2 disabled:opacity-50">Preview</button>
        <button disabled={!file || busy} onClick={() => run(true)}
          className="bg-black text-white rounded-lg px-4 py-2 disabled:opacity-50">Commit</button>
      </div>
      {out && <pre className="bg-white rounded-lg p-3 text-xs overflow-auto max-h-96">{out}</pre>}
    </div>
  );
}