import React from 'react';

export default function SmolLogo({ className = '', onClick, size = 'default' }) {
  const isSmall = size === 'sm';

  return (
    <div
      onClick={onClick}
      role="img"
      aria-label="SMOL — Things That Stay"
      className={`inline-flex flex-col items-center justify-center cursor-pointer select-none transition-transform active:scale-95 ${className}`}
    >
      <span
        className={`font-sans font-semibold text-[#780A20] leading-none uppercase ${
          isSmall
            ? 'text-[6.5px] tracking-[0.24em] mb-[2px]'
            : 'text-[7.5px] sm:text-[9px] tracking-[0.28em] mb-[3px]'
        }`}
      >
        EST. 2026
      </span>

      <img
        src="/assets/smol-wordmark.png"
        alt="SMOL"
        className={`w-auto object-contain block ${
          isSmall ? 'h-[20px] sm:h-[22px]' : 'h-[26px] sm:h-[32px]'
        }`}
        loading="eager"
      />

      <div
        className={`flex items-center justify-center w-full ${
          isSmall ? 'gap-1 mt-[2px]' : 'gap-1.5 mt-[3px]'
        }`}
      >
        <span
          className={`h-[1px] bg-gradient-to-r from-transparent to-[#780A20] ${
            isSmall ? 'w-3' : 'w-3.5 sm:w-5'
          }`}
        />
        <span
          className={`font-serif font-semibold text-[#780A20] leading-none uppercase whitespace-nowrap ${
            isSmall
              ? 'text-[6.5px] tracking-[0.18em]'
              : 'text-[7.5px] sm:text-[9px] tracking-[0.22em]'
          }`}
        >
          THINGS THAT STAY
        </span>
        <span
          className={`h-[1px] bg-gradient-to-l from-transparent to-[#780A20] ${
            isSmall ? 'w-3' : 'w-3.5 sm:w-5'
          }`}
        />
      </div>
    </div>
  );
}
