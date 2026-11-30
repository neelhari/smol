import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, ArrowRight, Sparkles } from 'lucide-react';

export default function SplashScreen({ onComplete, autoDismissDuration = 4000 }) {
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef(null);

  const handleDismiss = () => {
    if (isFading) return;
    setIsFading(true);
    setTimeout(() => {
      setIsVisible(false);
      if (onComplete) onComplete();
    }, 600);
  };

  // Video time update and progress tracking
  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.duration) {
      const current = videoRef.current.currentTime;
      const duration = videoRef.current.duration;
      setProgress((current / duration) * 100);
    }
  };

  // Ensure autoplay and fallback timer
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay with muted is usually allowed, ignore error
      });
    }

    const timer = setTimeout(() => {
      handleDismiss();
    }, autoDismissDuration);

    return () => clearTimeout(timer);
  }, [autoDismissDuration]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-stone-charcoal select-none overflow-hidden transition-all duration-700 ease-out ${
        isFading ? 'opacity-0 pointer-events-none scale-102' : 'opacity-100'
      }`}
    >
      {/* Background ambient glow blur */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-golden/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-burgundy/20 rounded-full blur-3xl animate-pulse" />
      </div>

      {/* Main Video Viewport (Responsive: full-bleed on mobile 9:16, centered luxury frame on desktop) */}
      <div className="relative w-full h-full max-w-md sm:max-w-lg md:max-w-xl max-h-screen overflow-hidden flex items-center justify-center">
        {/* The Splash Video - Zoomed slightly (scale-112) so any AI watermark in corners is cleanly cropped off */}
        <video
          ref={videoRef}
          src="/assets/spalshscreen.mp4"
          autoPlay
          playsInline
          muted={isMuted}
          onEnded={handleDismiss}
          onTimeUpdate={handleTimeUpdate}
          className="w-full h-full object-cover object-center scale-[1.12] sm:scale-[1.14] origin-center transition-transform duration-1000"
        />

        {/* Cinematic Vignette Overlays (Softly frames video and ensures text readability) */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-stone-charcoal/90 via-transparent to-stone-charcoal/60" />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-stone-charcoal/30 via-transparent to-stone-charcoal/30" />

        {/* CORNER COVER 1: Bottom-Right AI Symbol Shield & Brand Seal */}
        {/* Positions directly over the standard AI logo/watermark location */}
        <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 pointer-events-auto flex items-center gap-2">
          {/* Audio toggle button */}
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className="p-2 sm:px-2.5 sm:py-1.5 rounded-full bg-stone-charcoal/85 hover:bg-stone-charcoal backdrop-blur-md text-butter/90 border border-golden/30 shadow-floating transition-all active:scale-95 flex items-center gap-1.5 text-[11px]"
            title={isMuted ? 'Turn Sound On' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-butter/70" /> : <Volume2 className="w-3.5 h-3.5 text-golden animate-pulse" />}
            <span className="hidden sm:inline font-sans">{isMuted ? 'Muted' : 'Sound'}</span>
          </button>

          {/* Luxury Brand Seal covering watermark area */}
          <div className="px-3 py-1.5 rounded-full bg-stone-charcoal/90 backdrop-blur-md border border-golden/30 shadow-floating flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-golden animate-ping" />
            <span className="text-[10px] sm:text-[11px] font-sans font-medium tracking-widest text-butter uppercase">
              SMOL
            </span>
          </div>
        </div>

        {/* CORNER COVER 2: Bottom-Left Luxury Brand Tagline */}
        <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-30 pointer-events-none">
          <div className="flex items-center gap-1.5 text-golden text-[10px] tracking-wider uppercase font-semibold">
            <Sparkles className="w-3 h-3 text-golden" />
            <span>Beauty Beyond Trends</span>
          </div>
          <p className="text-[9px] text-white/50 tracking-widest uppercase mt-0.5">
            Everyday 18K Fine Gold
          </p>
        </div>

        {/* Top Header: Brand Emblem & Quick Skip / Enter Button */}
        <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 z-30 flex items-center justify-between">
          {/* Logo Brand Mark */}
          <div className="flex items-center gap-2 bg-stone-charcoal/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            <img
              src="/assets/smol-logo-with-tagline-transparent.png"
              alt="SMOL"
              className="h-5 sm:h-6 w-auto object-contain brightness-0 invert"
            />
          </div>

          {/* Skip / Enter Store CTA */}
          <button
            type="button"
            onClick={handleDismiss}
            className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 active:bg-burgundy text-white text-xs font-medium tracking-wide backdrop-blur-md border border-white/20 shadow-sm transition-all active:scale-95"
          >
            <span>Skip</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Bottom Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-30">
          <div
            className="h-full bg-gradient-to-r from-golden via-butter to-golden transition-all duration-150 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
