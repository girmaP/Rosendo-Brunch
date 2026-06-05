export const dynamic = 'force-dynamic';
import { redirect } from 'next/navigation';
import { ActionNotice, BackofficeShell, FilterForm, KpiCards, PageHead, PrimaryButton, SmallButton, StatusBadge, Table } from '@/components/NewAdmin';
import { adminList, adminSettings, firstParam, str, updateOperation, updateReservation, type SearchParams } from '@/lib/adminBackoffice';

function enc(value: string) { return encodeURIComponent(value); }

async function submitReservation(formData: FormData) {
  'use server';
  const status = str(formData.get('status'), 40);
  const tableName = str(formData.get('table_name'), 80);
  const preset = str(formData.get('preset'), 40);
  const custom = str(formData.get('custom'), 500);
  const messages: Record<string, string> = {
    confirmed: tableName ? `Tu reserva ha sido confirmada. Mesa asignada: ${tableName}.` : 'Tu reserva ha sido confirmada.',
    unavailable: 'Lo sentimos, hemos tenido que cancelar tu reserva por falta de disponibilidad.',
    closed: 'Lo sentimos, la cocina permanecerá cerrada en ese horario.',
    full: 'Lo sentimos, no disponemos de mesas para esa hora.',
  };
  const result = await updateReservation(str(formData.get('id'), 80), status, tableName, preset === 'other' ? custom : (messages[preset] || custom));
  if (result.ok) redirect('/admin/reservas?ok=' + enc('Reserva actualizada. El cliente verá el nuevo estado y el mensaje.'));
  redirect('/admin/reservas?error=' + enc(result.error || 'No se pudo actualizar la reserva.'));
}
async function toggleReservations(formData: FormData) {
  'use server';
  const enabled = String(formData.get('enabled')) === 'true';
  const result = await updateOperation('reservations', enabled, str(formData.get('reason'), 250), '/admin/reservas');
  if (result.ok) redirect('/admin/reservas?ok=' + enc(enabled ? 'Reservas online activadas.' : 'Reservas online pausadas.'));
  redirect('/admin/reservas?error=' + enc(result.error || 'No se pudo cambiar el estado de las reservas.'));
}
function ReservationForm({ row }: { row: any }) {
  return <form action={submitReservation} className="grid min-w-[320px] gap-2">
    <input type="hidden" name="id" value={row.id}/>
    <select className="input py-2 text-xs" name="status" defaultValue={row.status || 'pendiente'}><option value="pendiente">Pendiente</option><option value="confirmada">Confirmada</option><option value="cancelada">Cancelada</option></select>
    <input className="input py-2 text-xs" name="table_name" placeholder="Mesa asignada" defaultValue={row.table_name || ''}/>
    <select className="input py-2 text-xs" name="preset" defaultValue=""><option value="">Mensaje según el caso</option><option value="confirmed">Confirmada</option><option value="unavailable">Cancelada: sin disponibilidad</option><option value="closed">Cancelada: cocina cerrada</option><option value="full">Cancelada: local completo</option><option value="other">Otro motivo manual</option></select>
    <input className="input py-2 text-xs" name="custom" defaultValue={row.admin_reason || ''} placeholder="Mensaje visible para el cliente"/>
    <SmallButton>Actualizar</SmallButton>
  </form>;
}
function OperationBox({ enabled, reason }: { enabled: boolean; reason: string }) {
  return <form action={toggleReservations} className={`rounded-3xl border p-4 ${enabled ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
    <input type="hidden" name="enabled" value={String(!enabled)}/>
    <b>{enabled ? 'Reservas activas' : 'Reservas pausadas'}</b>
    <p className="mb-3 text-xs text-ink/60">{enabled ? 'La web acepta nuevas reservas.' : reason || 'No se aceptan reservas online.'}</p>
    <input className="input mb-2 py-2 text-xs" name="reason" placeholder="Motivo visible para clientes" defaultValue={reason}/>
    <PrimaryButton>{enabled ? 'Desactivar reservas' : 'Activar reservas'}</PrimaryButton>
  </form>;
}
export default async function Page({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params = (await searchParams) || {};
  const [rows, settings] = await Promise.all([adminList('reservations', 'reservations:read', params, { daily: true, order: 'date' }), adminSettings()]);
  const enabled = settings.reservations_enabled !== false;
  const kpis = ['pendiente','confirmada','cancelada'].map((s) => ({ label: s[0].toUpperCase() + s.slice(1), value: rows.filter((r) => r.status === s).length, tone: s === 'cancelada' ? 'bad' as const : s === 'pendiente' ? 'warn' as const : 'ok' as const }));
  const tableRows = rows.map((r) => [<div key="d"><b>{r.date}</b><p className="text-xs text-ink/55">{String(r.time || '').slice(0,5)}</p></div>, <div key="c"><b>{r.name}</b><p className="text-xs text-ink/55">{r.email}</p></div>, r.phone || '—', `${r.guests} personas`, <StatusBadge key="s" value={r.status}/>, r.table_name || '—', r.admin_reason || '—', <ReservationForm key="f" row={r}/>]);
  const ok = str(firstParam(params,'ok'),500); const error = str(firstParam(params,'error'),500);
  return <BackofficeShell active="Reservas"><PageHead title="Reservas" subtitle="Estados reales: pendiente, confirmada o cancelada. Los cambios se reflejan en la zona cliente."><OperationBox enabled={enabled} reason={String(settings.reservations_pause_reason || '')}/></PageHead><ActionNotice type={error ? 'error' : 'ok'} text={error || ok}/><KpiCards items={[{ label:'Total mostrado', value: rows.length, note:firstParam(params,'rango') === 'todos' ? 'Historial completo':'Solo hoy'}, ...kpis]}/><FilterForm values={params} statuses={[{value:'pendiente',label:'Pendientes'},{value:'confirmada',label:'Confirmadas'},{value:'cancelada',label:'Canceladas'}]}/><Table headers={['Fecha','Cliente','Teléfono','Personas','Estado','Mesa','Mensaje cliente','Gestión']} rows={tableRows}/></BackofficeShell>;
}
