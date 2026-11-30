import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { benefitAreas } from './benefitAreas';
import type { BenefitCircuitId, BenefitId } from './benefitAreas';

export function useBenefitsMotion() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    const map = scene?.querySelector('.benefits-map');
    if (!scene || !map || typeof window.matchMedia !== 'function') return;

    let media: ReturnType<typeof gsap.matchMedia> | undefined;

    try {
      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { id: 'landing-benefits', trigger: map, start: 'top 49%', end: 'bottom 52%', scrub: true },
        });

        const trace = (id: BenefitCircuitId, start: number, duration: number) => {
          timeline.fromTo(`[data-benefits-circuit="${id}"]`, { strokeDashoffset: 1 }, {
            strokeDashoffset: 0, autoRound: false, duration,
          }, start);
        };
        const light = (id: BenefitId | 'core', start: number) => {
          timeline.fromTo(`[data-benefits-light="${id}"]`, { opacity: 0.16 }, { opacity: 1, duration: 0.11 }, start);
        };

        trace('in', 0, 0.22);
        light('core', 0.17);
        benefitAreas.forEach(({ id }, index) => {
          const start = 0.28 + index * 0.12;
          trace(id, start, 0.22);
          light(id, start + 0.14);
        });
        trace('out', 0.86, 0.14);
      }, scene);
    } catch {
      media?.revert();
      return;
    }

    return () => media?.revert();
  }, []);

  return sceneRef;
}
