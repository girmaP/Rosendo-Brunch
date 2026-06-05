import Link from 'next/link';
import { redirect } from 'next/navigation';
import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { createRouteSupabase } from '@/lib/supabaseRoute';
import { createServiceSupabase } from '@/lib/supabase';
import { getSessionAccessType } from '@/lib/accessControl';
import { Badge, DataTable, EmptyState } from '@/components/AdminUI';
import { AutoRefresh } from '@/components/AutoRefresh';

export const dynamic = 'force-dynamic';

function asArray(value: any) {
  return Array.isArray(value) ? value : [];
}

export default async function ClientArea() {
  const session = await getSessionAccessType();
  if (session.type === 'none') redirect('/login/cliente');
  if (session.type === 'admin') redirect('/login/cliente?admin_session=1');
  if (session.type !== 'customer' || !session.customer?.email) redirect('/login/cliente?missing_customer=1');

  const routeDb = await createRouteSupabase();
  const db = routeDb || createServiceSupabase();
  if (!db) redirect('/login/cliente?setup=1');

  const { data: activity, error } = await db.rpc('get_current_customer_activity_v27');
  if (error) {
    console.error('[cliente:activity]', error.message);
  }

  const customer = activity?.customer || session.customer;
  const reservationsData = asArray(activity?.reservations);
  const ordersData = asArray(activity?.orders);
  const messagesData = asArray(activity?.messages);
  const reviewsData = asArray(activity?.reviews);

  const resRows = reservationsData.map((r: any) => [
    r.date,
    r.time,
    `${r.guests} personas`,
    <Badge key="b" s={r.status} />,
    r.table_name || '-',
    r.admin_reason || '-',
    <Link key="l" className="text-gold underline" href={`/reservas/seguimiento?id=${r.id}&code=${r.tracking_code}`}>Ver seguimiento</Link>,
  ]);
  const ordRows = ordersData.map((o: any) => [
    String(o.id).slice(0, 8),
    o.pickup_time ? new Date(o.pickup_time).toLocaleString('es-ES') : '-',
    `${Number(o.total || 0).toFixed(2)} €`,
    <Badge key="b" s={o.status === 'completado' ? 'entregado' : o.status} />,
    o.admin_reason || '-',
    <Link key="l" className="text-gold underline" href={`/take-away/seguimiento?id=${o.id}&code=${o.tracking_code}`}>Ver seguimiento</Link>,
  ]);
  const msgRows = messagesData.map((m: any) => [
    m.subject || '-',
    <Badge key="b" s={m.status || 'recibido'} />,
    m.admin_response || '-',
    m.created_at ? new Date(m.created_at).toLocaleDateString('es-ES') : '-',
    <Link key="l" className="text-gold underline" href={`/contacto/seguimiento?id=${m.id}&code=${m.tracking_code}`}>Ver seguimiento</Link>,
  ]);
  const reviewRows = reviewsData.map((r: any) => [
    `${r.rating}/5`,
    r.content,
    <Badge key="b" s={r.status || 'publicado'} />,
    r.created_at ? new Date(r.created_at).toLocaleDateString('es-ES') : '-',
  ]);

  return (
    <>
      <AutoRefresh seconds={12} />
      <PublicHeader />
      <main className="container py-16">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Zona cliente</p>
        <h1 className="serif mt-3 text-5xl">Hola, {customer.name || customer.email}</h1>
        <p className="mt-3 text-ink/65">Aquí tienes el seguimiento de tus reservas, pedidos, mensajes y opiniones.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-4">
          <div className="card p-6"><b>Reservas</b><p className="serif text-4xl">{resRows.length}</p></div>
          <div className="card p-6"><b>Pedidos</b><p className="serif text-4xl">{ordRows.length}</p></div>
          <div className="card p-6"><b>Mensajes</b><p className="serif text-4xl">{msgRows.length}</p></div>
          <div className="card p-6"><b>Opiniones</b><p className="serif text-4xl">{reviewRows.length}</p></div>
        </div>
        <section className="mt-10"><h2 className="serif mb-4 text-3xl">Reservas</h2>{resRows.length ? <DataTable headers={['Fecha','Hora','Personas','Estado','Mesa','Mensaje','Seguimiento']} rows={resRows} /> : <EmptyState title="Sin reservas" body="Cuando reserves con tu cuenta aparecerá aquí." />}</section>
        <section className="mt-10"><h2 className="serif mb-4 text-3xl">Pedidos Take Away</h2>{ordRows.length ? <DataTable headers={['Pedido','Recogida','Total','Estado','Mensaje','Seguimiento']} rows={ordRows} /> : <EmptyState title="Sin pedidos" body="Cuando pidas con tu cuenta aparecerá aquí." />}</section>
        <section className="mt-10"><h2 className="serif mb-4 text-3xl">Mensajes</h2>{msgRows.length ? <DataTable headers={['Asunto','Estado','Respuesta','Fecha','Seguimiento']} rows={msgRows} /> : <EmptyState title="Sin mensajes" body="Tus consultas aparecerán aquí cuando uses el formulario de contacto." />}</section>
        <section className="mt-10"><h2 className="serif mb-4 text-3xl">Mis opiniones</h2>{reviewRows.length ? <DataTable headers={['Valoración','Opinión','Estado','Fecha']} rows={reviewRows} /> : <EmptyState title="Sin opiniones" body="Cuando compartas tu experiencia aparecerá aquí." />}</section>
        <div className="mt-8 flex flex-wrap gap-3"><Link className="btn btn-outline" href="/">Volver a la web</Link><Link className="btn btn-outline" href="/cliente/logout">Cerrar sesión cliente</Link></div>
      </main>
      <Footer />
    </>
  );
}
