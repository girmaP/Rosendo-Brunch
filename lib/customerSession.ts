import { createRouteSupabase } from './supabaseRoute';

export type CurrentCustomer = { name: string; email: string; phone?: string } | null;

export async function getCurrentCustomer(): Promise<CurrentCustomer> {
  const supabase = await createRouteSupabase();
  if (!supabase) return null;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const { data: adminRole } = await supabase.rpc('current_admin_role');
  if (adminRole) return null;

  const { data } = await supabase.rpc('customer_for_current_user_v27');
  const row = Array.isArray(data) ? data[0] : data;
  const name = String(row?.name || user.user_metadata?.full_name || '').trim();
  const phone = String(row?.phone || '').trim();

  return {
    name: name || String(user.email).split('@')[0],
    email: String(user.email).toLowerCase(),
    phone: phone || undefined,
  };
}
