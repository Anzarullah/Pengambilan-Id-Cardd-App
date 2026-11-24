import { supabaseAdmin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const [total, handed] = await Promise.all([
    supabaseAdmin.from('participants').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('pickups').select('*', { count: 'exact', head: true }).neq('status', 'pending'),
  ]);
  const t = total.count ?? 0;
  const h = handed.count ?? 0;
  const pct = t ? Math.round((h / t) * 100) : 0;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold tracking-tight">Ringkasan</h1>
      <div className="grid grid-cols-3 gap-3">
        {[['Total', t], ['Sudah ambil', h], ['Belum', t - h]].map(([label, val]) => (
          <div key={label as string} className="card !p-4">
            <p className="text-xs text-muted">{label}</p>
            <p className="text-2xl font-semibold tabular-nums sm:text-3xl">{val}</p>
          </div>
        ))}
      </div>
      <div className="card space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted">Progres pengambilan</span>
          <span className="font-medium tabular-nums">{pct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-subtle">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}