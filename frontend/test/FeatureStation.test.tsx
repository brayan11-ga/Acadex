import { StrictMode } from 'react';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, test, vi } from 'vitest';
import Features from '../src/components/landing/Features';

const mockMotionPreference = (reduced: boolean) => {
  vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
    matches: query.includes('no-preference') ? !reduced : reduced,
    media: query,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })));
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
};

const renderSolution = () => render(<StrictMode><Features /></StrictMode>);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Estación de control de Acadex', () => {
  test('selecciona los cuatro módulos y solo muestra su descripción y sus datos de ejemplo', async () => {
    mockMotionPreference(true);
    const user = userEvent.setup();
    renderSolution();
    expect(screen.getByRole('tab', { name: 'Gestión de tareas', selected: true })).toBeInTheDocument();
    expect(screen.getByText('Datos de ejemplo')).toBeVisible();

    const examples = [
      ['Grupos de trabajo', 'Ana Mora', /consulta sus integrantes/],
      ['Seguimiento del tiempo', '18:42', /cronómetro de una tarea/],
      ['Estadísticas y progreso', '6 de 8 completadas', /alcanzar tu meta semanal/],
      ['Gestión de tareas', 'Preparar entrega', /fecha y prioridad/],
    ] as const;

    for (const [name, example, description] of examples) {
      const tab = screen.getByRole('tab', { name });
      await user.click(tab);
      const panel = screen.getByRole('tabpanel', { name });
      expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
      expect(tab).toHaveAttribute('aria-selected', 'true');
      expect(tab).toHaveAttribute('aria-controls', panel.id);
      expect(within(panel).getByRole('heading', { name })).toBeVisible();
      expect(within(panel).getByText(description)).toBeVisible();
      expect(within(panel).getByText(example)).toBeVisible();
    }
  });

  test('mueve foco y selección con flechas, inicio y fin, y permite entrar al panel', async () => {
    mockMotionPreference(true);
    const user = userEvent.setup();
    renderSolution();

    await user.tab();
    expect(screen.getByRole('tab', { name: 'Gestión de tareas' })).toHaveFocus();
    const sequence = [
      ['{ArrowRight}', 'Grupos de trabajo'],
      ['{End}', 'Estadísticas y progreso'],
      ['{ArrowRight}', 'Gestión de tareas'],
      ['{ArrowLeft}', 'Estadísticas y progreso'],
      ['{Home}', 'Gestión de tareas'],
    ] as const;

    for (const [key, name] of sequence) {
      await user.keyboard(key);
      expect(screen.getByRole('tab', { name, selected: true })).toHaveFocus();
    }

    await user.tab();
    expect(screen.getByRole('tabpanel', { name: 'Gestión de tareas' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Ver cómo funciona' })).toHaveAttribute('href', '#como-funciona');
  });

  test('mantiene la estación y la selección funcionales con movimiento reducido', async () => {
    mockMotionPreference(true);
    const user = userEvent.setup();
    const { container } = renderSolution();

    await user.click(screen.getByRole('tab', { name: 'Seguimiento del tiempo' }));
    expect(screen.getByRole('tabpanel', { name: 'Seguimiento del tiempo' })).toBeVisible();
    expect(ScrollTrigger.getById('landing-solution')).toBeUndefined();
    const targets = container.querySelectorAll('[data-solution-station], [data-solution-view]');
    expect(gsap.getTweensOf(targets)).toHaveLength(0);
    targets.forEach((target) => expect(target).not.toHaveAttribute('style'));
  });

  test('limpia la entrada y el movimiento del panel en StrictMode y al cambiar la preferencia', () => {
    mockMotionPreference(false);
    const getBounds = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.hasAttribute('data-solution-station')
        ? new DOMRect(0, 1000, 800, 300)
        : getBounds.call(this);
    });
    const { container, unmount } = renderSolution();
    const targets = container.querySelectorAll('[data-solution-station], [data-solution-view]');
    expect(ScrollTrigger.getAll().filter((trigger) => trigger.vars.id === 'landing-solution')).toHaveLength(1);
    expect(gsap.getTweensOf(targets)).toHaveLength(2);

    // GSAP omite cambios de media consecutivos dentro de su ventana de 2 ms.
    const start = Date.now();
    const now = vi.spyOn(Date, 'now').mockReturnValue(start + 10);
    mockMotionPreference(true);
    act(() => gsap.matchMediaRefresh());
    expect(ScrollTrigger.getById('landing-solution')).toBeUndefined();
    expect(gsap.getTweensOf(targets)).toHaveLength(0);

    now.mockReturnValue(start + 20);
    mockMotionPreference(false);
    act(() => gsap.matchMediaRefresh());
    expect(ScrollTrigger.getById('landing-solution')).toBeDefined();
    unmount();
    expect(ScrollTrigger.getById('landing-solution')).toBeUndefined();
    expect(gsap.getTweensOf(targets)).toHaveLength(0);
  });
});
