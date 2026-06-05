import { createRouteSupabase } from './supabaseRoute';

export const ADMIN_ROLES = ['admin', 'manager', 'editor', 'atencion_cliente'] as const;
export type AdminRole = typeof ADMIN_ROLES[number];

export function isAdminRole(value: unknown): value is AdminRole {
  return ADMIN_ROLES.includes(String(value) as AdminRole);
}

export async function getSessionAccessType() {
  const supabase = await createRouteSupabase();
  if (!supabase) return { type: 'none' as const, user: null, adminRole: null, customer: null };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { type: 'none' as const, user: null, adminRole: null, customer: null };

  const { data: adminRole } = await supabase.rpc('current_admin_role');
  if (isAdminRole(adminRole)) {
    return { type: 'admin' as const, user, adminRole: String(adminRole) as AdminRole, customer: null };
  }

  const { data: customerData } = await supabase.rpc('customer_for_current_user_v27');
  const customer = Array.isArray(customerData) ? customerData[0] : customerData;
  if (customer?.email) {
    return { type: 'customer' as const, user, adminRole: null, customer };
  }

  return { type: 'unknown' as const, user, adminRole: null, customer: null };
}
