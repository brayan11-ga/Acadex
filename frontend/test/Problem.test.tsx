import { StrictMode } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Problem } from '../src/components/landing/Problem';

describe('Escena del problema', () => {
  let reducedMotion = false;
  let compact = false;

  beforeEach(() => {
    reducedMotion = false;
    compact = false;
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? !reducedMotion : compact,
      media: query,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })));
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const renderProblem = () => render(<StrictMode><Problem /></StrictMode>);

  const motionTargets = (container: HTMLElement) => container.querySelectorAll<SVGElement>(
    '[data-problem-object], [data-problem-circuit], [data-problem-node]',
  );

  test('presenta el problema, la ilustración y la salida hacia Funcionalidades con movimiento reducido', () => {
    reducedMotion = true;
    const { container } = renderProblem();

    expect(screen.getByRole('heading', { name: 'Demasiadas tareas. Demasiados lugares.' })).toBeVisible();
    expect(screen.getByText('02 / EL DESAFÍO')).toBeVisible();
    expect(screen.getByRole('img', { name: /fechas de entrega, tiempo y responsabilidades/i })).toBeVisible();
    expect(screen.getByRole('link', { name: '¿Y si todo pudiera estar conectado?' })).toHaveAttribute('href', '#funcionalidades');
    expect(container.querySelectorAll('[data-problem-object]')).toHaveLength(5);
    expect(ScrollTrigger.getById('landing-problem')).toBeUndefined();
    motionTargets(container).forEach((target) => expect(target.style.cssText).toBe(''));
  });

  test('vincula desplazamiento y circuitos a un progreso reversible, sin fijar la escena', () => {
    const { container } = renderProblem();
    const trigger = ScrollTrigger.getById('landing-problem')!;
    const object = container.querySelector('[data-problem-object="task"]')!;
    const circuit = container.querySelector<SVGElement>('[data-problem-circuit]')!;
    const timeline = trigger.animation!;

    expect(trigger.vars.scrub).toBe(true);
    expect(trigger.vars.pin).toBeUndefined();
    const setProgress = (value: number) => act(() => { timeline.progress(value); });
    const x = () => Number(gsap.getProperty(object, 'x'));

    setProgress(0);
    const start = x();
    expect(start).toBe(-105);
    expect(Number.parseFloat(circuit.style.strokeDashoffset)).toBe(1);
    setProgress(0.5);
    expect(x()).toBeGreaterThan(start);
    expect(x()).toBeLessThan(0);
    expect(Number.parseFloat(circuit.style.strokeDashoffset)).toBeLessThan(1);
    setProgress(1);
    expect(x()).toBe(0);
    expect(Number.parseFloat(circuit.style.strokeDashoffset)).toBe(0);
    setProgress(0);
    expect(x()).toBe(start);
    expect(Number.parseFloat(circuit.style.strokeDashoffset)).toBe(1);
  });

  test('reduce el recorrido y elimina el giro en pantallas compactas', () => {
    compact = true;
    const { container } = renderProblem();
    const object = container.querySelector('[data-problem-object="task"]')!;
    const trigger = ScrollTrigger.getById('landing-problem')!;

    act(() => { trigger.animation?.progress(0); });
    expect(Number(gsap.getProperty(object, 'x'))).toBeCloseTo(-65.1);
    expect(Number(gsap.getProperty(object, 'rotation'))).toBe(0);
  });

  test('StrictMode conserva un solo ScrollTrigger y el desmontaje revierte el SVG', () => {
    const { container, unmount } = renderProblem();
    const targets = motionTargets(container);
    expect(ScrollTrigger.getAll().filter((trigger) => trigger.vars.id === 'landing-problem')).toHaveLength(1);

    unmount();
    expect(ScrollTrigger.getById('landing-problem')).toBeUndefined();
    expect(gsap.getTweensOf(targets)).toHaveLength(0);
    targets.forEach((target) => {
      expect(target.style.cssText).toBe('');
      expect(target).not.toHaveAttribute('transform');
    });
  });

  test('revierte la escena cuando se activa movimiento reducido durante la visita', () => {
    const { container } = renderProblem();
    expect(ScrollTrigger.getById('landing-problem')).toBeDefined();

    reducedMotion = true;
    act(() => gsap.matchMediaRefresh());
    expect(ScrollTrigger.getById('landing-problem')).toBeUndefined();
    motionTargets(container).forEach((target) => expect(target.style.cssText).toBe(''));
  });

  test('mantiene una ilustración estática si falla ScrollTrigger', () => {
    vi.spyOn(ScrollTrigger, 'create').mockImplementation(() => {
      throw new Error('ScrollTrigger no disponible');
    });
    const { container } = renderProblem();

    expect(screen.getByRole('img')).toBeVisible();
    expect(screen.getByRole('link')).toBeVisible();
    motionTargets(container).forEach((target) => expect(target.style.cssText).toBe(''));
  });
});
