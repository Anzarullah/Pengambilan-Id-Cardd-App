import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { createSupabaseServer } from '@/lib/supabase-server';
import AdminNav from '@/components/AdminNav';
import ThemeToggle from '@/components/ThemeToggle';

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
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-3 sm:px-4">
          <span className="hidden font-semibold tracking-tight sm:block">ID Card</span>
          <AdminNav />
          <ThemeToggle />
          <form action={logout}>
            <button className="btn-ghost h-9 !px-3">Keluar</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-3xl p-4 sm:p-6">{children}</main>
    </div>
  );
}