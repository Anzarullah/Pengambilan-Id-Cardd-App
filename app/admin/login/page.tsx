import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase-server';
import ThemeToggle from '@/components/ThemeToggle';

export default async function LoginPage({
  searchParams,
}: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  async function login(formData: FormData) {
    'use server';
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(formData.get('email') ?? ''),
      password: String(formData.get('password') ?? ''),
    });
    if (error) redirect('/admin/login?error=1');
    redirect('/admin');
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="fixed right-3 top-3"><ThemeToggle /></div>
      <form action={login} className="card w-full max-w-sm space-y-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Login Admin</h1>
          <p className="text-sm text-muted">Pengambilan ID Card</p>
        </div>
        <input name="email" type="email" required placeholder="Email" autoComplete="username" className="input" />
        <input name="password" type="password" required placeholder="Password" autoComplete="current-password" className="input" />
        {error && <p className="alert-err">Email atau password salah.</p>}
        <button className="btn-primary w-full">Masuk</button>
      </form>
    </main>
  );
}