export const dynamic = 'force-dynamic';
import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { CategoryMotionRail } from '@/components/CategoryMotionRail';
import { img } from '@/lib/images';
import { MapPin, Phone, Mail, Clock, Instagram, Facebook, MessageCircle, Navigation } from 'lucide-react';
import { ContactForm } from './ContactForm';
import { getCurrentCustomer } from '@/lib/customerSession';

export const metadata = { title: 'Contacto | Rosendo' };

export default async function Page() {
  const customer = await getCurrentCustomer();
  return (
    <>
      <PublicHeader />
      <Hero eyebrow="Inicio › Contacto" title="Estamos" italic="para ayudarte" body="Escríbenos para consultas, colaboraciones, dudas sobre pedidos o cualquier detalle que quieras resolver antes de venir a Rosendo." image={img.coffee}>
        <a className="btn btn-primary" href="tel:+34986236072"><Phone size={16} />Llamar ahora</a>
        <a className="btn btn-outline" href="#formulario-contacto"><MessageCircle size={16} />Enviar mensaje</a>
      </Hero>
      <CategoryMotionRail />
      <section className="container grid gap-12 py-20 lg:grid-cols-[.85fr_1.15fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Contacto directo</p>
          <h2 className="serif mt-2 text-5xl">Información útil</h2>
          <p className="mt-4 leading-7 text-ink/70">Esta página queda enfocada a contacto y atención. Para reservar mesa usa la página de Reservas, que tiene su propio formulario y flujo independiente.</p>
          {[
            [MapPin, 'Dirección', 'Alameda Suárez Llanos, 2, Bouzas, Vigo'],
            [Phone, 'Teléfono', '986 23 60 72'],
            [Mail, 'Email', 'hola@rosendobrunch.com'],
            [Clock, 'Horario', 'Lunes a Domingo 9:00 - 20:00'],
            [Instagram, 'Instagram', '@rosendo_brunch'],
            [Facebook, 'Facebook', 'Rosendo Brunch & Take Away'],
          ].map(([Icon, t, d]: any) => (
            <div key={t} className="interactive-card mt-7 flex gap-4 rounded-md border border-ink/10 bg-ivory/80 p-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-gold text-white"><Icon size={20} /></span>
              <div><b className="text-xs uppercase tracking-[.12em]">{t}</b><p className="text-sm text-ink/75">{d}</p></div>
            </div>
          ))}
          <a className="btn btn-outline mt-8" href="https://maps.google.com/?q=Alameda%20Su%C3%A1rez%20Llanos%202%20Bouzas%20Vigo" target="_blank" rel="noreferrer"><Navigation size={16} />Cómo llegar</a>
        </div>
        <div id="formulario-contacto" className="scroll-mt-36"><ContactForm initialCustomer={customer} /></div>
      </section>
      <Footer />
    </>
  );
}
