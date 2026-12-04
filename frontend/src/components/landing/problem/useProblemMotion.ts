import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { problemObjects } from './problemObjects';

export function useProblemMotion() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene || typeof window.matchMedia !== 'function') return;

    let media: ReturnType<typeof gsap.matchMedia> | undefined;

    try {
      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia();
      media.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          compact: '(max-width: 600px)',
        },
        ({ conditions }) => {
          if (!conditions?.motion) return;

          const compact = conditions.compact;
          const distance = compact ? 0.62 : 1;
          const objects = scene.querySelectorAll<SVGGElement>('[data-problem-object]');
          gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              id: 'landing-problem',
              trigger: scene,
              start: compact ? 'top 62%' : 'top 39%',
              end: compact ? 'bottom 56%' : 'bottom 61%',
              scrub: true,
            },
          })
            .fromTo(objects, {
              x: (index: number) => problemObjects[index].scatter[0] * distance,
              y: (index: number) => problemObjects[index].scatter[1] * distance,
              rotation: (index: number) => compact ? 0 : problemObjects[index].scatter[2],
              transformOrigin: '50% 62%',
            }, {
              x: 0,
              y: 0,
              rotation: 0,
              duration: 0.85,
              stagger: compact ? 0 : 0.035,
              ease: 'power1.inOut',
            }, 0)
            .fromTo('[data-problem-circuit]', { strokeDashoffset: 1, opacity: 0.13 }, {
              strokeDashoffset: 0, opacity: 1, autoRound: false, duration: 0.58, stagger: compact ? 0 : 0.03,
            }, 0.38)
            .fromTo('[data-problem-node]', { opacity: 0.25 }, { opacity: 1, duration: 0.36 }, 0.82);
        },
        scene,
      );
    } catch {
      media?.revert();
      return;
    }

    return () => media?.revert();
  }, []);

  return sceneRef;
}
