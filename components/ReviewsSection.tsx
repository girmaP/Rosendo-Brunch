import Link from 'next/link';
import { AnimatedBar, AnimatedNumber } from '@/components/AnimatedMetrics';
import { Star, PenLine } from 'lucide-react';
import { createServerSupabase } from '@/lib/supabase';

function Stars({ rating }: { rating: number }) {
  return <span className="flex gap-1 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={17} fill={i < rating ? 'currentColor' : 'none'} />)}</span>;
}

function RatingBar({ stars, count, total }: { stars: number; count: number; total: number }) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className="grid grid-cols-[70px_1fr_42px] items-center gap-3 text-sm">
      <span className="flex items-center gap-1 text-ink/70">{stars}<Star size={13} fill="currentColor" className="text-gold" /></span>
      <div className="h-2 overflow-hidden rounded-full bg-cream"><AnimatedBar percent={pct} /></div>
      <span className="text-right text-ink/60"><AnimatedNumber value={count} /></span>
    </div>
  );
}

export async function ReviewsSection() {
  const supabase = createServerSupabase();
  const { data } = supabase
    ? await supabase.from('reviews').select('id,customer_name,rating,content,created_at').eq('status', 'publicado').is('deleted_at', null).order('created_at', { ascending: false })
    : ({ data: [] } as any);

  const published = data ?? [];
  const visibleReviews = published.slice(0, 3);
  const total = published.length;
  const average = total ? (published.reduce((sum: number, r: any) => sum + Number(r.rating || 0), 0) / total).toFixed(1) : '0.0';
  const counts = [5, 4, 3, 2, 1].map((stars) => ({ stars, count: published.filter((r: any) => Number(r.rating) === stars).length }));

  return (
    <section className="container py-20">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Opiniones</p>
          <h2 className="serif mt-3 text-5xl">Lo que dicen de Rosendo</h2>
        </div>
        <div className="flex flex-wrap gap-3"><Link href="/opiniones#dejar-opinion" className="btn btn-primary"><PenLine size={16} />Dejar opinión</Link><Link href="/opiniones" className="btn btn-outline">Ver todas</Link></div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[.9fr_1.6fr]">
        <aside className="card p-7">
          <p className="text-sm text-ink/60">Resumen de valoraciones publicadas</p>
          <div className="mt-3 flex items-end gap-3"><AnimatedNumber value={Number(average)} decimals={1} className="serif text-6xl" /><span className="mb-2 text-ink/60">/ 5 · <AnimatedNumber value={total} /> valoraciones</span></div>
          <div className="mt-6 space-y-3">{counts.map((item) => <RatingBar key={item.stars} stars={item.stars} count={item.count} total={total} />)}</div>
        </aside>
        {visibleReviews.length ? (
          <div className="grid gap-5 md:grid-cols-3">
            {visibleReviews.map((r: any) => <article key={r.id} className="card p-7"><Stars rating={Number(r.rating || 0)} /><p className="mt-4 leading-7 text-ink/75">“{r.content}”</p><p className="mt-5 font-semibold">{r.customer_name}</p></article>)}
          </div>
        ) : (
          <div className="card p-8 text-center text-ink/60">Aún no hay opiniones publicadas. <Link href="/opiniones#dejar-opinion" className="font-semibold text-gold underline">Sé la primera persona en dejar una reseña.</Link></div>
        )}
      </div>
    </section>
  );
}
