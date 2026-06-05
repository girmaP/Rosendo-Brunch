export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { BackofficeShell, KpiCards, PageHead, StatusBadge, Table } from '@/components/NewAdmin';
import { adminList } from '@/lib/adminBackoffice';

export default async function Page() {
  const [reservas, pedidos, mensajes, opiniones] = await Promise.all([
    adminList('reservations','reservations:read',{}, { daily:true, limit:50 }),
    adminList('takeaway_orders','orders:read',{}, { daily:true, limit:50 }),
    adminList('messages','messages:read',{}, { daily:true, limit:50 }),
    adminList('reviews','reviews:read',{}, { daily:true, limit:50 }),
  ]);
  const rows = [
    ...reservas.slice(0,4).map((r)=>['Reserva', r.name, <StatusBadge key={r.id} value={r.status}/>, <Link key="l" className="underline" href="/admin/reservas">Ver</Link>]),
    ...pedidos.slice(0,4).map((o)=>['Pedido', o.customer_name, <StatusBadge key={o.id} value={o.status}/>, <Link key="l" className="underline" href="/admin/pedidos-take-away">Ver</Link>]),
    ...mensajes.slice(0,3).map((m)=>['Mensaje', m.name, <StatusBadge key={m.id} value={m.status}/>, <Link key="l" className="underline" href="/admin/mensajes">Ver</Link>]),
  ];
  return <BackofficeShell active="Dashboard"><PageHead title="Dashboard" subtitle="Resumen real del día. Cada tarjeta enlaza con una sección operativa del panel."/><KpiCards items={[{label:'Reservas hoy',value:reservas.length,note:`${reservas.filter(r=>r.status==='pendiente').length} pendientes`},{label:'Pedidos hoy',value:pedidos.length,note:`${pedidos.filter(r=>r.status==='pendiente').length} pendientes`},{label:'Mensajes hoy',value:mensajes.length,note:`${mensajes.filter(r=>r.status==='recibido').length} nuevos`},{label:'Opiniones hoy',value:opiniones.length,note:`${opiniones.filter(r=>r.status==='publicado').length} publicadas`}]}/><Table headers={['Tipo','Cliente','Estado','Acción']} rows={rows} empty="Sin actividad hoy"/></BackofficeShell>;
}
