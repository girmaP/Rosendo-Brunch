import { notFound } from 'next/navigation';
import Link from 'next/link';
import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { menuItems } from '@/lib/data';
import { createServerSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = createServerSupabase();
  const { data } = supabase ? await supabase.from('menu_items').select('name').eq('slug', slug).maybeSingle() : ({ data: null } as any);
  const fallback = menuItems.find(i => i.slug === slug);
  return { title: data?.name || fallback?.name || 'Producto' };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = createServerSupabase();
  const { data: item } = supabase ? await supabase.from('menu_items').select('*').eq('slug', slug).eq('available', true).eq('is_active', true).eq('archived', false).is('deleted_at', null).maybeSingle() : ({ data: null } as any);
  const fallback = menuItems.find(i => i.slug === slug);
  const product = item || (fallback ? { slug: fallback.slug, name: fallback.name, section: fallback.cat, price: Number(fallback.price.replace('€','').replace(',','.').trim()), description: fallback.desc, long_description: fallback.desc, image_url: fallback.image, tags: fallback.tags, ingredients: [], allergens: [] } : null);
  if (!product) return notFound();
  const { data: related } = supabase ? await supabase.from('menu_items').select('slug,name,price,description,image_url,tags').eq('available', true).eq('is_active', true).eq('archived', false).is('deleted_at', null).neq('slug', product.slug).limit(3) : ({ data: null } as any);
  const relatedItems = related?.length ? related : menuItems.filter(i => i.slug !== product.slug).slice(0, 3);
  const price = `${Number(product.price || 0).toFixed(2).replace('.', ',')} €`;
  return <><PublicHeader/><main className="container grid gap-12 py-20 lg:grid-cols-2"><div className="relative h-[560px] overflow-hidden shadow-premium"><img src={product.image_url || 'https://images.unsplash.com/photo-1551218808-94e220e084d2?q=80&w=1200&auto=format&fit=crop'} alt={product.name} className="h-full w-full object-cover"/></div><div><p className="text-xs font-bold uppercase tracking-[.25em] text-gold">{product.section || 'Carta'}</p><h1 className="serif mt-3 text-7xl">{product.name}</h1><p className="mt-4 serif text-4xl text-gold">{price}</p><p className="mt-8 text-lg leading-8 text-ink/75">{product.long_description || product.description}</p><div className="mt-8 grid gap-4"><div className="card p-5"><b>Ingredientes</b><p className="text-ink/70">{Array.isArray(product.ingredients) && product.ingredients.length ? product.ingredients.join(', ') : 'Producto artesanal elaborado al momento con ingredientes seleccionados.'}</p></div><div className="card p-5"><b>Alérgenos</b><p className="text-ink/70">{Array.isArray(product.allergens) && product.allergens.length ? product.allergens.join(', ') : 'Consulta al equipo por alérgenos específicos.'}</p></div><div className="card p-5"><b>Disponibilidad</b><p className="text-ink/70">{product.available ? 'Disponible actualmente.' : 'Producto temporalmente no disponible.'}</p></div></div><div className="mt-8 flex gap-4"><Link href="/reservas" className="btn btn-primary">Reservar mesa</Link><Link href="/take-away#pedido" className="btn btn-outline">Pedir take away</Link></div></div></main><section className="container pb-20"><h2 className="serif mb-8 text-5xl">También te puede gustar</h2><div className="grid gap-6 md:grid-cols-3">{relatedItems.map((i:any)=><ProductCard key={i.slug} item={i}/>)}</div></section><Footer/></>;
}
