import { supabaseAdmin } from '@/lib/supabase-admin';

export default async function Dashboard() {
  const [total, handed] = await Promise.all([
    supabaseAdmin.from('participants').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('pickups').select('*', { count: 'exact', head: true }).neq('status', 'pending'),
  ]);

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="bg-white rounded-xl shadow p-4">
        <p className="text-sm text-gray-600">Total peserta</p>
        <p className="text-3xl font-semibold">{total.count ?? 0}</p>
      </div>
      <div className="bg-white rounded-xl shadow p-4">
        <p className="text-sm text-gray-600">Sudah diambil</p>
        <p className="text-3xl font-semibold">{handed.count ?? 0}</p>
      </div>
    </div>
  );
}