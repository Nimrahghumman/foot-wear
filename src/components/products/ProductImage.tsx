import React, { useState } from 'react';
import { Footprints } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
}

export function ProductImage({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F2ECE1] via-[#E9DFCE] to-[#DFD2BA] text-[#635E56] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Footprints className="w-7 h-7 text-[#A67C37] mb-2 stroke-[1.5]" />
        <span className="font-serif text-base text-[#141413] leading-snug max-w-[18ch]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      style={{ objectPosition }}
      className={className}
      loading="lazy"
    />
  );
}
