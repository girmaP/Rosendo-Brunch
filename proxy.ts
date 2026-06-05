import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';

function cleanUrl(value?: string) {
  return (value ?? '').trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
}
function validKey(value?: string) {
  const key = value?.trim() ?? '';
  return key.length > 20 && (key.startsWith('eyJ') || key.startsWith('sb_'));
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith('/admin/login')) return NextResponse.redirect(new URL('/login/admin', request.url));
  if (!pathname.startsWith('/admin')) return response;

  const url = cleanUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !validKey(key)) return NextResponse.redirect(new URL('/login/admin?setup=1', request.url));

  const supabase = createServerClient(url, key!, {
    cookies: {
      get(name: string) { return request.cookies.get(name)?.value; },
      set(name: string, value: string, options: CookieOptions) {
        request.cookies.set({ name, value, ...options });
        response = NextResponse.next({ request: { headers: request.headers } });
        response.cookies.set({ name, value, ...options });
      },
      remove(name: string, options: CookieOptions) {
        request.cookies.set({ name, value: '', ...options });
        response = NextResponse.next({ request: { headers: request.headers } });
        response.cookies.set({ name, value: '', ...options });
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login/admin', request.url));

  const { data: role, error: roleError } = await supabase.rpc('current_admin_role');
  if (roleError || !role || !['admin', 'manager', 'editor', 'atencion_cliente'].includes(String(role))) {
    return NextResponse.redirect(new URL('/login/admin?denied=1', request.url));
  }

  return response;
}

export const config = { matcher: ['/admin/:path*'] };
