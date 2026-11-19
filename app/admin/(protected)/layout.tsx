import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { createSupabaseServer } from '@/lib/supabase-server';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) redirect('/admin/login');

  async function logout() {
    'use server';
    const supabase = await createSupabaseServer();
    await supabase.auth.signOut();
    redirect('/admin/login');
  }

  return (
    <div className="min-h-dvh bg-gray-50">
      <header className="flex items-center justify-between gap-3 bg-white border-b px-4 py-3">
        <nav className="flex gap-4 text-sm">
          <Link href="/admin" className="font-medium">Dashboard</Link>
          <Link href="/admin/import">Import Excel</Link>
          <Link href="/admin/scan">Scan</Link>
          <Link href="/admin/daftar">Daftar</Link>
          <Link href="/admin/export">Export</Link>
        </nav>
        <form action={logout}>
          <button className="text-sm text-gray-600 underline">Keluar</button>
        </form>
      </header>
      <div className="p-4 max-w-3xl mx-auto">{children}</div>
    </div>
  );
}