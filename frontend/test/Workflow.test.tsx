import { StrictMode } from 'react';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import Workflow from '../src/components/landing/Workflow';

describe('Ruta de Acadex', () => {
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

  const renderWorkflow = () => render(<StrictMode><Workflow /></StrictMode>);

  test('presenta las cuatro etapas en orden y conserva las anclas', async () => {
    reducedMotion = true;
    const user = userEvent.setup();
    renderWorkflow();

    const section = screen.getByRole('region', { name: 'De la idea al objetivo' });
    expect(section).toHaveAttribute('id', 'como-funciona');
    expect(within(section).getByText('Proyecto de clase')).toBeVisible();
    expect(within(section).getByText('Proyecto de ejemplo')).toBeVisible();
    const list = within(section).getByRole('list', { name: 'Etapas del recorrido' });
    expect(within(list).getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Crea', 'Organiza', 'Colabora', 'Avanza',
    ]);
    expect(within(list).getByText('Meta semanal · 6 de 8 tareas completadas')).toBeVisible();

    const exit = within(section).getByRole('link', { name: 'Ver los beneficios' });
    await user.tab();
    expect(exit).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(window.location.hash).toBe('#beneficios');
  });

  test('sincroniza el trazo y las estaciones al avanzar y retroceder sin fijar la página', () => {
    const { container } = renderWorkflow();
    const trigger = ScrollTrigger.getById('landing-workflow')!;
    expect(trigger.vars.scrub).toBe(true);
    expect(trigger.vars.pin).toBeUndefined();
    const progress = (value: number) => act(() => { trigger.animation?.progress(value); });
    const checkpoints = [...container.querySelectorAll<HTMLElement>('[data-workflow-checkpoint]')];
    const segments = [...container.querySelectorAll<SVGPathElement>('.workflow-route__wide [data-workflow-segment]')];
    const charge = () => checkpoints.map((node) => Number(node.style.getPropertyValue('--checkpoint-charge')));
    const dash = () => segments.map((segment) => Number.parseFloat(segment.style.strokeDashoffset));

    progress(0);
    expect(charge()).toEqual([0, 0, 0, 0]);
    expect(dash()).toEqual([1, 1, 1, 1, 1]);
    progress(0.46);
    expect(charge()).toEqual([1, 1, 0, 0]);
    expect(dash().slice(0, 2)).toEqual([0, 0]);
    expect(dash()[2]).toBeGreaterThan(0);
    expect(dash()[2]).toBeLessThan(1);
    const halfway = dash();
    progress(1);
    expect(charge()).toEqual([1, 1, 1, 1]);
    expect(dash()).toEqual([0, 0, 0, 0, 0]);
    progress(0.46);
    expect(charge()).toEqual([1, 1, 0, 0]);
    expect(dash()).toEqual(halfway);
  });

  test('con movimiento reducido mantiene el recorrido completo y elimina los estilos de animación', () => {
    const { container } = renderWorkflow();
    const targets = container.querySelectorAll<HTMLElement | SVGElement>('[data-workflow-checkpoint], [data-workflow-segment]');
    const trigger = ScrollTrigger.getById('landing-workflow')!;
    act(() => { trigger.animation?.progress(0.35); });

    reducedMotion = true;
    act(() => gsap.matchMediaRefresh());
    expect(ScrollTrigger.getById('landing-workflow')).toBeUndefined();
    expect(gsap.getTweensOf(targets)).toHaveLength(0);
    targets.forEach((target) => expect(target.style.strokeDashoffset).toBe(''));
    targets.forEach((target) => expect(target.style.getPropertyValue('--checkpoint-charge')).toBe(''));
    for (const title of ['Crea', 'Organiza', 'Colabora', 'Avanza']) {
      expect(screen.getByRole('heading', { name: title })).toBeVisible();
    }
  });

  test('StrictMode registra un solo ScrollTrigger y lo limpia al desmontar', () => {
    const { container, unmount } = renderWorkflow();
    const targets = container.querySelectorAll('[data-workflow-checkpoint], [data-workflow-segment]');
    expect(ScrollTrigger.getAll().filter((trigger) => trigger.vars.id === 'landing-workflow')).toHaveLength(1);

    unmount();
    expect(ScrollTrigger.getById('landing-workflow')).toBeUndefined();
    expect(gsap.getTweensOf(targets)).toHaveLength(0);
  });

  test('conserva el contenido y la salida si ScrollTrigger no se inicializa', () => {
    vi.spyOn(ScrollTrigger, 'create').mockImplementation(() => { throw new Error('ScrollTrigger no disponible'); });
    renderWorkflow();

    expect(screen.getByRole('heading', { name: 'Avanza' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Ver los beneficios' })).toBeVisible();
    expect(ScrollTrigger.getById('landing-workflow')).toBeUndefined();
  });
});
