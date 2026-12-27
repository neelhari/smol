import { useEffect } from 'react';
import Lenis from 'lenis';

export default function SmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      autoRaf: true,
      prevent: (node) =>
        Boolean(
          node?.closest?.(
            '[data-lenis-prevent], .overflow-y-auto, .overflow-auto, textarea, select'
          )
        ),
    });

    window.__smolLenis = lenis;

    return () => {
      if (window.__smolLenis === lenis) {
        delete window.__smolLenis;
      }
      lenis.destroy();
    };
  }, []);

  return null;
}
