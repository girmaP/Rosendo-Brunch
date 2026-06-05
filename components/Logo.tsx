import Image from 'next/image';

export function Logo({ dark = false, className = '', size = 132 }: { dark?: boolean; className?: string; size?: number }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Image
        src="/brand/rosendo-logo-clean.png"
        alt="Rosendo Brunch & Take Away"
        width={size}
        height={size}
        priority
        className={`rounded-full object-contain ${dark ? 'drop-shadow-[0_16px_35px_rgba(46,42,38,.16)]' : 'drop-shadow-[0_18px_45px_rgba(0,0,0,.22)]'}`}
      />
    </div>
  );
}
