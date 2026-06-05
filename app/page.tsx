import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { ProductCard } from '@/components/ProductCard';
import { categories, menuItems } from '@/lib/data';
import { img } from '@/lib/images';
import Link from 'next/link';
import { ReviewsSection } from '@/components/ReviewsSection';
import { createServerSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const supabase = createServerSupabase();
  const { data } = supabase
    ? await supabase.from('menu_items').select('slug,name,price,description,image_url,tags').eq('available', true).eq('is_active', true).eq('archived', false).is('deleted_at', null).eq('featured', true).limit(4)
    : ({ data: null } as any);
  const featured = data?.length ? data : menuItems.slice(0, 4);
  return <><PublicHeader/><Hero eyebrow="Rosendo Brunch & Take Away" title="Mucho más que un" italic="brunch" body="Desde 1891, pasteleros de tradición. Hoy seguimos endulzando tus momentos con desayunos, brunch, meriendas y take away elegante." image={img.hero}><Link className="btn btn-primary" href="/carta">Ver carta</Link><Link className="btn btn-outline" href="/reservas">Reservar mesa</Link></Hero><section className="border-b border-ink/10 bg-cream"><div className="container grid gap-6 py-9 md:grid-cols-4">{categories.slice(0,4).map(([n,Icon])=><div key={n} className="flex gap-4 border-r border-ink/10 pr-5"><Icon className="text-gold"/><div><h3 className="serif text-2xl">{n}</h3><p className="text-sm text-ink/70">Propuestas artesanales para disfrutar Rosendo.</p></div></div>)}</div></section><section className="container py-20"><div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]"><div><p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Nuestra carta</p><h2 className="serif mt-3 text-5xl">Hecha con cariño, pensada para ti</h2><p className="mt-5 leading-7 text-ink/70">Ingredientes de calidad, recetas propias y mucho amor en cada plato. Una selección de favoritos para descubrir lo mejor de Rosendo.</p><Link className="btn btn-primary mt-8" href="/carta">Descubrir carta</Link></div><div className="grid gap-5 md:grid-cols-2">{featured.map((item:any)=><ProductCard key={item.slug} item={item}/>)}</div></div></section><ReviewsSection/><section className="bg-oliveDark py-16 text-ivory"><div className="container flex flex-wrap items-center justify-between gap-8"><h2 className="serif text-5xl">Tradición desde 1891, momentos para siempre.</h2><Link className="btn border border-ivory/50" href="/nosotros">Conócenos</Link></div></section><Footer/></>;
}
