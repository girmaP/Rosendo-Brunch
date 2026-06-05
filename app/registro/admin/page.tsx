'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Logo } from '@/components/Logo';

export default function AdminRegister(){
  const params=typeof window!=='undefined'?new URLSearchParams(window.location.search):new URLSearchParams();
  const token=params.get('token')||'';
  const router=useRouter();
  const[error,setError]=useState('');
  const[ok,setOk]=useState('');
  const[loading,setLoading]=useState(false);

  async function submit(formData:FormData){
    setLoading(true);setError('');setOk('');
    const supabase=createClient();
    if(!supabase){setError('El acceso todavía no está configurado');setLoading(false);return}
    const email=String(formData.get('email')).trim().toLowerCase();
    const password=String(formData.get('password'));
    const full_name=String(formData.get('full_name')).trim();
    if(!token){setError('Falta el token de invitación. Abre el enlace completo recibido por correo.');setLoading(false);return}

    const { data: signData, error: signError } = await supabase.auth.signUp({email,password,options:{data:{full_name}}});
    if(signError && !signError.message.toLowerCase().includes('registered') && !signError.message.toLowerCase().includes('already')){
      setError(signError.message);setLoading(false);return;
    }

    let hasSession = Boolean(signData.session);
    if(!hasSession){
      const { error: loginError } = await supabase.auth.signInWithPassword({email,password});
      if(loginError){
        setOk('Cuenta creada. Si recibes un correo de confirmación, ábrelo y vuelve a este enlace para terminar la invitación.');
        setLoading(false);return;
      }
    }

    const res=await fetch('/api/admin/accept-invite',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,full_name})});
    const json=await res.json();
    setLoading(false);
    if(!res.ok){setError(json.error||'Invitación no válida');return}
    router.replace('/admin');
  }

  return <main className="min-h-screen bg-cream grid place-items-center p-6"><form action={submit} className="card w-full max-w-md p-8"><div className="mb-8 flex justify-center"><Logo dark/></div><h1 className="serif text-4xl">Registro admin</h1><p className="mb-6 text-ink/60">Crea tu contraseña para acceder al panel Rosendo. Si ya confirmaste el email, introduce los mismos datos y se aceptará la invitación.</p><input className="input mb-4" name="full_name" placeholder="Nombre" required/><input className="input mb-4" name="email" type="email" placeholder="Email invitado" required/><input className="input mb-4" name="password" type="password" placeholder="Contraseña" minLength={8} required/>{error?<p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>:null}{ok?<p className="mb-4 rounded bg-green-50 p-3 text-sm text-green-700">{ok}</p>:null}<button className="btn btn-primary w-full justify-center" disabled={loading}>{loading?'Creando...':'Crear acceso admin'}</button></form></main>
}
