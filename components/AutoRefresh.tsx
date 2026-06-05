'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function AutoRefresh({ seconds = 12 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const ms = Math.max(seconds, 5) * 1000;
    const interval = window.setInterval(() => router.refresh(), ms);
    return () => window.clearInterval(interval);
  }, [router, seconds]);
  return null;
}
