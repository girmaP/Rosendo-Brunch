export const dynamic = 'force-dynamic';
import { redirect } from 'next/navigation';
import { ActionNotice, BackofficeShell, FilterForm, KpiCards, PageHead, PrimaryButton, SmallButton, StatusBadge, Table } from '@/components/NewAdmin';
import { adminList, adminSettings, firstParam, str, updateOperation, updateOrder, type SearchParams } from '@/lib/adminBackoffice';
function enc(value: string) { return encodeURIComponent(value); }
async function submitOrder(formData: FormData) {
  'use server';
  const status = str(formData.get('status'), 40);
  const payment = str(formData.get('payment_status'), 40) || 'pending';
  const preset = str(formData.get('preset'), 40);
  const custom = str(formData.get('custom'), 500);
  const messages: Record<string, string> = { preparing: 'Tu pedido ya se está preparando.', ready: 'Tu pedido está listo para recoger en el local.', delivered: 'Pedido entregado correctamente.', unavailable: 'Pedido cancelado: producto no disponible.', kitchen_closed: 'Pedido cancelado: cocina cerrada.', overloaded: 'Pedido cancelado: no podemos preparar el pedido en este momento.' };
  const result = await updateOrder(str(formData.get('id'), 80), status, payment, preset === 'other' ? custom : (messages[preset] || custom));
  if (result.ok) redirect('/admin/pedidos-take-away?ok=' + enc('Pedido actualizado. El cliente verá el nuevo estado y el mensaje.'));
  redirect('/admin/pedidos-take-away?error=' + enc(result.error || 'No se pudo actualizar el pedido.'));
}
async function toggleTakeaway(formData: FormData) {
  'use server';
  const enabled = String(formData.get('enabled')) === 'true';
  const result = await updateOperation('takeaway', enabled, str(formData.get('reason'), 250), '/admin/pedidos-take-away');
  if (result.ok) redirect('/admin/pedidos-take-away?ok=' + enc(enabled ? 'Pedidos Take Away activados.' : 'Pedidos Take Away pausados.'));
  redirect('/admin/pedidos-take-away?error=' + enc(result.error || 'No se pudo cambiar el estado de pedidos.'));
}
function OrderForm({ row }: { row: any }) { return <form action={submitOrder} className="grid min-w-[320px] gap-2"><input type="hidden" name="id" value={row.id}/><div className="grid grid-cols-2 gap-2"><select className="input py-2 text-xs" name="status" defaultValue={row.status || 'pendiente'}><option value="pendiente">Pendiente</option><option value="preparando">Preparando</option><option value="listo">Listo para recoger</option><option value="entregado">Entregado</option><option value="cancelado">Cancelado</option></select><select className="input py-2 text-xs" name="payment_status" defaultValue={row.payment_status || 'pending'}><option value="pending">Pago pendiente</option><option value="paid">Pagado</option><option value="cancelled">Cancelado</option><option value="refunded">Devuelto</option></select></div><select className="input py-2 text-xs" name="preset" defaultValue=""><option value="">Mensaje según el caso</option><option value="preparing">Preparando</option><option value="ready">Listo para recoger</option><option value="delivered">Entregado</option><option value="unavailable">Cancelado: producto no disponible</option><option value="kitchen_closed">Cancelado: cocina cerrada</option><option value="overloaded">Cancelado: exceso de pedidos</option><option value="other">Otro motivo manual</option></select><input className="input py-2 text-xs" name="custom" defaultValue={row.admin_reason || ''} placeholder="Mensaje visible para el cliente"/><SmallButton>Actualizar</SmallButton></form>; }
function OperationBox({ enabled, reason }: { enabled: boolean; reason: string }) { return <form action={toggleTakeaway} className={`rounded-3xl border p-4 ${enabled ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}><input type="hidden" name="enabled" value={String(!enabled)}/><b>{enabled ? 'Pedidos activos' : 'Pedidos pausados'}</b><p className="mb-3 text-xs text-ink/60">{enabled ? 'La web acepta pedidos take away.' : reason || 'No se aceptan pedidos online.'}</p><input className="input mb-2 py-2 text-xs" name="reason" placeholder="Motivo para clientes" defaultValue={reason}/><PrimaryButton>{enabled ? 'Desactivar pedidos' : 'Activar pedidos'}</PrimaryButton></form>; }
function productList(value: any) { const arr = Array.isArray(value) ? value : []; return <ul className="space-y-1">{arr.map((p: any, i: number) => <li key={i}>{p.qty || 1} × {p.name || p.slug}</li>)}</ul>; }
export default async function Page({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params=(await searchParams)||{};
  const [rows, settings] = await Promise.all([adminList('takeaway_orders','orders:read',params,{daily:true}), adminSettings()]);
  const enabled = settings.takeaway_enabled !== false;
  const kpis = ['pendiente','preparando','listo','entregado','cancelado'].map((s) => ({ label: s[0].toUpperCase() + s.slice(1), value: rows.filter((r) => r.status === s).length, tone: s === 'cancelado' ? 'bad' as const : /pend|prepar/.test(s) ? 'warn' as const : 'ok' as const }));
  const tableRows = rows.map((r) => [<div key="id"><b>{String(r.id).slice(0,8)}</b><p className="text-xs text-ink/55">{r.created_at ? new Date(r.created_at).toLocaleString('es-ES') : ''}</p></div>, <div key="c"><b>{r.customer_name}</b><p className="text-xs text-ink/55">{r.email}</p></div>, productList(r.products), <StatusBadge key="s" value={r.status}/>, `${Number(r.total || 0).toFixed(2)} €`, r.admin_reason || '—', <OrderForm key="f" row={r}/>]);
  const ok = str(firstParam(params,'ok'),500); const error = str(firstParam(params,'error'),500);
  return <BackofficeShell active="Pedidos"><PageHead title="Pedidos Take Away" subtitle="Gestión de pedidos, estados y mensajes visibles para el cliente."><OperationBox enabled={enabled} reason={String(settings.takeaway_pause_reason || '')}/></PageHead><ActionNotice type={error ? 'error' : 'ok'} text={error || ok}/><KpiCards items={[{label:'Total mostrado', value: rows.length, note:firstParam(params,'rango')==='todos'?'Historial completo':'Solo hoy'}, ...kpis]}/><FilterForm values={params} statuses={[{value:'pendiente',label:'Pendientes'},{value:'preparando',label:'Preparando'},{value:'listo',label:'Listos'},{value:'entregado',label:'Entregados'},{value:'cancelado',label:'Cancelados'}]}/><Table headers={['Pedido','Cliente','Productos','Estado','Total','Mensaje cliente','Gestión']} rows={tableRows}/></BackofficeShell>;
}
