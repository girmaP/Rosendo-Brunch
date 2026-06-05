import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabaseRoute';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    if (!supabase) return NextResponse.json({ error: 'Servicio no disponible' }, { status: 500 });

    const body = await request.json();
    const token = String(body.token || '').trim();
    const fullName = String(body.full_name || '').trim();
    if (!token) return NextResponse.json({ error: 'Falta token de invitación' }, { status: 400 });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return NextResponse.json({ error: 'Debes iniciar sesión con el email invitado' }, { status: 401 });

    const { error } = await supabase.rpc('accept_admin_invite', {
      invite_token: token,
      invited_full_name: fullName || user.email,
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error('ERROR ACCEPT INVITE:', e);
    return NextResponse.json({ error: e?.message || 'Error al aceptar invitación' }, { status: 500 });
  }
}
