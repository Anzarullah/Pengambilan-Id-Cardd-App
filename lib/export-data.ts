import 'server-only';
import { supabaseAdmin } from '@/lib/supabase-admin';

export type ExportRow = {
  nama: string;
  tempatTugas: string;
  status: 'pending' | 'handed_over' | 'confirmed';
  handedAt: string | null;
  petugas: string;
  meja: string;
  confirmedAt: string | null;
  pengambil: string;
};

export const fmt = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString('id-ID', {
        timeZone: 'Asia/Makassar', dateStyle: 'short', timeStyle: 'short',
      }) + ' WITA'
    : '';

export async function getExportRows(): Promise<ExportRow[]> {
  const [{ data: ps, error }, { data: admins }] = await Promise.all([
    supabaseAdmin
      .from('participants')
      .select('nama, tempat_tugas, pickups(status, handed_at, handed_by, device_label, confirmed_at, collector_name)')
      .order('nama')
      .limit(1000),
    supabaseAdmin.from('admins').select('user_id, nama'),
  ]);
  if (error) throw error;

  const adminName = new Map((admins ?? []).map((a) => [a.user_id, a.nama ?? '']));

  return (ps ?? []).map((r: any) => {
    const k = Array.isArray(r.pickups) ? r.pickups[0] : r.pickups;
    return {
      nama: r.nama,
      tempatTugas: r.tempat_tugas,
      status: k?.status ?? 'pending',
      handedAt: k?.handed_at ?? null,
      petugas: k?.handed_by ? adminName.get(k.handed_by) ?? '' : '',
      meja: k?.device_label ?? '',
      confirmedAt: k?.confirmed_at ?? null,
      pengambil: k?.collector_name ?? '',
    };
  });
}