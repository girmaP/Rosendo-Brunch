import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { formatPersonName, isValidPersonName, isValidSpanishPhone, normalizePhone } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabase();
    if (!supabase) return NextResponse.json({ error: 'Servicio no disponible' }, { status: 500 });

    const body = await request.json();
    const payload = {
      email: String(body.email || '').trim().toLowerCase(),
      name: formatPersonName(String(body.name || body.full_name || '')),
      phone: normalizePhone(String(body.phone || '')),
    };

    if (!payload.email || !payload.email.includes('@')) {
      return NextResponse.json({ error: 'Email obligatorio' }, { status: 400 });
    }
    if (!isValidPersonName(payload.name)) {
      return NextResponse.json({ error: 'Introduce un nombre válido, sin números ni símbolos.' }, { status: 400 });
    }
    if (!isValidSpanishPhone(payload.phone)) {
      return NextResponse.json({ error: 'Introduce un teléfono válido de 9 dígitos, solo números.' }, { status: 400 });
    }

    const { data, error } = await supabase.rpc('register_customer_account', { payload });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json(data || { ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Error al registrar cliente' }, { status: 500 });
  }
}
