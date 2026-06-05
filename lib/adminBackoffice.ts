import { revalidatePath } from 'next/cache';
import { createRouteSupabase } from './supabaseRoute';
import { createServiceSupabase } from './supabase';
import { requireAdminPermission, type AdminAction } from './adminPermissions';
import { slugify } from './slug';

export type SearchParams = Record<string, string | string[] | undefined>;
export type Row = Record<string, any>;

export function str(value: unknown, max = 500) {
  return String(value ?? '').trim().slice(0, max);
}

export function num(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function bool(value: unknown) {
  return value === true || value === 'true' || value === 'on' || value === '1';
}

export function firstParam(params: SearchParams | undefined, key: string) {
  const value = params?.[key];
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

async function requireAction(action: AdminAction) {
  const permission = await requireAdminPermission(action);
  if (!permission.ok) return { ok: false as const, error: permission.error };
  const route = await createRouteSupabase();
  const service = createServiceSupabase();
  return { ok: true as const, route, db: service || route, profile: permission.profile };
}

export async function adminList(table: string, action: AdminAction, params: SearchParams | undefined = {}, opts: { limit?: number; daily?: boolean; order?: string; orderAsc?: boolean } = {}) {
  const ctx = await requireAction(action);
  if (!ctx.ok || !ctx.route) return [] as Row[];
  const limit = Math.min(Math.max(opts.limit ?? 200, 1), 500);
  let query = ctx.route.from(table).select('*').limit(limit);

  if (['reservations', 'takeaway_orders', 'menu_items', 'reviews', 'profiles'].includes(table)) query = query.is('deleted_at', null);
  if (['reservations', 'takeaway_orders', 'menu_items'].includes(table)) query = query.or('archived.is.null,archived.eq.false');

  const q = str(firstParam(params, 'q'), 100);
  const estado = str(firstParam(params, 'estado'), 60);
  const fecha = str(firstParam(params, 'fecha'), 20);
  const rango = str(firstParam(params, 'rango'), 20);

  if (opts.daily && fecha) query = query.eq('business_day', fecha);
  if (opts.daily && !fecha && rango !== 'todos') query = query.eq('business_day', todayISO());

  if (estado) {
    if (['reservations', 'takeaway_orders', 'messages', 'reviews'].includes(table)) query = query.eq('status', estado);
    if (table === 'menu_items') {
      if (estado === 'visible') query = query.eq('available', true).eq('is_active', true);
      else if (estado === 'oculto') query = query.or('available.eq.false,is_active.eq.false');
      else if (['dine_in', 'takeaway', 'dine_in_takeaway'].includes(estado)) query = query.eq('type', estado);
    }
  }

  if (q) {
    const pattern = `%${q.replace(/[%_,]/g, '')}%`;
    if (table === 'reservations') query = query.or(`name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern},tracking_code.ilike.${pattern}`);
    if (table === 'takeaway_orders') query = query.or(`customer_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern},tracking_code.ilike.${pattern}`);
    if (table === 'messages') query = query.or(`name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern},subject.ilike.${pattern},message.ilike.${pattern}`);
    if (table === 'reviews') query = query.or(`customer_name.ilike.${pattern},email.ilike.${pattern},content.ilike.${pattern}`);
    if (table === 'menu_items') query = query.or(`name.ilike.${pattern},slug.ilike.${pattern},section.ilike.${pattern},description.ilike.${pattern}`);
    if (table === 'customers') query = query.or(`name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`);
    if (table === 'profiles') query = query.or(`full_name.ilike.${pattern},email.ilike.${pattern},role.ilike.${pattern}`);
    if (table === 'admin_invites') query = query.or(`email.ilike.${pattern},role.ilike.${pattern},status.ilike.${pattern}`);
  }

  const { data, error } = await query.order(opts.order ?? 'created_at', { ascending: opts.orderAsc ?? false });
  if (error) {
    console.error(`[adminList:${table}]`, error.message);
    return [];
  }
  return data ?? [];
}

export async function adminSettings() {
  const ctx = await requireAction('settings:read');
  if (!ctx.ok || !ctx.route) return {} as Record<string, any>;
  const { data } = await ctx.route.from('settings').select('value').eq('id', 'configuration').maybeSingle();
  return (data?.value || {}) as Record<string, any>;
}

export async function updateOperation(kind: 'reservations' | 'takeaway', enabled: boolean, reason: string, path: string) {
  'use server';
  const ctx = await requireAction(kind === 'reservations' ? 'reservations:manage' : 'orders:manage');
  if (!ctx.ok || !ctx.db) return { ok: false, error: ctx.ok ? 'Supabase no configurado' : ctx.error };
  const { data: current } = await ctx.db.from('settings').select('value').eq('id', 'configuration').maybeSingle();
  const value = { ...(current?.value || {}) } as Record<string, any>;
  if (kind === 'reservations') {
    value.reservations_enabled = enabled;
    value.reservations_pause_reason = reason || (enabled ? '' : 'Reservas pausadas temporalmente.');
  } else {
    value.takeaway_enabled = enabled;
    value.takeaway_pause_reason = reason || (enabled ? '' : 'Pedidos pausados temporalmente.');
  }
  const { error } = await ctx.db.from('settings').upsert({ id: 'configuration', value, updated_at: new Date().toISOString() });
  if (error) return { ok: false, error: error.message };
  revalidatePath(path);
  revalidatePath(kind === 'reservations' ? '/reservas' : '/take-away');
  return { ok: true };
}

export async function updateReservation(id: string, status: string, tableName: string, message: string) {
  'use server';
  const ctx = await requireAction('reservations:manage');
  if (!ctx.ok || !ctx.db) return { ok: false, error: ctx.ok ? 'Supabase no configurado' : ctx.error };
  if (!['pendiente', 'confirmada', 'cancelada'].includes(status)) return { ok: false, error: 'Estado de reserva inválido.' };
  const patch = { status, table_name: tableName || null, admin_reason: message || null, updated_at: new Date().toISOString() };
  const { error } = await ctx.db.from('reservations').update(patch).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/reservas');
  revalidatePath('/cliente');
  return { ok: true };
}

export async function updateOrder(id: string, status: string, paymentStatus: string, message: string) {
  'use server';
  const ctx = await requireAction('orders:manage');
  if (!ctx.ok || !ctx.db) return { ok: false, error: ctx.ok ? 'Supabase no configurado' : ctx.error };
  if (!['pendiente', 'preparando', 'listo', 'entregado', 'cancelado'].includes(status)) return { ok: false, error: 'Estado de pedido inválido.' };
  if (!['pending', 'paid', 'cancelled', 'refunded'].includes(paymentStatus)) return { ok: false, error: 'Estado de pago inválido.' };
  const { error } = await ctx.db.from('takeaway_orders').update({ status, payment_status: paymentStatus, admin_reason: message || null, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/pedidos-take-away');
  revalidatePath('/cliente');
  return { ok: true };
}

export async function saveProduct(form: FormData) {
  'use server';
  const ctx = await requireAction('products:manage');
  if (!ctx.ok || !ctx.db) return { ok: false, error: ctx.ok ? 'Supabase no configurado' : ctx.error };
  const id = str(form.get('id'), 80);
  const name = str(form.get('name'), 160);
  const description = str(form.get('description'), 500);
  const slug = slugify(str(form.get('slug') || name, 160));
  const price = num(form.get('price'), NaN);
  const stock = num(form.get('stock'), 0);
  const type = str(form.get('type'), 40) || 'dine_in_takeaway';
  if (!name || !description || !slug || !Number.isFinite(price)) return { ok: false, error: 'Producto incompleto.' };
  if (!['dine_in', 'takeaway', 'dine_in_takeaway'].includes(type)) return { ok: false, error: 'Tipo de producto inválido.' };
  const row = {
    name,
    slug,
    section: str(form.get('section'), 80) || 'Brunch',
    description,
    price,
    stock,
    image_url: str(form.get('image_url'), 500) || null,
    type,
    available: bool(form.get('available')),
    is_active: true,
    featured: bool(form.get('featured')),
    updated_at: new Date().toISOString(),
  };
  const result = id ? await ctx.db.from('menu_items').update(row).eq('id', id) : await ctx.db.from('menu_items').insert(row);
  if (result.error) return { ok: false, error: result.error.message };
  revalidatePath('/admin/productos');
  revalidatePath('/carta');
  revalidatePath('/take-away');
  return { ok: true };
}

export async function setProductVisible(id: string, visible: boolean) {
  'use server';
  const ctx = await requireAction('products:manage');
  if (!ctx.ok || !ctx.db) return { ok: false, error: ctx.ok ? 'Supabase no configurado' : ctx.error };
  const { error } = await ctx.db.from('menu_items').update({ available: visible, is_active: visible, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/productos');
  revalidatePath('/carta');
  revalidatePath('/take-away');
  return { ok: true };
}

export async function updateReview(id: string, status: string, highlighted: boolean, response: string) {
  'use server';
  const ctx = await requireAction('reviews:manage');
  if (!ctx.ok || !ctx.db) return { ok: false, error: ctx.ok ? 'Supabase no configurado' : ctx.error };
  if (!['publicado', 'oculto', 'pendiente'].includes(status)) return { ok: false, error: 'Estado de opinión inválido.' };
  const { error } = await ctx.db.from('reviews').update({ status, highlighted, admin_response: response || null, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/opiniones');
  revalidatePath('/');
  revalidatePath('/opiniones');
  revalidatePath('/cliente');
  return { ok: true };
}

export async function updateMessage(id: string, status: string, response: string) {
  'use server';
  const ctx = await requireAction('messages:manage');
  if (!ctx.ok || !ctx.db) return { ok: false, error: ctx.ok ? 'Supabase no configurado' : ctx.error };
  if (!['recibido', 'leido', 'respondido', 'cerrado'].includes(status)) return { ok: false, error: 'Estado de mensaje inválido.' };
  const { error } = await ctx.db.from('messages').update({ status, admin_response: response || null, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/mensajes');
  revalidatePath('/cliente');
  return { ok: true };
}

export async function countsFor(rows: Row[], statuses: string[]) {
  return statuses.map((status) => ({ status, count: rows.filter((row) => row.status === status).length }));
}
