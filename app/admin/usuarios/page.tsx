export const dynamic = 'force-dynamic';
import crypto from 'crypto';
import { redirect } from 'next/navigation';
import { ActionNotice, BackofficeShell, FilterForm, PageHead, PrimaryButton, StatusBadge, Table } from '@/components/NewAdmin';
import { adminList, firstParam, str, type SearchParams } from '@/lib/adminBackoffice';
import { createRouteSupabase } from '@/lib/supabaseRoute';
import { createServiceSupabase } from '@/lib/supabase';
import { requireAdminPermission } from '@/lib/adminPermissions';
function enc(v:string){return encodeURIComponent(v)}
async function invite(formData: FormData) {
  'use server';
  const permission = await requireAdminPermission('users:manage');
  if (!permission.ok || permission.profile.role !== 'admin') redirect('/admin/usuarios?error='+enc('Solo un admin puede crear invitaciones.'));
  const db = createServiceSupabase() || await createRouteSupabase();
  if (!db) redirect('/admin/usuarios?error='+enc('Supabase no configurado.'));
  const token = crypto.randomBytes(18).toString('hex');
  const { error } = await db.from('admin_invites').insert({ email: str(formData.get('email'),160).toLowerCase(), role: str(formData.get('role'),40), token, status: 'pendiente', expires_at: new Date(Date.now()+7*86400000).toISOString(), created_by: permission.profile.id });
  if (error) redirect('/admin/usuarios?error='+enc(error.message));
  redirect('/admin/usuarios?ok='+enc('Invitación creada correctamente.'));
}
async function changeRole(formData: FormData) {
  'use server';
  const permission = await requireAdminPermission('users:manage');
  if (!permission.ok || permission.profile.role !== 'admin') redirect('/admin/usuarios?error='+enc('Solo un admin puede modificar usuarios.'));
  const db = createServiceSupabase() || await createRouteSupabase();
  if (!db) redirect('/admin/usuarios?error='+enc('Supabase no configurado.'));
  const { error } = await db.from('profiles').update({ full_name: str(formData.get('full_name'),160), role: str(formData.get('role'),40), is_active: String(formData.get('is_active')) === 'on', updated_at: new Date().toISOString() }).eq('id', str(formData.get('id'),80));
  if (error) redirect('/admin/usuarios?error='+enc(error.message));
  redirect('/admin/usuarios?ok='+enc('Usuario actualizado correctamente.'));
}
function ProfileForm({ p }: { p: any }) { return <form action={changeRole} className="grid min-w-[360px] gap-2"><input type="hidden" name="id" value={p.id}/><input className="input py-2 text-xs" name="full_name" defaultValue={p.full_name || ''}/><div className="grid grid-cols-2 gap-2"><select className="input py-2 text-xs" name="role" defaultValue={p.role || 'editor'}><option value="admin">Admin</option><option value="manager">Manager</option><option value="editor">Editor</option><option value="atencion_cliente">Atención cliente</option></select><label className="flex items-center gap-2 text-xs"><input type="checkbox" name="is_active" defaultChecked={p.is_active !== false}/> Activo</label></div><button className="btn btn-outline justify-center py-2 text-xs">Guardar usuario</button></form>; }
export default async function Page({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params=(await searchParams)||{}; const [profiles, invites] = await Promise.all([adminList('profiles','users:read',params,{limit:200}), adminList('admin_invites','users:read',params,{limit:200})]);
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'; const ok=str(firstParam(params,'ok'),500); const error=str(firstParam(params,'error'),500);
  const profileRows = profiles.map((p)=>[<div key="n"><b>{p.full_name}</b><p className="text-xs text-ink/55">{p.email}</p></div>, <StatusBadge key="r" value={p.role}/>, <StatusBadge key="s" value={p.is_active !== false ? 'activo' : 'inactivo'}/>, <ProfileForm key="f" p={p}/>]);
  const inviteRows = invites.map((i)=>[i.email, <StatusBadge key="r" value={i.role}/>, <StatusBadge key="s" value={i.status}/>, <code key="c" className="block max-w-[430px] truncate rounded bg-cream px-3 py-2 text-xs">{`${base}/registro/admin?token=${i.token}`}</code>]);
  return <BackofficeShell active="Usuarios"><PageHead title="Usuarios" subtitle="Accesos internos del backoffice. Solo el admin principal debe crear invitaciones o cambiar roles."/><ActionNotice type={error?'error':'ok'} text={error||ok}/><section className="mb-7 rounded-3xl border border-ink/10 bg-white p-6"><form action={invite} className="grid gap-3 md:grid-cols-[1fr_220px_170px]"><input className="input" type="email" name="email" placeholder="Email del nuevo admin" required/><select className="input" name="role" defaultValue="editor"><option value="admin">Admin</option><option value="manager">Manager</option><option value="editor">Editor</option><option value="atencion_cliente">Atención cliente</option></select><PrimaryButton>Crear invitación</PrimaryButton></form></section><FilterForm values={params} showDate={false}/><h2 className="serif mb-3 text-3xl">Usuarios</h2><Table headers={['Usuario','Rol','Estado','Gestión']} rows={profileRows}/><h2 className="serif my-4 text-3xl">Invitaciones</h2><Table headers={['Email','Rol','Estado','Enlace']} rows={inviteRows}/></BackofficeShell>;
}
