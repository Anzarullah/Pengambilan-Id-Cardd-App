import { getExportRows } from '@/lib/export-data';

export const dynamic = 'force-dynamic';

export default async function ExportPage() {
  const rows = await getExportRows();
  const sudah = rows.filter((r) => r.status !== 'pending').length;
  const belum = rows.length - sudah;

  const Btn = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href} className="border rounded-lg px-4 py-2 text-sm text-center bg-white">{children}</a>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Export data pengambilan</h1>
      <p className="text-sm text-gray-600">Sudah ambil: <b>{sudah}</b> · Belum ambil: <b>{belum}</b></p>

      {[
        { label: 'Sudah + Belum (2 sheet / 2 halaman)', scope: 'semua' },
        { label: 'Hanya yang sudah ambil', scope: 'sudah' },
        { label: 'Hanya yang belum ambil', scope: 'belum' },
      ].map((o) => (
        <div key={o.scope} className="bg-white rounded-xl shadow p-4 space-y-2">
          <p className="font-medium text-sm">{o.label}</p>
          <div className="grid grid-cols-2 gap-2">
            <Btn href={`/api/admin/export?format=xlsx&scope=${o.scope}`}>Excel (.xlsx)</Btn>
            <Btn href={`/api/admin/export?format=pdf&scope=${o.scope}`}>PDF</Btn>
          </div>
        </div>
      ))}
    </div>
  );
}