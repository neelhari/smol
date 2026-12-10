import React from 'react';

export default function SmolLogo({ className = 'h-10 sm:h-12', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center cursor-pointer select-none transition-transform active:scale-95 ${className}`}
    >
      {/* 100% Transparent, flush-trimmed EST. 2026 SMOL logo */}
      <img
        src="/assets/smol-logo-main.png"
        alt="SMOL — Things That Stay"
        className="h-full w-auto object-contain block"
        loading="eager"
      />
    </div>
  );
}
