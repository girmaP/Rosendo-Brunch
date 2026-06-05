'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UserRound, X } from 'lucide-react';

export function ClientChoicePopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const hidden = pathname.startsWith('/admin') || pathname.startsWith('/login') || pathname.startsWith('/registro') || pathname.startsWith('/cliente');
  useEffect(() => {
    if (!hidden && sessionStorage.getItem('rosendo-client-choice-v17') !== 'done') setOpen(true);
  }, [hidden]);
  function close() { sessionStorage.setItem('rosendo-client-choice-v17','done'); setOpen(false); }
  if (!open || hidden) return null;
  return <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/35 p-4 backdrop-blur-sm"><div className="card relative max-w-xl p-8 shadow-2xl"><button onClick={close} className="absolute right-4 top-4 rounded-full border p-2" aria-label="Cerrar"><X size={16}/></button><div className="mb-5 grid h-14 w-14 place-items-center rounded-full bg-gold text-white"><UserRound/></div><h2 className="serif text-4xl">¿Quieres entrar como cliente?</h2><p className="mt-3 text-ink/70">Puedes seguir como invitado o registrarte para tener tu zona privada con tus reservas, pedidos, mensajes y seguimiento.</p><div className="mt-7 flex flex-wrap gap-3"><button onClick={close} className="btn btn-outline">Seguir como invitado</button><Link onClick={close} className="btn btn-primary" href="/login/cliente">Entrar como cliente</Link></div></div></div>;
}
