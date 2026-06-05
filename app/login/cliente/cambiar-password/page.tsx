'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Logo } from '@/components/Logo';

export default function ChangeClientPassword() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(formData: FormData) {
    setLoading(true);
    setError('');
    const supabase = createClient();
    if (!supabase) {
      setError('No se pudo conectar con el servicio de acceso.');
      setLoading(false);
      return;
    }
    const password = String(formData.get('password') || '');
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace('/login/cliente');
  }

  return (
    <main className="min-h-screen bg-cream grid place-items-center p-6">
      <form action={submit} className="card w-full max-w-md p-8">
        <div className="mb-8 flex justify-center"><Logo dark /></div>
        <h1 className="serif text-4xl">Nueva contraseña</h1>
        <p className="mb-6 text-ink/60">Escribe una nueva contraseña para volver a entrar en tu zona cliente.</p>
        <input name="password" type="password" minLength={8} className="input mb-4" placeholder="Nueva contraseña" required />
        {error ? <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        <button className="btn btn-primary w-full justify-center" disabled={loading}>{loading ? 'Guardando...' : 'Guardar contraseña'}</button>
      </form>
    </main>
  );
}
