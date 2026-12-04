import { StrictMode } from 'react';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import CtaSection from '../src/components/landing/CtaSection';
import Footer from '../src/components/landing/Footer';
import { ThemeProvider } from '../src/contexts/ThemeContext';

describe('El comienzo y cierre de la landing', () => {
  let reducedMotion: boolean;

  beforeEach(() => {
    reducedMotion = false;
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion: no-preference') && !reducedMotion,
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

  const mount = () => render(
    <StrictMode>
      <MemoryRouter initialEntries={['/']}>
        <ThemeProvider>
          <Routes>
            <Route path="/" element={<><CtaSection /><Footer isLandingPage /></>} />
            <Route path="/registrarse" element={<h1>Registro</h1>} />
            <Route path="/iniciarSesion" element={<h1>Inicio de sesión</h1>} />
          </Routes>
        </ThemeProvider>
      </MemoryRouter>
    </StrictMode>,
  );

  const getCta = () => screen.getByRole('region', { name: 'Tu próximo proyecto comienza aquí' });
  const targets = (container: HTMLElement) => container.querySelectorAll<SVGElement>('[data-cta-trace], [data-cta-light]');

  test.each([
    { tabs: 1, cta: 'Crear mi espacio', route: '/registrarse', destination: 'Registro' },
    { tabs: 2, cta: 'Iniciar sesión', route: '/iniciarSesion', destination: 'Inicio de sesión' },
  ])('el CTA «$cta» navega a $route con teclado', async ({ tabs, cta, route, destination }) => {
    const user = userEvent.setup();
    mount();

    const link = within(getCta()).getByRole('link', { name: cta });
    expect(link).toHaveAttribute('href', route);
    for (let i = 0; i < tabs; i++) await user.tab();
    expect(link).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: destination })).toBeVisible();
    expect(ScrollTrigger.getById('landing-cta')).toBeUndefined();
  });

  test('el Footer de la landing recupera el nombre Acadex y el copyright sin enlaces', () => {
    mount();

    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveClass('landing-footer');
    expect(within(footer).getByRole('heading', { name: 'Acadex' })).toBeVisible();
    expect(within(footer).getByText('© 2026 Acadex. Todos los derechos reservados.')).toBeVisible();
    expect(within(footer).queryByRole('link')).not.toBeInTheDocument();
  });

  test('conserva el pie compartido fuera de la landing', () => {
    render(<Footer />);

    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveClass('footer');
    expect(within(footer).getByRole('heading', { name: 'Acadex' })).toBeVisible();
    expect(within(footer).queryByRole('link', { name: 'Volver al inicio' })).not.toBeInTheDocument();
  });

  test('ilumina entrada, marco y salida en orden y revierte al desplazar hacia atrás', () => {
    const { container, unmount } = mount();
    const trigger = ScrollTrigger.getById('landing-cta')!;
    expect(ScrollTrigger.getAll().filter(({ vars }) => vars.id === 'landing-cta')).toHaveLength(1);
    expect(trigger.vars.scrub).toBe(true);
    expect(trigger.vars.pin).toBeUndefined();

    const offset = (name: string) => parseFloat(container.querySelector<SVGElement>(`[data-cta-trace="${name}"]`)!.style.strokeDashoffset);
    const progress = (value: number) => act(() => { trigger.animation?.progress(value); });

    progress(0);
    expect(offset('feed')).toBe(1);
    expect(offset('frame')).toBe(1);
    progress(0.5);
    const frameMidpoint = offset('frame');
    expect(offset('feed')).toBe(0);
    expect(frameMidpoint).toBeGreaterThan(0);
    expect(frameMidpoint).toBeLessThan(1);
    expect(offset('threshold')).toBe(1);
    progress(1);
    expect(offset('wing')).toBe(0);
    expect(offset('threshold')).toBe(0);
    progress(0.5);
    expect(offset('frame')).toBe(frameMidpoint);
    expect(offset('threshold')).toBe(1);
    expect(within(getCta()).getAllByRole('link').every((link) => link.style.cssText === '')).toBe(true);

    const elements = targets(container);
    unmount();
    expect(ScrollTrigger.getById('landing-cta')).toBeUndefined();
    expect(gsap.getTweensOf(elements)).toHaveLength(0);
    elements.forEach((element) => expect(element.style.cssText).toBe(''));
  });

  test('el movimiento reducido limpia la animación y deja el portal y las acciones visibles', () => {
    const { container } = mount();
    act(() => { ScrollTrigger.getById('landing-cta')?.animation?.progress(0.5); });

    reducedMotion = true;
    act(() => gsap.matchMediaRefresh());

    expect(ScrollTrigger.getById('landing-cta')).toBeUndefined();
    expect(container.querySelector('.landing-cta__art')).toBeVisible();
    targets(container).forEach((element) => expect(element.style.cssText).toBe(''));
    within(getCta()).getAllByRole('link').forEach((link) => expect(link).toBeVisible());
  });

  test('mantiene la escena y sus enlaces con movimiento reducido desde el inicio o sin ScrollTrigger', () => {
    reducedMotion = true;
    const { unmount } = mount();
    expect(ScrollTrigger.getById('landing-cta')).toBeUndefined();
    expect(within(getCta()).getByRole('link', { name: 'Crear mi espacio' })).toBeVisible();
    unmount();

    reducedMotion = false;
    vi.spyOn(ScrollTrigger, 'create').mockImplementation(() => { throw new Error('ScrollTrigger no disponible'); });
    const { container } = mount();
    expect(container.querySelector('.landing-cta__art')).toBeVisible();
    targets(container).forEach((element) => expect(element.style.cssText).toBe(''));
    within(getCta()).getAllByRole('link').forEach((link) => expect(link).toBeVisible());
  });
});
