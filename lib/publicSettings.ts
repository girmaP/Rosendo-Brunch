import { createServerSupabase } from './supabase';

export type BusinessSettings = {
  phone: string;
  phone_href: string;
  email: string;
  address: string;
  short_address: string;
  maps_url: string;
  schedule: string;
  instagram?: string;
  facebook?: string;
};

function telHref(phone: string) {
  const cleaned = phone.replace(/[^0-9+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

function externalUrl(value?: string, kind?: 'instagram' | 'facebook') {
  const raw = String(value || '').trim();
  if (!raw || raw === '#') return '#';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (kind === 'instagram') return `https://instagram.com/${raw.replace('@', '')}`;
  if (kind === 'facebook') return `https://facebook.com/${encodeURIComponent(raw)}`;
  return raw;
}

function mapsUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export const fallbackBusiness: BusinessSettings = {
  phone: '986 23 60 72',
  phone_href: 'tel:986236072',
  email: 'hola@rosendo.es',
  address: 'Alameda Suárez Llanos, 2, Bouzas, 36208 Vigo',
  short_address: 'Alameda Suárez Llanos, 2, Bouzas, Vigo',
  maps_url: 'https://www.google.com/maps/search/?api=1&query=Alameda%20Su%C3%A1rez%20Llanos%202%20Bouzas%20Vigo',
  schedule: 'Lunes a Domingo · 9:00 - 20:00',
  instagram: 'https://instagram.com/rosendo_brunch',
  facebook: 'https://facebook.com/',
};

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const supabase = createServerSupabase();
  if (!supabase) return fallbackBusiness;
  const { data } = await supabase.from('settings').select('value').eq('id','business').maybeSingle();
  const value = (data?.value || {}) as Partial<BusinessSettings> & { hours?: string };
  const address = value.address || fallbackBusiness.address;
  const phone = value.phone || fallbackBusiness.phone;
  return {
    ...fallbackBusiness,
    ...value,
    phone,
    phone_href: telHref(phone),
    address,
    maps_url: value.maps_url || mapsUrl(address),
    schedule: value.schedule || value.hours || fallbackBusiness.schedule,
    short_address: value.short_address || address || fallbackBusiness.short_address,
    instagram: externalUrl(value.instagram || fallbackBusiness.instagram, 'instagram'),
    facebook: externalUrl(value.facebook || fallbackBusiness.facebook, 'facebook'),
  };
}
