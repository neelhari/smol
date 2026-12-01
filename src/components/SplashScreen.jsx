import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

export default function SplashScreen({ onComplete, autoDismissDuration = 4000 }) {
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const videoRef = useRef(null);

  const handleDismiss = () => {
    if (isFading) return;
    setIsFading(true);
    setTimeout(() => {
      setIsVisible(false);
      if (onComplete) onComplete();
    }, 400);
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }

    const timer = setTimeout(() => {
      handleDismiss();
    }, autoDismissDuration);

    return () => clearTimeout(timer);
  }, [autoDismissDuration]);

  if (!isVisible) return null;

  return (
    <div
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-stone-charcoal select-none overflow-hidden cursor-pointer transition-opacity duration-400 ease-out ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Exact 9:16 Video Frame fitted inside viewport so SMOL logo never clips on any device */}
      <div
        className="relative aspect-[9/16] overflow-hidden flex items-center justify-center"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
        }}
      >
        <video
          ref={videoRef}
          src="/assets/spalshscreen.mp4"
          autoPlay
          playsInline
          muted
          onEnded={handleDismiss}
          className="w-full h-full object-cover pointer-events-none"
        />

        {/* Single round skip button (no text) positioned directly over the AI watermark */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDismiss();
          }}
          aria-label="Skip splash screen"
          style={{
            right: '16.65%',
            bottom: '10.12%',
            transform: 'translate(50%, 50%)',
          }}
          className="absolute z-20 w-[11.5%] aspect-square rounded-full bg-stone-charcoal hover:bg-burgundy text-butter border border-golden/50 shadow-floating flex items-center justify-center cursor-pointer transition-colors active:scale-95"
        >
          <ArrowRight className="w-[42%] h-[42%]" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
