'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Logo } from '@/components/Logo';
import { formatPersonName, isValidPersonName, isValidSpanishPhone, normalizePhone } from '@/lib/validation';

export default function ClientLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [adminSession, setAdminSession] = useState(false);

  useEffect(() => {
    async function checkSession() {
      const supabase = createClient();
      if (!supabase) {
        setCheckingSession(false);
        return;
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setCheckingSession(false);
        return;
      }
      const { data: role } = await supabase.rpc('current_admin_role');
      if (role) {
        setAdminSession(true);
        setError('Tienes una sesión interna de administración abierta. Para usar la zona cliente debes cerrar esa sesión o entrar con una cuenta de cliente distinta.');
        setCheckingSession(false);
        return;
      }
      const { data: customer } = await supabase.rpc('current_customer_profile');
      const customerRow = Array.isArray(customer) ? customer[0] : customer;
      if (customerRow?.email) {
        router.replace('/cliente');
        return;
      }
      setCheckingSession(false);
    }
    checkSession();
  }, [router]);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('admin_session')) {
      setError('La cuenta admin no funciona como cuenta cliente. Son accesos separados. Cierra sesión admin o entra con una cuenta de cliente.');
      setAdminSession(true);
      return;
    }
    if (searchParams.get('missing_customer')) {
      setError('No tienes una cuenta cliente creada. Regístrate para activar tu zona cliente.');
      setMode('register');
    }
  }, []);

  async function logoutCurrentSession() {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setAdminSession(false);
    setError('Sesión cerrada. Ahora puedes entrar o crear una cuenta de cliente.');
    router.refresh();
  }

  async function submit(formData: FormData) {
    setLoading(true);
    setError('');
    setOk('');

    const supabase = createClient();
    if (!supabase) {
      setError('No se pudo conectar con el servicio de acceso.');
      setLoading(false);
      return;
    }

    const email = String(formData.get('email') || '').trim().toLowerCase();

    if (mode === 'reset') {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login/cliente/cambiar-password` });
      setLoading(false);
      if (resetError) {
        setError(resetError.message);
        return;
      }
      setOk('Te hemos enviado un enlace para restablecer tu contraseña.');
      return;
    }
    const password = String(formData.get('password') || '');
    const fullName = formatPersonName(String(formData.get('full_name') || ''));
    const phone = normalizePhone(String(formData.get('phone') || ''));

    if (mode === 'register') {
      if (!isValidPersonName(fullName)) {
        setError('Introduce un nombre válido, sin números ni símbolos.');
        setLoading(false);
        return;
      }
      if (!isValidSpanishPhone(phone)) {
        setError('Introduce un teléfono válido de 9 dígitos, solo números.');
        setLoading(false);
        return;
      }
      const { error: signError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone, account_type: 'customer' } },
      });

      if (signError) {
        setError(signError.message);
        setLoading(false);
        return;
      }

      const response = await fetch('/api/customers/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: fullName, phone }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.error) {
        setError(result?.error || 'No se pudo crear el cliente.');
        setLoading(false);
        return;
      }

      setOk('Cuenta creada correctamente. Si recibes un correo de confirmación, ábrelo antes de entrar en tu zona cliente.');
      setMode('login');
      setLoading(false);
      return;
    }

    const { data: existsData, error: existsError } = await supabase.rpc('customer_account_exists', { p_email: email });
    if (existsError) {
      setError(existsError.message);
      setLoading(false);
      return;
    }
    if (existsData === false) {
      setError('No existe ninguna cuenta de cliente con ese email. Regístrate primero para acceder a tu zona cliente.');
      setLoading(false);
      return;
    }

    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) {
      setError('Email o contraseña incorrectos. Si aún no tienes cuenta, pulsa “Crear cuenta de cliente”.');
      setLoading(false);
      return;
    }

    const { data: role } = await supabase.rpc('current_admin_role');
    if (role) {
      await supabase.auth.signOut();
      setError('Ese correo pertenece al acceso interno de administración, no a una cuenta cliente.');
      setLoading(false);
      return;
    }

    sessionStorage.setItem('rosendo-client-choice-v17', 'done');
    router.replace('/cliente');
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-cream grid place-items-center p-6">
      <form action={submit} className="card w-full max-w-md p-8">
        <div className="mb-8 flex justify-center"><Logo dark /></div>
        <h1 className="serif text-4xl">Zona cliente</h1>
        <p className="mb-6 text-ink/60">Entra para ver tus pedidos, reservas, mensajes y datos.</p>
        {checkingSession ? <p className="mb-4 rounded bg-cream p-3 text-sm text-ink/70">Comprobando sesión...</p> : null}
        {adminSession ? <p className="mb-4 rounded bg-amber-50 p-3 text-sm text-amber-800">Admin y cliente son accesos separados. La cuenta admin no abre zona cliente.</p> : null}
        {mode === 'register' ? (
          <>
            <input name="full_name" className="input mb-4" placeholder="Nombre y apellidos" autoComplete="name" pattern="[A-Za-zÀ-ÖØ-öø-ÿ\' -]{2,80}" title="Solo letras, espacios y guiones" required />
            <input name="phone" className="input mb-4" placeholder="Teléfono" inputMode="numeric" autoComplete="tel" pattern="[0-9]{9}" maxLength={9} onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '').slice(0, 9); }} title="Introduce 9 dígitos, solo números" required />
          </>
        ) : null}
        <input name="email" type="email" className="input mb-4" placeholder="Email" required />
        {mode !== 'reset' ? <input name="password" type="password" className="input mb-4" placeholder="Contraseña" required minLength={6} /> : null}
        {error ? <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        {ok ? <p className="mb-4 rounded bg-green-50 p-3 text-sm text-green-700">{ok}</p> : null}
        <button className="btn btn-primary w-full justify-center" disabled={loading || checkingSession}>{loading ? 'Procesando...' : mode === 'login' ? 'Entrar como cliente' : mode === 'reset' ? 'Enviar enlace' : 'Crear cuenta cliente'}</button>
        {adminSession ? <button type="button" onClick={logoutCurrentSession} className="btn btn-outline mt-3 w-full justify-center">Cerrar sesión actual</button> : null}
        <button type="button" onClick={() => { setError(''); setOk(''); setMode(mode === 'login' ? 'register' : 'login'); }} className="mt-5 text-sm underline">
          {mode === 'login' ? 'Crear cuenta de cliente' : 'Ya tengo cuenta'}
        </button>
        {mode === 'login' ? <button type="button" onClick={() => { setError(''); setOk(''); setMode('reset'); }} className="ml-5 mt-5 text-sm underline">Olvidé mi contraseña</button> : null}
      </form>
    </main>
  );
}
