import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function useCtaMotion() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene || typeof window.matchMedia !== 'function') return;

    let media: ReturnType<typeof gsap.matchMedia> | undefined;

    try {
      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { id: 'landing-cta', trigger: scene, start: 'top 76%', end: 'clamp(top 31%)', scrub: true },
        });

        timeline
          .fromTo('[data-cta-trace="feed"]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.26 }, 0)
          .fromTo('[data-cta-trace="frame"]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.43 }, 0.18)
          .fromTo('[data-cta-light]', { opacity: 0.12 }, { opacity: 1, duration: 0.5 }, 0.25)
          .fromTo('[data-cta-trace="wing"]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.28 }, 0.58)
          .fromTo('[data-cta-trace="threshold"]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.27 }, 0.73);
      }, scene);
    } catch {
      media?.revert();
      return;
    }

    return () => media?.revert();
  }, []);

  return sceneRef;
}
