export const dynamic = 'force-dynamic';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ActionNotice, BackofficeShell, PageHead, PrimaryButton } from '@/components/NewAdmin';
import { adminSettings, firstParam, str, type SearchParams } from '@/lib/adminBackoffice';
import { createServiceSupabase } from '@/lib/supabase';
import { createRouteSupabase } from '@/lib/supabaseRoute';
import { requireAdminPermission } from '@/lib/adminPermissions';
function enc(v:string){return encodeURIComponent(v)}
async function saveConfig(formData: FormData) {
  'use server';
  const permission = await requireAdminPermission('settings:manage');
  if (!permission.ok) redirect('/admin/configuracion?error='+enc(permission.error || 'No tienes permiso.'));
  const db = createServiceSupabase() || await createRouteSupabase();
  if (!db) redirect('/admin/configuracion?error='+enc('Supabase no configurado.'));
  const { data: current } = await db.from('settings').select('value').eq('id','configuration').maybeSingle();
  const value = { ...(current?.value || {}) } as Record<string, any>;
  value.max_guests = Math.min(Math.max(Number(formData.get('max_guests') || 8), 1), 30);
  value.pickup_minutes = Math.min(Math.max(Number(formData.get('pickup_minutes') || 20), 5), 180);
  value.site_notice = str(formData.get('site_notice'), 250);
  const { error } = await db.from('settings').upsert({ id:'configuration', value, updated_at: new Date().toISOString() });
  if (error) redirect('/admin/configuracion?error='+enc(error.message));
  revalidatePath('/admin/configuracion'); revalidatePath('/reservas'); revalidatePath('/take-away');
  redirect('/admin/configuracion?ok='+enc('Configuración guardada correctamente.'));
}
export default async function Page({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params=(await searchParams)||{}; const v = await adminSettings(); const ok=str(firstParam(params,'ok'),500); const error=str(firstParam(params,'error'),500);
  return <BackofficeShell active="Configuración"><PageHead title="Configuración" subtitle="Ajustes generales. Activar o pausar reservas y pedidos se hace en sus propias secciones."/><ActionNotice type={error?'error':'ok'} text={error||ok}/><section className="rounded-3xl border border-ink/10 bg-white p-7"><form action={saveConfig} className="grid gap-4 md:grid-cols-3"><label><span className="mb-2 block text-sm font-semibold">Máximo personas por reserva</span><input className="input" type="number" min="1" max="30" name="max_guests" defaultValue={v.max_guests || 8}/></label><label><span className="mb-2 block text-sm font-semibold">Minutos preparación take away</span><input className="input" type="number" min="5" max="180" name="pickup_minutes" defaultValue={v.pickup_minutes || 20}/></label><label><span className="mb-2 block text-sm font-semibold">Aviso interno</span><input className="input" name="site_notice" defaultValue={v.site_notice || ''}/></label><div className="md:col-span-3"><PrimaryButton>Guardar configuración</PrimaryButton></div></form></section></BackofficeShell>;
}
