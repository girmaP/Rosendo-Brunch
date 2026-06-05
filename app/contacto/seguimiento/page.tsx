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
    ? await supabase.rpc('get_message_tracking', { message_id: id, code }).maybeSingle()
    : { data: null } as any;

  return <><AutoRefresh seconds={10}/><PublicHeader/><main className="container py-24"><div className="mx-auto max-w-2xl card p-10 text-center"><p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Seguimiento de mensaje</p><h1 className="serif mt-3 text-5xl">Mensaje enviado</h1>{data ? <div className="mt-8 space-y-4 text-left"><p><b>Asunto:</b> {data.subject || '-'}</p><p><b>Estado:</b> <Badge s={data.status || 'recibido'}/></p>{data.admin_response ? <p className="rounded bg-green-50 p-4 text-green-700"><b>Respuesta:</b> {data.admin_response}</p> : <p className="text-ink/60">Esta página se actualiza automáticamente cuando el equipo cambie el estado o añada una respuesta.</p>}</div> : <p className="mt-6 text-ink/60">No hemos encontrado el mensaje. El enlace debe incluir ID y código privado correctos.</p>}</div></main><Footer/></>;
}
