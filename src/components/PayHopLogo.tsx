import Image from 'next/image';

interface PayHopLogoProps {
  className?: string;
}

export function PayHopLogo({ className = '' }: PayHopLogoProps) {
  return (
    <div className={`inline-flex h-12 items-center overflow-hidden ${className}`}>
      <Image
        src="/PayHopLogo.jpeg"
        alt="PayHop"
        width={360}
        height={200}
        priority
        className="h-24 w-auto max-w-none -mx-6 object-contain mix-blend-multiply select-none"
      />
    </div>
  );
}