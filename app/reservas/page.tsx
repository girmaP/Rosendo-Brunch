export const dynamic = 'force-dynamic';
import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { CategoryMotionRail } from '@/components/CategoryMotionRail';
import { img } from '@/lib/images';
import { Clock, Users, Heart, Phone, CalendarCheck, MessageSquare } from 'lucide-react';
import { ReservationForm } from './ReservationForm';
import { getCurrentCustomer } from '@/lib/customerSession';
import { createServerSupabase } from '@/lib/supabase';

export const metadata = { title: 'Reservas | Rosendo' };

export default async function Page() {
  const customer = await getCurrentCustomer();
  const supabase = createServerSupabase();
  const { data: cfgRow } = supabase ? await supabase.from('settings').select('value').eq('id','configuration').maybeSingle() : ({ data: null } as any);
  const cfg = (cfgRow?.value || {}) as any;
  const reservationsEnabled = cfg.reservations_enabled !== false;
  const pauseReason = String(cfg.reservations_pause_reason || '');
  return (
    <>
      <PublicHeader />
      <Hero eyebrow="Inicio › Reservas" title="Tu mesa" italic="te espera" body="Reserva mesa para desayunar, merendar o disfrutar de un brunch tranquilo en Rosendo. Este flujo queda separado del contacto general." image={img.local}>
        <a className="btn btn-primary" href="#formulario-reserva"><CalendarCheck size={16} />Reservar mesa</a>
        <a className="btn btn-outline" href="/contacto"><MessageSquare size={16} />Tengo una duda</a>
      </Hero>
      <CategoryMotionRail />
      <section className="container grid gap-12 py-20 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Haz tu reserva</p>
          <h2 className="serif mt-2 text-5xl">Reserva online</h2>
          <p className="mt-4 leading-7 text-ink/70">Rellena el formulario con fecha, hora, personas y datos de contacto. Te avisaremos del estado y podrás consultarlo en tu zona cliente.</p>
          {[
            [Clock, 'Horario', 'Lunes a Domingo 9:00 - 20:00'],
            [Users, 'Grupos', 'Para más de 8 personas, llámanos.'],
            [Heart, 'Cancelaciones', 'Avísanos con 2 horas de antelación.'],
            [Phone, '¿Dudas?', '986 23 60 72'],
          ].map(([Icon, t, d]: any) => (
            <div key={t} className="interactive-card mt-7 flex gap-4 rounded-md border border-ink/10 bg-ivory/80 p-4">
              <Icon className="text-gold" />
              <div><b>{t}</b><p className="text-sm text-ink/70">{d}</p></div>
            </div>
          ))}
        </div>
        <div id="formulario-reserva" className="scroll-mt-36"><ReservationForm initialCustomer={customer} enabled={reservationsEnabled} pauseReason={pauseReason} /></div>
      </section>
      <Footer />
    </>
  );
}
