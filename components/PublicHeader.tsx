import Link from 'next/link';
import { ShoppingBag, Instagram, Facebook, MapPin, Phone, UserRound } from 'lucide-react';
import { Logo } from './Logo';
import { MobilePublicNav } from './MobilePublicNav';
import { getBusinessSettings } from '@/lib/publicSettings';
import { getSessionAccessType } from '@/lib/accessControl';

const links = [
  ['Inicio', '/'],
  ['Nosotros', '/nosotros'],
  ['Carta', '/carta'],
  ['Take Away', '/take-away'],
  ['Reservas', '/reservas'],
  ['Contacto', '/contacto'],
];

export async function PublicHeader() {
  const business = await getBusinessSettings();
  const session = await getSessionAccessType();
  let accountLabel = 'Mi cuenta';
  let accountHref = '/cliente';

  if (session.type === 'customer') {
    const fullName = String(session.customer?.name || session.user?.user_metadata?.full_name || '').trim();
    accountLabel = fullName ? fullName.split(/\s+/)[0] : 'Mi cuenta';
  } else if (session.type === 'admin') {
    // El admin no se muestra como cliente de la web: se deriva al backoffice interno.
    accountLabel = 'Panel admin';
    accountHref = '/admin';
  }
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-ivory/95 backdrop-blur">
      <div className="bg-[#8b7417] text-sm text-ivory">
        <div className="container flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1">
          <a href={business.maps_url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 truncate hover:text-cream">
            <MapPin size={14} className="shrink-0" />
            <span className="truncate">{business.short_address || business.address}</span>
          </a>
          <span className="flex shrink-0 items-center gap-4">
            <a href={business.phone_href} className="flex items-center gap-2 hover:text-cream"><Phone size={14} />{business.phone}</a>
            <a href={business.instagram || '#'} target="_blank" rel="noreferrer" aria-label="Instagram Rosendo" className="hover:text-cream"><Instagram size={16} /></a>
            <a href={business.facebook || '#'} target="_blank" rel="noreferrer" aria-label="Facebook Rosendo" className="hover:text-cream"><Facebook size={16} /></a>
          </span>
        </div>
      </div>
      <div className="container relative flex min-h-24 items-center justify-between gap-4 py-3 xl:min-h-28">
        <Link href="/" className="shrink-0 rounded-full" aria-label="Ir al inicio de Rosendo"><Logo size={108} /></Link>
        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-5 xl:gap-8 lg:flex">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="whitespace-nowrap text-[.68rem] font-semibold uppercase tracking-[.14em] transition hover:text-gold xl:text-xs">
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Link href={accountHref} className="btn btn-outline whitespace-nowrap px-4 py-3"><UserRound size={16} />{accountLabel}</Link>
          <Link href="/take-away#pedido" className="btn btn-outline whitespace-nowrap px-4 py-3"><ShoppingBag size={16} />Pedir Take Away</Link>
        </div>
       <MobilePublicNav accountLabel={accountLabel} accountHref={accountHref} />
      </div>
    </header>
  );
}
