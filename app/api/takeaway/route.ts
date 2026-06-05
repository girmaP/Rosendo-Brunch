import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServerSupabase, createServiceSupabase } from '@/lib/supabase';
import { createRouteSupabase } from '@/lib/supabaseRoute';
import { clientRateKey } from '@/lib/requestSecurity';
import { formatPersonName, isValidPersonName, isValidSpanishPhone, normalizePhone } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const anon = createServerSupabase();
    const authSupabase = await createRouteSupabase();
    const { data: { user } } = authSupabase ? await authSupabase.auth.getUser() : { data: { user: null } } as any;
    const rpcClient = createServiceSupabase() || (user && authSupabase ? authSupabase : anon);
    if (!rpcClient) return NextResponse.json({ error: 'Servicio no disponible.' }, { status: 500 });

    const body = await request.json();
    const payload = {
      name: formatPersonName(String(body.name || user?.user_metadata?.full_name || '')),
      email: String(user?.email || body.email || '').trim().toLowerCase(),
      phone: normalizePhone(String(body.phone || user?.user_metadata?.phone || '')),
      pickup_time: String(body.pickup_time || '').trim(),
      notes: String(body.notes || '').trim().slice(0, 500),
      products: Array.isArray(body.products) ? body.products.map((i: any) => ({ slug: String(i.slug || '').trim(), qty: Number(i.qty || 0) })) : [],
      website: String(body.website || '').trim(),
      rate_key: clientRateKey(request, String(user?.email || body.email || body.phone || 'anon')),
    };

    if (payload.website) return NextResponse.json({ error: 'Solicitud no válida.' }, { status: 400 });
    if (!isValidPersonName(payload.name)) return NextResponse.json({ error: 'Introduce un nombre válido, sin números ni símbolos.' }, { status: 400 });
    if (!isValidSpanishPhone(payload.phone)) return NextResponse.json({ error: 'Introduce un teléfono válido de 9 dígitos, solo números.' }, { status: 400 });
    if (payload.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)) return NextResponse.json({ error: 'Introduce un email válido.' }, { status: 400 });
    if (!payload.products.length) return NextResponse.json({ error: 'Añade al menos un producto.' }, { status: 400 });

    const { data, error } = await rpcClient.rpc('create_public_takeaway_order', { payload });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    revalidatePath('/cliente');
    revalidatePath('/admin/pedidos-take-away');
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'No se pudo enviar el pedido.' }, { status: 500 });
  }
}
