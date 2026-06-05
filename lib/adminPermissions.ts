import { createRouteSupabase } from './supabaseRoute';
import { isAdminRole, type AdminRole } from './accessControl';
export type AdminAction =
  | 'dashboard:read'
  | 'reservations:read'
  | 'reservations:manage'
  | 'orders:read'
  | 'orders:manage'
  | 'customers:read'
  | 'customers:manage'
  | 'products:read'
  | 'products:manage'
  | 'content:read'
  | 'content:manage'
  | 'messages:read'
  | 'messages:manage'
  | 'reviews:read'
  | 'reviews:manage'
  | 'reports:read'
  | 'settings:read'
  | 'settings:manage'
  | 'users:read'
  | 'users:manage';

const ROLE_PERMISSIONS: Record<AdminRole, AdminAction[]> = {
  admin: ['dashboard:read','reservations:read','reservations:manage','orders:read','orders:manage','customers:read','customers:manage','products:read','products:manage','content:read','content:manage','messages:read','messages:manage','reviews:read','reviews:manage','reports:read','settings:read','settings:manage','users:read','users:manage'],
  manager: ['dashboard:read','reservations:read','reservations:manage','orders:read','orders:manage','customers:read','customers:manage','reports:read'],
  editor: ['dashboard:read','products:read','products:manage','content:read','content:manage','reviews:read','reviews:manage'],
  atencion_cliente: ['dashboard:read','reservations:read','reservations:manage','orders:read','orders:manage','customers:read','messages:read','messages:manage'],
};

export async function getCurrentAdminProfile() {
  const supabase = await createRouteSupabase();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profileRpc } = await supabase.rpc('current_admin_profile');
  const profile = Array.isArray(profileRpc) ? profileRpc[0] : profileRpc;
  if (profile?.role && profile?.is_active !== false && !profile?.deleted_at) {
    return profile as { id: string; email: string; full_name: string; role: AdminRole };
  }

  const { data: role } = await supabase.rpc('current_admin_role');
  if (!isAdminRole(role)) return null;
  return { id: user.id, email: user.email ?? '', full_name: user.user_metadata?.full_name ?? user.email ?? 'Admin Rosendo', role: String(role) };
}

export async function requireAdminPermission(action: AdminAction) {
  const profile = await getCurrentAdminProfile();
  if (!profile) return { ok: false as const, error: 'Sesión admin no válida.' };
  const allowed = ROLE_PERMISSIONS[profile.role as AdminRole]?.includes(action);
  if (!allowed) return { ok: false as const, error: 'Tu rol no tiene permiso para esta acción.' };
  return { ok: true as const, profile };
}

export function actionForTable(table: string, mode: 'read' | 'write'): AdminAction {
  const manage = mode === 'write';
  if (table === 'reservations') return manage ? 'reservations:manage' : 'reservations:read';
  if (table === 'takeaway_orders') return manage ? 'orders:manage' : 'orders:read';
  if (table === 'customers') return manage ? 'customers:manage' : 'customers:read';
  if (table === 'menu_items') return manage ? 'products:manage' : 'products:read';
  if (table === 'pages') return manage ? 'content:manage' : 'content:read';
  if (table === 'messages') return manage ? 'messages:manage' : 'messages:read';
  if (table === 'reviews') return manage ? 'reviews:manage' : 'reviews:read';
  if (table === 'settings') return manage ? 'settings:manage' : 'settings:read';
  if (table === 'profiles' || table === 'admin_invites') return manage ? 'users:manage' : 'users:read';
  return mode === 'read' ? 'dashboard:read' : 'settings:manage';
}
