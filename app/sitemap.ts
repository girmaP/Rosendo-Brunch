import type { MetadataRoute } from 'next';import { menuItems } from '@/lib/data';
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000';return ['','/nosotros','/carta','/take-away','/reservas','/contacto',...menuItems.map(i=>'/carta/'+i.slug)].map(url=>({url:base+url,lastModified:new Date()}));}
