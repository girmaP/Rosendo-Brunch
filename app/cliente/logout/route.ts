import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabaseRoute';

export async function GET(request: Request) {
  const supabase = await createRouteSupabase();
  if (supabase) await supabase.auth.signOut();
  return NextResponse.redirect(new URL('/login/cliente', request.url));
}
