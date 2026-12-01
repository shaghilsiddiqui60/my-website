import React, { useState } from 'react';
import { isSafeUrl } from '../lib/format';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [errored, setErrored] = useState(false);

  if (!src || !isSafeUrl(src) || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4F8FF] via-[#EFF5FF] to-[#E2E8F0] p-6 text-center text-[#334E68] ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="mb-3 h-8 w-8 text-[#1D4ED8]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <path d="M12 3l3.5 5.5L21 9l-4 4.5 1 6.5-6-3-6 3 1-6.5L3 9l5.5-.5L12 3z" />
        </svg>
        <span className="font-serif text-sm font-medium tracking-wide text-[#0F172A]">
          {fallbackTitle || 'NAHID FASHION DESIGNER'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
