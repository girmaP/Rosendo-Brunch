import Link from 'next/link';
import { MapPin, Phone, Clock, Instagram, Facebook, ShoppingBag, Mail } from 'lucide-react';
import { Logo } from './Logo';
import { getBusinessSettings } from '@/lib/publicSettings';

const footerLinks = [
  ['Inicio', '/'],
  ['Nosotros', '/nosotros'],
  ['Carta', '/carta'],
  ['Take Away', '/take-away'],
  ['Reservas', '/reservas'],
  ['Contacto', '/contacto'],
  ['Opiniones', '/opiniones'],
];

export async function Footer() {
  const business = await getBusinessSettings();
  return (
    <footer className="bg-oliveDark text-ivory">
      <div className="container grid gap-10 py-14 lg:grid-cols-[1.15fr_.95fr_.8fr_.8fr]">
        <section>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-6 text-ivory/72">
            Brunch, pastelería y take away con la tradición de Rosendo y el cuidado de siempre.
          </p>
          <div className="mt-6 flex gap-4">
            <a href={business.instagram || '#'} target="_blank" rel="noreferrer" aria-label="Instagram Rosendo" className="grid h-10 w-10 place-items-center rounded-full bg-ivory/10 transition hover:bg-gold hover:text-oliveDark"><Instagram size={18} /></a>
            <a href={business.facebook || '#'} target="_blank" rel="noreferrer" aria-label="Facebook Rosendo" className="grid h-10 w-10 place-items-center rounded-full bg-ivory/10 transition hover:bg-gold hover:text-oliveDark"><Facebook size={18} /></a>
          </div>
        </section>

        <section>
          <h4 className="mb-4 text-xs font-bold uppercase tracking-[.22em] text-gold">Visítanos</h4>
          <div className="space-y-3 text-sm leading-6 text-ivory/78">
            <a href={business.maps_url} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-gold"><MapPin size={18} className="mt-1 shrink-0" />{business.address}</a>
            <a href={business.phone_href} className="flex gap-3 hover:text-gold"><Phone size={18} className="mt-1 shrink-0" />{business.phone}</a>
            <a href={`mailto:${business.email}`} className="flex gap-3 hover:text-gold"><Mail size={18} className="mt-1 shrink-0" />{business.email}</a>
          </div>
        </section>

        <section>
          <h4 className="mb-4 text-xs font-bold uppercase tracking-[.22em] text-gold">Horario</h4>
          <p className="flex gap-3 text-sm leading-6 text-ivory/78"><Clock size={18} className="mt-1 shrink-0" />{business.schedule}</p>
          <Link href="/reservas" className="mt-5 inline-flex text-sm font-semibold text-gold hover:underline">Reservar mesa</Link>
        </section>

        <section>
          <h4 className="mb-4 text-xs font-bold uppercase tracking-[.22em] text-gold">Web</h4>
          <nav className="grid grid-cols-2 gap-x-5 gap-y-2 lg:grid-cols-1">
            {footerLinks.map(([label, href]) => <Link className="text-sm text-ivory/75 transition hover:text-gold" href={href} key={href}>{label}</Link>)}
          </nav>
        </section>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-ivory/55">
          <span>© Rosendo Brunch & Take Away</span>
          <Link href="/take-away" className="inline-flex items-center gap-2 text-ivory/75 hover:text-gold"><ShoppingBag size={15} />Pedir Take Away</Link>
        </div>
      </div>
    </footer>
  );
}
