import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { CategoryMotionRail } from '@/components/CategoryMotionRail';
import { categories, menuItems } from '@/lib/data';
import { img } from '@/lib/images';
import { createServerSupabase } from '@/lib/supabase';

type Product = { name: string; section: string; description: string; price: number; image_url?: string; type?: string };

function groupProducts(products: Product[]) {
  const map = new Map<string, Product[]>();
  products.forEach((p) => {
    const s = p.section || 'Brunch';
    if (!map.has(s)) map.set(s, []);
    map.get(s)!.push(p);
  });
  return Array.from(map.entries()).map(([title, items]) => ({ title, items }));
}

function MenuBlock({ section }: { section: { title: string; items: Product[] } }) {
  return (
    <article id={section.title} className="interactive-card scroll-mt-40 border-ink/10 px-5 py-7 md:border-l">
      <h2 className="serif text-4xl text-gold">{section.title}</h2>
      <div className="line-grow my-4 h-px w-10 bg-gold" />
      <div className="space-y-3">
        {section.items.map((item) => (
          <div key={item.name} className="grid grid-cols-[auto_1fr_auto] items-baseline gap-2 text-[15px]">
            <span className="leading-6"><b>{item.name}</b>{item.description ? ` · ${item.description}` : ''}</span>
            <span className="border-b border-dotted border-ink/35" />
            <b className="font-medium">{Number(item.price).toFixed(2).replace('.', ',')} €</b>
          </div>
        ))}
      </div>
      {section.title.toLowerCase().includes('take') ? <a href="/take-away" className="btn btn-primary mt-6 justify-center">Haz tu pedido online</a> : null}
      {section.items[0]?.image_url ? <img src={section.items[0].image_url} alt={section.title} className="float-soft mt-8 h-56 w-full rounded-md object-cover shadow-soft" /> : null}
    </article>
  );
}

export const metadata = { title: 'Carta | Rosendo Brunch & Take Away' };
export const dynamic = 'force-dynamic';

export default async function Page() {
  const supabase = createServerSupabase();
  const { data } = supabase
    ? await supabase.from('menu_items').select('*').eq('available', true).eq('is_active', true).eq('archived', false).is('deleted_at', null).in('type', ['dine_in','dine_in_takeaway']).order('created_at', { ascending: true })
    : { data: null } as any;
  const products: Product[] = data && data.length
    ? data
    : menuItems.map((i) => ({ name: i.name, section: i.cat, description: i.desc, price: Number(i.price.replace('€', '').replace(',', '.').trim()), image_url: i.image, type: 'dine_in_takeaway' }));
  const sections = groupProducts(products);

  return (
    <>
      <PublicHeader />
      <Hero eyebrow="Inicio › Carta" title="Nuestra" italic="Carta" body="Propuestas dulces y saladas elaboradas cada día con ingredientes de calidad, mucho cariño y nuestra esencia pastelera desde 1891." image={img.avocado} />
      <section className="container py-12">
        <div className="mb-8">
          <CategoryMotionRail compact />
        </div>
        <div className="grid border-y border-ink/10 md:grid-cols-3">{sections.slice(0, 3).map((s) => <MenuBlock key={s.title} section={s} />)}</div>
        {sections.length > 3 ? <div className="grid border-b border-ink/10 md:grid-cols-3">{sections.slice(3).map((s) => <MenuBlock key={s.title} section={s} />)}</div> : null}
      </section>
      <section className="bg-cream">
        <div className="container grid items-center gap-8 py-12 md:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.25em] text-gold">¿Vienes a menudo?</p>
            <h2 className="serif text-4xl">Pide tu tarjeta Rosendo</h2>
            <p className="mt-3 text-ink/70">Acumula puntos en cada visita y disfruta de ventajas exclusivas.</p>
            <a className="btn btn-outline mt-6" href="/contacto">Pide la tuya en local</a>
          </div>
          <img src={img.bowl} alt="Tarjeta Rosendo y bowl" className="float-soft h-72 w-full rounded-md object-cover shadow-soft" />
        </div>
      </section>
      <Footer />
    </>
  );
}
