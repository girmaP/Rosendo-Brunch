import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { createServerSupabase } from '@/lib/supabase';
import { ReviewForm } from './ReviewForm';
import { AnimatedBar, AnimatedNumber } from '@/components/AnimatedMetrics';
import { Star } from 'lucide-react';

export const dynamic = 'force-dynamic';

function Stars({ rating }: { rating: number }) {
  return <span className="flex gap-1 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} fill={i < rating ? 'currentColor' : 'none'} />)}</span>;
}
function RatingBar({ stars, count, total }: { stars: number; count: number; total: number }) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return <div className="grid grid-cols-[70px_1fr_42px] items-center gap-3 text-sm"><span className="flex items-center gap-1 text-ink/70">{stars}<Star size={13} fill="currentColor" className="text-gold" /></span><div className="h-2 overflow-hidden rounded-full bg-cream"><AnimatedBar percent={pct} /></div><span className="text-right text-ink/60"><AnimatedNumber value={count} /></span></div>;
}

export default async function Page() {
  const supabase = createServerSupabase();
  const { data } = supabase ? await supabase.from('reviews').select('*').eq('status', 'publicado').is('deleted_at', null).order('rating', { ascending: false }).order('created_at', { ascending: false }) : ({ data: [] } as any);
  const reviews = data ?? [];
  const total = reviews.length;
  const average = total ? (reviews.reduce((sum: number, r: any) => sum + Number(r.rating || 0), 0) / total).toFixed(1) : '0.0';
  const counts = [5, 4, 3, 2, 1].map((stars) => ({ stars, count: reviews.filter((r: any) => Number(r.rating) === stars).length }));
  return <><PublicHeader /><main className="container grid gap-10 py-20 lg:grid-cols-[1.2fr_.8fr]"><section><p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Opiniones</p><h1 className="serif mt-3 text-5xl">Todas las opiniones</h1><div className="card mt-8 p-7"><p className="text-sm text-ink/60">Resumen de valoraciones publicadas</p><div className="mt-3 flex items-end gap-3"><AnimatedNumber value={Number(average)} decimals={1} className="serif text-6xl" /><span className="mb-2 text-ink/60">/ 5 · <AnimatedNumber value={total} /> valoraciones</span></div><div className="mt-6 space-y-3">{counts.map((item) => <RatingBar key={item.stars} stars={item.stars} count={item.count} total={total} />)}</div></div><div className="mt-8 grid gap-5">{reviews.length ? reviews.map((r: any) => <article key={r.id} className="card p-6"><Stars rating={Number(r.rating || 0)} /><p className="mt-3">{r.content}</p><b className="mt-4 block">{r.customer_name}</b></article>) : <div className="card p-8 text-center text-ink/60">Aún no hay opiniones publicadas.</div>}</div></section><div id="dejar-opinion"><ReviewForm /></div></main><Footer /></>;
}
