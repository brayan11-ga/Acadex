import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { workflowSteps } from './workflowSteps';

export function useWorkflowMotion() {
  const routeRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const route = routeRef.current;
    if (!route || typeof window.matchMedia !== 'function') return;

    let media: ReturnType<typeof gsap.matchMedia> | undefined;

    try {
      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const checkpoints = route.querySelectorAll<HTMLElement>('[data-workflow-checkpoint]');
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { id: 'landing-workflow', trigger: route, start: 'top 67%', end: 'bottom 67%', scrub: true },
        });
        const row = 1 / workflowSteps.length;
        const edge = row / 2;

        // The circuit reaches the centre of each row when its checkpoint lights up.
        for (let index = 0; index <= checkpoints.length; index += 1) {
          const segment = route.querySelectorAll(`[data-workflow-segment="${index}"]`);
          const arrival = index * row + edge;
          timeline.fromTo(segment, { strokeDashoffset: 1 }, {
            strokeDashoffset: 0,
            autoRound: false,
            duration: index === 0 || index === checkpoints.length ? edge : row,
          }, Math.max(0, arrival - row));
          if (index < checkpoints.length) {
            timeline.fromTo(checkpoints[index], { '--checkpoint-charge': 0 }, {
              '--checkpoint-charge': 1, duration: 0.045,
            }, arrival);
          }
        }
      }, route);
    } catch {
      media?.revert();
      return;
    }

    return () => media?.revert();
  }, []);

  return routeRef;
}
