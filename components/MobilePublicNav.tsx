'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, ShoppingBag, UserRound } from 'lucide-react';

type Props = {
  accountLabel?: string;
  accountHref?: string;
};

const links = [
  ['Inicio', '/'],
  ['Nosotros', '/nosotros'],
  ['Carta', '/carta'],
  ['Take Away', '/take-away'],
  ['Reservas', '/reservas'],
  ['Contacto', '/contacto'],
];

export function MobilePublicNav({
  accountLabel = 'Mi cuenta',
  accountHref = '/cliente',
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="ml-auto rounded border border-ink/15 bg-ivory p-3 text-ink lg:hidden"
        aria-label="Abrir menú"
      >
        <Menu size={26} />
      </button>

      {open && (
        <div className="fixed inset-0 z-[9999] lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/45"
          />

          <aside className="absolute right-0 top-0 flex h-dvh w-[84vw] max-w-[360px] flex-col overflow-y-auto bg-ivory px-6 py-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between border-b border-ink/10 pb-4">
              <div>
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-gold">
                  Rosendo
                </p>
                <p className="font-serif text-2xl text-ink">Menú</p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded border border-ink/15 p-2 text-ink"
                aria-label="Cerrar menú"
              >
                <X size={24} />
              </button>
            </div>

            <nav className="flex flex-col gap-2">
              {links.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-ink/10 bg-white/70 px-4 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
                >
                  {label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 grid gap-3 border-t border-ink/10 pt-5">
              <Link
                href={accountHref}
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-gold px-4 py-3 text-sm font-bold uppercase tracking-[0.12em] text-gold"
              >
                <UserRound size={16} />
                {accountLabel}
              </Link>

              <Link
                href="/take-away#pedido"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white"
              >
                <ShoppingBag size={16} />
                Pedir Take Away
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
