import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServerSupabase, createServiceSupabase } from '@/lib/supabase';
import { createRouteSupabase } from '@/lib/supabaseRoute';
import { clientRateKey } from '@/lib/requestSecurity';
import { formatPersonName, isValidPersonName } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const anon = createServerSupabase();
    const authSupabase = await createRouteSupabase();
    const { data: { user } } = authSupabase ? await authSupabase.auth.getUser() : { data: { user: null } } as any;
    const rpcClient = createServiceSupabase() || (user && authSupabase ? authSupabase : anon);
    if (!rpcClient) return NextResponse.json({ error: 'Servicio no disponible.' }, { status: 500 });

    const body = await request.json();
    const payload = {
      name: formatPersonName(String(body.name || user?.user_metadata?.full_name || user?.email || '')),
      email: String(user?.email || body.email || '').trim().toLowerCase(),
      rating: Number(body.rating || 0),
      content: String(body.content || '').trim().slice(0, 800),
      website: String(body.website || '').trim(),
      rate_key: clientRateKey(request, String(user?.email || body.email || body.name || 'anon')),
    };

    if (payload.website) return NextResponse.json({ error: 'Solicitud no válida.' }, { status: 400 });
    if (!isValidPersonName(payload.name)) return NextResponse.json({ error: 'Introduce un nombre válido.' }, { status: 400 });
    if (!Number.isInteger(payload.rating) || payload.rating < 1 || payload.rating > 5) return NextResponse.json({ error: 'Valoración no válida.' }, { status: 400 });
    if (payload.content.length < 5) return NextResponse.json({ error: 'La opinión debe tener al menos 5 caracteres.' }, { status: 400 });

    const { data, error } = await rpcClient.rpc('create_public_review', { payload });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    revalidatePath('/');
    revalidatePath('/opiniones');
    revalidatePath('/cliente');
    return NextResponse.json(data || { ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'No se pudo guardar la opinión.' }, { status: 500 });
  }
}
