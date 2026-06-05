import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { cleanSupabaseUrl, isUsableSupabaseKey } from './supabase';

export async function createRouteSupabase() {
  const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !isUsableSupabaseKey(key)) {
    console.error('[supabase/route] configuración inválida', { hasUrl: Boolean(url), hasKey: Boolean(key) });
    return null;
  }
  const cookieStore = await cookies();
  return createServerClient(url, key!, {
    cookies: {
      get(name: string) { return cookieStore.get(name)?.value; },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // En Server Components Next.js no permite modificar cookies.
          // El cliente de Supabase puede intentar refrescar sesión al leerla;
          // ignoramos esa escritura fuera de Server Actions/Route Handlers.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: '', ...options });
        } catch {
          // Misma protección que en set(): solo Route Handlers/Actions pueden escribir cookies.
        }
      },
    },
  });
}
