import React from 'react';

export default function SmolLogo({ className = 'h-9 sm:h-11', onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`inline-flex items-center cursor-pointer select-none transition-transform active:scale-95 ${className}`}
    >
      {/* 100% Transparent, flush-trimmed SMOL logo with tagline, optimized for high legibility */}
      <img
        src="/assets/smol-logo-with-tagline-transparent.png"
        alt="SMOL - BEAUTY BEYOND TRENDS"
        className="h-full w-auto object-contain block drop-shadow-2xs"
        loading="eager"
      />
    </div>
  );
}
