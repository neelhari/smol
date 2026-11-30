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
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#FAF6F0] select-none overflow-hidden cursor-pointer transition-opacity duration-400 ease-out ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 100% Pure, Clean Video Viewport - Zero gradients, Zero overlays */}
      <div className="relative w-full h-full max-w-md sm:max-w-lg md:max-w-xl max-h-screen overflow-hidden flex items-center justify-center pointer-events-none">
        {/* Scaled from the top so the bottom AI mark is pushed completely out of frame */}
        <video
          ref={videoRef}
          src="/assets/spalshscreen.mp4"
          autoPlay
          playsInline
          muted
          onEnded={handleDismiss}
          className="w-full h-full object-cover object-top scale-[1.24] origin-top"
        />
      </div>
    </div>
  );
}
