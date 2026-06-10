'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

type Props = {
  accountLabel?: string;
  accountHref?: string;
};

export function MobilePublicNav({
  accountLabel = 'Mi cuenta',
  accountHref = '/cliente',
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="ml-auto rounded border border-ink/15 p-3 lg:hidden"
        aria-label="Abrir menú"
      >
        <Menu size={24} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-white">
          <div className="flex items-center justify-between border-b p-4">
            <span className="font-semibold">Menú</span>

            <button
              onClick={() => setOpen(false)}
              aria-label="Cerrar menú"
            >
              <X size={24} />
            </button>
          </div>

          <nav className="flex flex-col gap-4 p-6 text-lg">
            <Link href="/" onClick={() => setOpen(false)}>Inicio</Link>
            <Link href="/nosotros" onClick={() => setOpen(false)}>Nosotros</Link>
            <Link href="/carta" onClick={() => setOpen(false)}>Carta</Link>
            <Link href="/take-away" onClick={() => setOpen(false)}>Take Away</Link>
            <Link href="/reservas" onClick={() => setOpen(false)}>Reservas</Link>
            <Link href="/contacto" onClick={() => setOpen(false)}>Contacto</Link>
            <Link href={accountHref} onClick={() => setOpen(false)}>
              {accountLabel}
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
