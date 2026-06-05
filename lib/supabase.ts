import { createBrowserClient } from '@supabase/ssr';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export function cleanSupabaseUrl(value?: string) {
  return (value ?? '').trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
}

export function isUsableSupabaseKey(value?: string) {
  const key = (value ?? '').trim();
  return key.length > 20 && (key.startsWith('eyJ') || key.startsWith('sb_'));
}

export function hasSupabaseEnv() {
  return Boolean(cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)) && isUsableSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

const SUPABASE_TIMEOUT_MS = 7000;

function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SUPABASE_TIMEOUT_MS);
  const signal = init?.signal ?? controller.signal;
  return fetch(input, { ...init, signal }).finally(() => clearTimeout(timeout));
}

const clientOptions = { global: { fetch: fetchWithTimeout } };

export function createClient() {
  const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !isUsableSupabaseKey(key)) {
    console.error('[supabase/browser] configuración inválida', { hasUrl: Boolean(url), hasKey: Boolean(key) });
    return null;
  }
  return createBrowserClient(url, key!, clientOptions);
}

export function createServerSupabase() {
  const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !isUsableSupabaseKey(anonKey)) {
    console.error('[supabase/server] configuración inválida', { hasUrl: Boolean(url), hasAnonKey: Boolean(anonKey) });
    return null;
  }
  return createSupabaseClient(url, anonKey!, { auth: { persistSession: false }, ...clientOptions });
}

export function createServiceSupabase() {
  const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !isUsableSupabaseKey(key)) return null;
  return createSupabaseClient(url, key!, { auth: { persistSession: false }, ...clientOptions });
}
