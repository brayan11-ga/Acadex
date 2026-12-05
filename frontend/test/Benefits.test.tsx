import { StrictMode } from 'react';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import Benefits from '../src/components/landing/Benefits';

describe('Escena de la transformación', () => {
  let reducedMotion: boolean;

  beforeEach(() => {
    reducedMotion = false;
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion: no-preference') ? !reducedMotion : false,
      media: query,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })));
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const renderBenefits = () => render(<StrictMode><Benefits /></StrictMode>);
  const targets = (container: HTMLElement) => container.querySelectorAll<SVGElement>(
    '[data-benefits-circuit], [data-benefits-light]',
  );

  test('conserva el ancla y expone los cuatro beneficios y el proyecto como contenido legible', () => {
    reducedMotion = true;
    renderBenefits();

    const section = screen.getByRole('region', { name: 'Todo conectado. Todo avanza' });
    expect(section).toHaveAttribute('id', 'beneficios');
    expect(section).toHaveAttribute('tabindex', '-1');
    expect(within(section).getByText('Proyecto de ejemplo')).toBeVisible();
    expect(within(section).getByText('Proyecto de clase')).toBeVisible();

    const list = within(section).getByRole('list', { name: 'Beneficios del espacio conectado' });
    expect(within(list).getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Mayor organización', 'Mejor colaboración', 'Gestión del tiempo', 'Control del progreso',
    ]);
    expect(within(list).getByText('Reconoce lo que has completado y lo que falta por hacer.')).toBeVisible();
    expect(ScrollTrigger.getById('landing-benefits')).toBeUndefined();
  });

  test('enciende primero la entrada y el núcleo y revierte los circuitos al retroceder', () => {
    const { container } = renderBenefits();
    const trigger = ScrollTrigger.getById('landing-benefits')!;
    const paths = [...container.querySelectorAll<SVGElement>('[data-benefits-circuit]')];
    const core = container.querySelector<SVGElement>('[data-benefits-light="core"]')!;
    const progress = (value: number) => act(() => { trigger.animation?.progress(value); });
    const offsets = () => paths.map((path) => Number.parseFloat(path.style.strokeDashoffset));

    expect(trigger.vars.scrub).toBe(true);
    expect(trigger.vars.pin).toBeUndefined();
    progress(0);
    expect(offsets()).toEqual([1, 1, 1, 1, 1, 1]);
    expect(Number(core.style.opacity)).toBeCloseTo(0.16);
    progress(0.55);
    const middle = offsets();
    expect(middle[0]).toBe(0);
    expect(middle[2]).toBeGreaterThan(0);
    expect(middle[2]).toBeLessThan(1);
    expect(middle[5]).toBe(1);
    expect(Number(core.style.opacity)).toBe(1);
    progress(1);
    expect(offsets()).toEqual([0, 0, 0, 0, 0, 0]);
    progress(0.55);
    expect(offsets()).toEqual(middle);
    progress(0);
    expect(offsets()).toEqual([1, 1, 1, 1, 1, 1]);
    expect(screen.getByRole('heading', { name: 'Control del progreso' })).toBeVisible();
  });

  test('al activar movimiento reducido revierte los estilos y mantiene la ilustración estática', () => {
    const { container } = renderBenefits();
    act(() => { ScrollTrigger.getById('landing-benefits')?.animation?.progress(0.55); });

    reducedMotion = true;
    act(() => gsap.matchMediaRefresh());
    expect(ScrollTrigger.getById('landing-benefits')).toBeUndefined();
    targets(container).forEach((element) => expect(element.style.cssText).toBe(''));
    expect(container.querySelector('.benefits-map')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Gestión del tiempo' })).toBeVisible();
  });

  test('StrictMode registra una sola instancia y revierte la animación al desmontar', () => {
    const { container, unmount } = renderBenefits();
    const elements = targets(container);
    expect(ScrollTrigger.getAll().filter((trigger) => trigger.vars.id === 'landing-benefits')).toHaveLength(1);

    unmount();
    expect(ScrollTrigger.getById('landing-benefits')).toBeUndefined();
    expect(gsap.getTweensOf(elements)).toHaveLength(0);
    elements.forEach((element) => expect(element.style.cssText).toBe(''));
  });

  test('mantiene el contenido y el mapa si ScrollTrigger no se inicializa', () => {
    vi.spyOn(ScrollTrigger, 'create').mockImplementation(() => { throw new Error('ScrollTrigger no disponible'); });
    const { container } = renderBenefits();

    expect(screen.getByRole('heading', { name: 'Mejor colaboración' })).toBeVisible();
    expect(container.querySelector('.benefits-map')).toBeVisible();
    targets(container).forEach((element) => expect(element.style.cssText).toBe(''));
  });
});
