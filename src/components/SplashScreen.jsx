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
    }, 500);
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
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-black select-none overflow-hidden cursor-pointer transition-opacity duration-500 ease-out ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Pure, Full Video Viewport */}
      <div className="relative w-full h-full max-w-md sm:max-w-lg md:max-w-xl max-h-screen overflow-hidden flex items-center justify-center pointer-events-none">
        {/* Scaled (scale-[1.18] to scale-[1.20]) to push corner watermarks completely outside the container */}
        <video
          ref={videoRef}
          src="/assets/spalshscreen.mp4"
          autoPlay
          playsInline
          muted
          onEnded={handleDismiss}
          className="w-full h-full object-cover object-center scale-[1.18] sm:scale-[1.20] origin-center"
        />

        {/* Soft edge vignette to ensure corner watermark is 100% invisible on all phone aspect ratios */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/50 via-transparent to-black/30" />
        <div className="absolute bottom-0 right-0 w-44 h-32 pointer-events-none bg-gradient-to-tl from-black/90 via-black/40 to-transparent" />
      </div>
    </div>
  );
}
