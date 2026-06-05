import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { createRouteSupabase } from '@/lib/supabaseRoute';
import { clientRateKey } from '@/lib/requestSecurity';
import { formatPersonName, isValidPersonName, isValidSpanishPhone, normalizePhone } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabase();
    if (!supabase) return NextResponse.json({ error: 'Servicio no disponible' }, { status: 500 });

    const authSupabase = await createRouteSupabase();
    const { data: { user } } = authSupabase ? await authSupabase.auth.getUser() : { data: { user: null } } as any;
    const body = await request.json();
    const payload = {
      name: formatPersonName(String(body.name || user?.user_metadata?.full_name || '')),
      email: String(user?.email || body.email || '').trim().toLowerCase(),
      phone: normalizePhone(String(body.phone || '')),
      subject: String(body.subject || '').trim(),
      message: String(body.message || '').trim(),
      website: String(body.website || '').trim(),
      rate_key: clientRateKey(request, String(user?.email || body.email || body.phone || 'anon')),
    };

    if (!isValidPersonName(payload.name)) return NextResponse.json({ error: 'Introduce un nombre válido, sin números ni símbolos.' }, { status: 400 });
    if (payload.phone && !isValidSpanishPhone(payload.phone)) return NextResponse.json({ error: 'Introduce un teléfono válido de 9 dígitos, solo números.' }, { status: 400 });

    const rpcClient = user && authSupabase ? authSupabase : supabase;
    const { data, error } = await rpcClient.rpc('create_public_message', { payload });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json(data);
  } catch (e: any) {
    console.error('ERROR REAL MESSAGE:', e);
    return NextResponse.json({ error: e?.message || 'No se pudo enviar el mensaje.' }, { status: 500 });
  }
}
