'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type AnimatedNumberProps = {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  zeroFrom?: number;
  className?: string;
};

function useInViewOnce<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.25 });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

export function AnimatedNumber({ value, decimals = 0, suffix = '', prefix = '', zeroFrom = 100, className = '' }: AnimatedNumberProps) {
  const [ref, seen] = useInViewOnce<HTMLSpanElement>();
  const start = value === 0 ? zeroFrom : 0;
  const [display, setDisplay] = useState(start);

  useEffect(() => {
    if (!seen) return;
    const duration = 950;
    const t0 = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + (value - start) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [seen, start, value]);

  const formatted = useMemo(() => display.toLocaleString('es-ES', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }), [display, decimals]);
  return <span ref={ref} className={className}>{prefix}{formatted}{suffix}</span>;
}

export function AnimatedBar({ percent, className = '' }: { percent: number; className?: string }) {
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const safe = Math.max(0, Math.min(100, percent));
  return <div ref={ref} className={`h-full rounded-full bg-gold transition-[width] duration-1000 ease-out ${className}`} style={{ width: seen ? `${safe}%` : '0%' }} />;
}
