import Image from 'next/image';

interface PayHopLogoProps {
  className?: string;
}

export function PayHopLogo({ className = '' }: PayHopLogoProps) {
  return (
    <span className={`inline-flex h-11 items-center overflow-hidden ${className}`}>
      <Image
        src="/PayHopLogo.jpeg"
        alt="PayHop"
        width={192}
        height={108}
        priority
        className="h-[88px] w-auto max-w-none -mx-4 object-contain mix-blend-multiply select-none"
      />
    </span>
  );
}
