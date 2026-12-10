import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowRight } from 'lucide-react';

export default function SplashScreen({
  onComplete,
  autoDismissDuration = 4000,
  videoSrc = '/assets/splash-screen.mp4',
}) {
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const videoRef = useRef(null);
  const dismissedRef = useRef(false);

  const isCustomUploadedVideo = Boolean(
    videoSrc && (videoSrc.startsWith('/api/media/') || videoSrc.startsWith('/uploads/'))
  );

  const handleDismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setIsFading(true);
    setTimeout(() => {
      setIsVisible(false);
      if (onComplete) onComplete();
    }, 400);
  }, [onComplete]);

  useEffect(() => {
    if (isCustomUploadedVideo && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }

    const timer = setTimeout(() => {
      handleDismiss();
    }, autoDismissDuration);

    return () => clearTimeout(timer);
  }, [autoDismissDuration, handleDismiss, isCustomUploadedVideo]);

  if (!isVisible) return null;

  return (
    <div
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] w-screen h-[100dvh] flex items-center justify-center bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#F3F1ED_65%,#ECE7DF_100%)] select-none overflow-hidden cursor-pointer transition-opacity duration-400 ease-out ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {isCustomUploadedVideo ? (
        <video
          key={videoSrc}
          ref={videoRef}
          src={videoSrc}
          autoPlay
          playsInline
          muted
          preload="auto"
          onEnded={handleDismiss}
          className="w-full h-full max-w-full max-h-full object-contain pointer-events-none"
        />
      ) : (
        <div className="px-6 flex items-center justify-center">
          <img
            src="/assets/smol-logo-main.png"
            alt="SMOL — Things That Stay"
            className="w-[74vw] max-w-[330px] sm:max-w-[420px] h-auto object-contain animate-smol-splash-reveal pointer-events-none"
          />
        </div>
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleDismiss();
        }}
        aria-label="Skip splash screen"
        className="absolute bottom-6 right-5 z-20 px-3.5 py-2 rounded-full bg-white/85 hover:bg-burgundy hover:text-white text-stone-charcoal border border-warm-cream shadow-sm text-[11px] font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-1.5 transition active:scale-95"
      >
        <span>Skip</span>
        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
      </button>
    </div>
  );
}
