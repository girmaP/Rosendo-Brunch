import { redirect } from 'next/navigation';
import { createRouteSupabase } from '@/lib/supabaseRoute';
export async function GET(){ const supabase=await createRouteSupabase(); await supabase?.auth.signOut(); redirect('/login/admin'); }
