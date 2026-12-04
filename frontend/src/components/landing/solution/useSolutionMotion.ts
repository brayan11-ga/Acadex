import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { FeatureId } from './featureModules';

const motionQuery = '(prefers-reduced-motion: no-preference)';

export function useSolutionMotion(activeId: FeatureId) {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const station = section?.querySelector('[data-solution-station]');
    if (!section || !station || typeof window.matchMedia !== 'function') return;

    let media: ReturnType<typeof gsap.matchMedia> | undefined;
    try {
      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia();
      media.add(motionQuery, () => {
        gsap.from(station, {
          y: 16, opacity: 0.86, duration: 0.72, ease: 'power2.out',
          scrollTrigger: { id: 'landing-solution', trigger: station, start: 'top 82%', once: true },
        });
      }, section);
    } catch {
      media?.revert();
      return;
    }

    return () => media?.revert();
  }, []);

  useLayoutEffect(() => {
    const panel = sectionRef.current?.querySelector('[data-solution-view]');
    if (!panel || typeof window.matchMedia !== 'function') return;

    let media: ReturnType<typeof gsap.matchMedia> | undefined;
    try {
      media = gsap.matchMedia();
      media.add(motionQuery, () => {
        gsap.from(panel, { x: 5, opacity: 0.82, duration: 0.23, ease: 'power2.out' });
      });
    } catch {
      media?.revert();
      return;
    }

    return () => media?.revert();
  }, [activeId]);

  return sectionRef;
}
