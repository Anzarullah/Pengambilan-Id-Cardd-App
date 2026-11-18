import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase-server';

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
    <main className="min-h-dvh flex items-center justify-center p-4 bg-gray-50">
      <form action={login} className="w-full max-w-sm bg-white rounded-2xl shadow p-6 space-y-3">
        <h1 className="text-xl font-semibold">Login Admin</h1>
        <input name="email" type="email" required placeholder="Email"
          className="w-full border rounded-lg px-3 py-2" />
        <input name="password" type="password" required placeholder="Password"
          className="w-full border rounded-lg px-3 py-2" />
        {error && <p className="text-sm text-red-600">Email atau password salah.</p>}
        <button className="w-full bg-black text-white rounded-lg py-2">Masuk</button>
      </form>
    </main>
  );
}