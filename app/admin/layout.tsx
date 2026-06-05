import { redirect } from 'next/navigation';
import { getSessionAccessType } from '@/lib/accessControl';

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionAccessType();

  if (session.type === 'none') redirect('/login/admin');
  if (session.type !== 'admin') redirect('/login/admin?denied=1');

  return <>{children}</>;
}
