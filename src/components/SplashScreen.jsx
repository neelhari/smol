import React, { useState, useEffect, useRef } from 'react';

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
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-black select-none overflow-hidden cursor-pointer transition-opacity duration-400 ease-out ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 
        Aspect-ratio locked container (9:16):
        - Full natural width is preserved so the SMOL logo is never cut off on the sides.
        - h-[105%] with object-top pushes the bottom 5% (where the AI mark sits) just below the bottom edge.
        - Zero artificial gradient boxes, zero blur stains.
      */}
      <div className="relative h-full max-h-screen aspect-[9/16] overflow-hidden flex items-center justify-center pointer-events-none">
        <video
          ref={videoRef}
          src="/assets/spalshscreen.mp4"
          autoPlay
          playsInline
          muted
          onEnded={handleDismiss}
          className="w-full h-[105%] object-cover object-top"
        />
      </div>
    </div>
  );
}
