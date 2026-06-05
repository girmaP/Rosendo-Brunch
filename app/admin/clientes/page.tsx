export const dynamic = 'force-dynamic';
import { BackofficeShell, FilterForm, KpiCards, PageHead, Table } from '@/components/NewAdmin';
import { adminList, type SearchParams } from '@/lib/adminBackoffice';

export default async function Page({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params = (await searchParams) || {};
  const rows = await adminList('customers', 'customers:read', params, { limit: 500, order: 'created_at' });
  const tableRows = rows.map((c) => [<div key="n"><b>{c.name}</b><p className="text-xs text-ink/55">{c.email || 'sin email'}</p></div>, c.phone || '—', c.origin || 'web', c.reservations_count ?? 0, c.orders_count ?? 0, c.messages_count ?? 0, `${Number(c.total_spent || 0).toFixed(2)} €`, c.created_at ? new Date(c.created_at).toLocaleDateString('es-ES') : '—']);
  return <BackofficeShell active="Clientes"><PageHead title="Clientes" subtitle="Clientes reales generados por registros, reservas, pedidos, mensajes y opiniones."/><KpiCards items={[{label:'Clientes',value:rows.length},{label:'Con email',value:rows.filter(r=>r.email).length},{label:'Con pedidos',value:rows.filter(r=>Number(r.orders_count||0)>0).length},{label:'Con reservas',value:rows.filter(r=>Number(r.reservations_count||0)>0).length}]}/><FilterForm values={params} showDate={false}/><Table headers={['Cliente','Teléfono','Origen','Reservas','Pedidos','Mensajes','Gasto','Alta']} rows={tableRows}/></BackofficeShell>;
}
