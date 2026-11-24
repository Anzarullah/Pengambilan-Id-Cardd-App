import { getExportRows } from '@/lib/export-data';

export const dynamic = 'force-dynamic';

const OPTIONS = [
  { label: 'Sudah + Belum (2 sheet / 2 halaman)', scope: 'semua' },
  { label: 'Hanya yang sudah ambil', scope: 'sudah' },
  { label: 'Hanya yang belum ambil', scope: 'belum' },
];

export default async function ExportPage() {
  const rows = await getExportRows();
  const sudah = rows.filter((r) => r.status !== 'pending').length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Export data</h1>
        <p className="text-sm text-muted">Sudah ambil {sudah} · Belum ambil {rows.length - sudah}</p>
      </div>
      {OPTIONS.map((o) => (
        <div key={o.scope} className="card space-y-3">
          <p className="text-sm font-medium">{o.label}</p>
          <div className="grid grid-cols-2 gap-2">
            <a href={`/api/admin/export?format=xlsx&scope=${o.scope}`} className="btn-ghost">Excel (.xlsx)</a>
            <a href={`/api/admin/export?format=pdf&scope=${o.scope}`} className="btn-ghost">PDF</a>
          </div>
        </div>
      ))}
    </div>
  );
}