import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { landingNavigation } from '../public-navigation/landingNavigation';
import type { LandingSectionId } from '../public-navigation/landingNavigation';

const protectedContent = 'a[href], button, input, [role="tabpanel"], h1, h2, h3, p';

function overlaps(a: DOMRect, b: DOMRect) {
  return b.width > 0 && b.height > 0 && a.left < b.right && a.right > b.left
    && a.top < b.bottom && a.bottom > b.top;
}

function coversContent(slot: DOMRect, sections: NodeListOf<Element>) {
  for (const section of sections) {
    if (!overlaps(slot, section.getBoundingClientRect())) continue;

    for (const element of section.querySelectorAll(protectedContent)) {
      if (!overlaps(slot, element.getBoundingClientRect())) continue;
      if (!element.matches('h1, h2, h3, p')) return true;

      const text = document.createRange();
      text.selectNodeContents(element);
      if (Array.from(text.getClientRects()).some((rect) => overlaps(slot, rect))) return true;
    }
  }
  return false;
}

export function useLandingNavigation(rootRef: RefObject<HTMLDivElement | null>) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [navigation, setNavigation] = useState<{ activeSection: LandingSectionId; showBackToTop: boolean }>({
    activeSection: 'inicio',
    showBackToTop: false,
  });

  useEffect(() => {
    const { hash } = location;
    if (!hash && navigationType === 'POP') return;

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(hash ? hash.slice(1) : 'inicio');
      if (!target || !rootRef.current?.contains(target)) return;

      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      // An initial URL fragment should land before the browser restores its scroll position.
      const behavior = reduceMotion || navigationType === 'POP' ? 'instant' : 'smooth';
      target.focus({ preventScroll: true });
      if (hash) {
        target.scrollIntoView?.({ block: 'start', behavior });
      } else {
        window.scrollTo({ top: 0, behavior });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location, navigationType, rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const header = root.querySelector('.public-navbar');
    const slot = root.querySelector('.landing-back-to-top');
    const anchors = landingNavigation.map(({ id }) => ({ id, element: root.querySelector(`#${id}`) }));
    const sections = root.querySelectorAll('main > section, .landing-footer');
    let frame = 0;

    const update = () => {
      frame = 0;
      // Include the scroll margins of the scene anchors below the sticky header.
      const activeLine = Math.max(101, (header?.getBoundingClientRect().bottom ?? 0) + 22);
      let activeSection: LandingSectionId = 'inicio';
      for (const { id, element } of anchors) {
        const bounds = element?.getBoundingClientRect();
        if (bounds && bounds.height > 0 && bounds.top <= activeLine) activeSection = id;
      }

      const showBackToTop = window.scrollY >= 150 && !!slot && !coversContent(slot.getBoundingClientRect(), sections);
      setNavigation((current) => (
        current.activeSection === activeSection && current.showBackToTop === showBackToTop
          ? current
          : { activeSection, showBackToTop }
      ));
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [rootRef]);

  return navigation;
}
