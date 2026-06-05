import './globals.css';
import type { Metadata } from 'next';
import { ClientChoicePopup } from '@/components/ClientChoicePopup';
export const metadata: Metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'), title: { default: 'Rosendo Brunch & Take Away | Pasteleros desde 1891', template: '%s | Rosendo' }, description: 'Brunch premium, pastelería artesanal desde 1891, reservas y take away en Bouzas, Vigo.', openGraph: { title: 'Rosendo Brunch & Take Away', description: 'Tradición pastelera y brunch moderno en Vigo.', images: ['/og-image.jpg'] } };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="es"><body>{children}<ClientChoicePopup /></body></html>; }
