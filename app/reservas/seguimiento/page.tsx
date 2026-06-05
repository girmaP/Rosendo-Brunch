import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { Badge } from '@/components/AdminUI';
import { createServerSupabase } from '@/lib/supabase';
import { AutoRefresh } from '@/components/AutoRefresh';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string; code?: string }> }) {
  const supabase = createServerSupabase();
  const sp = await searchParams;
  const id = String(sp.id || '').trim();
  const code = String(sp.code || '').trim();
  const { data } = id && code && supabase
    ? await supabase.rpc('get_reservation_tracking', { reservation_id: id, code }).maybeSingle()
    : { data: null } as any;

  return <><AutoRefresh seconds={10}/><PublicHeader/><main className="container py-24"><div className="mx-auto max-w-2xl card p-10 text-center"><p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Seguimiento de reserva</p><h1 className="serif mt-3 text-5xl">Tu reserva ha sido enviada</h1>{data ? <div className="mt-8 space-y-4 text-left"><p><b>Cliente:</b> {data.name}</p><p><b>Fecha:</b> {data.date} · {data.time}</p><p><b>Estado:</b> <Badge s={data.status}/></p>{data.admin_reason ? <p className="rounded bg-red-50 p-4 text-red-700"><b>Mensaje del admin:</b> {data.admin_reason}</p> : null}<p className="text-ink/60">Esta página se actualiza automáticamente para mostrar si el admin acepta, rechaza o completa la reserva.</p></div> : <p className="mt-6 text-ink/60">No hemos encontrado la reserva. El enlace debe incluir ID y código privado correctos.</p>}</div></main><Footer/></>;
}
