import { useRef } from 'react';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { BackToTopButton } from '../src/components/landing/BackToTopButton';
import { PublicNavbar } from '../src/components/public-navigation/PublicNavbar';
import { landingNavigation } from '../src/components/public-navigation/landingNavigation';
import { useLandingNavigation } from '../src/components/landing/useLandingNavigation';
import { ThemeProvider } from '../src/contexts/ThemeContext';

function NavigationFixture({ scrollSection }: { scrollSection?: (options: ScrollIntoViewOptions) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { activeSection, showBackToTop } = useLandingNavigation(root);
  return (
    <div ref={root}>
      <PublicNavbar activeSection={activeSection} />
      <main>
        {landingNavigation.map(({ id }) => (
          <section key={id} id={id} tabIndex={-1} ref={(element) => {
            if (element && scrollSection) element.scrollIntoView = scrollSection;
          }} />
        ))}
      </main>
      <BackToTopButton visible={showBackToTop} />
      <output data-testid="ruta">{location.pathname}{location.hash}</output>
    </div>
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

describe('Navegación por scroll de la landing', () => {
  function prepareViewport() {
    let scrollY = 0;
    let frame: FrameRequestCallback | undefined;
    vi.stubGlobal('requestAnimationFrame', vi.fn((callback: FrameRequestCallback) => { frame = callback; return 1; }));
    const cancel = vi.fn();
    vi.stubGlobal('cancelAnimationFrame', cancel);
    vi.stubGlobal('scrollY', 0);
    const scrollbar = vi.spyOn(window, 'removeEventListener');
    const view = render(<MemoryRouter><ThemeProvider><NavigationFixture /></ThemeProvider></MemoryRouter>);
    const slot = view.container.querySelector('.landing-back-to-top')!;
    vi.spyOn(slot, 'getBoundingClientRect').mockReturnValue(new DOMRect(340, 820, 48, 48));
    const sections = [...view.container.querySelectorAll('section')];
    sections.forEach((section, index) => {
      vi.spyOn(section, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, 70 + index * 500 - scrollY, 390, 500));
    });

    const move = (value: number) => {
      scrollY = value;
      vi.stubGlobal('scrollY', value);
      act(() => {
        window.dispatchEvent(new Event('scroll'));
        frame?.(0);
      });
    };

    return { ...view, cancel, move, scrollbar, sections };
  }

  test('marca la última ancla visible, revierte al subir y sincroniza el menú móvil', async () => {
    const { move } = prepareViewport();
    const main = within(screen.getByRole('navigation', { name: 'Navegación principal' }));
    expect(main.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'location');

    move(490);
    const tools = main.getByRole('link', { name: 'Herramientas' });
    expect(tools).toHaveAttribute('href', '/#funcionalidades');
    expect(tools).toHaveAttribute('aria-current', 'location');
    expect(main.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');

    move(980);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menú' }));
    const mobile = within(screen.getByRole('navigation', { name: 'Navegación móvil' }));
    expect(mobile.getByRole('link', { name: 'El recorrido' })).toHaveAttribute('aria-current', 'location');
    move(1490);
    expect(mobile.getByRole('link', { name: 'Beneficios' })).toHaveAttribute('aria-current', 'location');
    move(490);
    expect(mobile.getByRole('link', { name: 'Herramientas' })).toHaveAttribute('aria-current', 'location');
  });

  test('muestra el botón después de 150 px si su posición está despejada y limpia el listener', () => {
    const { cancel, move, scrollbar, sections, unmount } = prepareViewport();
    const obstacle = document.createElement('button');
    sections[1].append(obstacle);
    const obstacleRect = vi.spyOn(obstacle, 'getBoundingClientRect');
    obstacleRect.mockReturnValue(new DOMRect(10, 830, 36, 40));

    move(149);
    expect(screen.queryByRole('button', { name: 'Volver arriba' })).not.toBeInTheDocument();
    move(160);
    expect(screen.getByRole('button', { name: 'Volver arriba' })).toBeVisible();

    obstacleRect.mockReturnValue(new DOMRect(350, 830, 36, 40));
    move(161);
    expect(screen.queryByRole('button', { name: 'Volver arriba' })).not.toBeInTheDocument();

    obstacleRect.mockReturnValue(new DOMRect(10, 830, 36, 40));
    move(170);
    expect(screen.getByRole('button', { name: 'Volver arriba' })).toBeVisible();
    move(0);
    expect(screen.queryByRole('button', { name: 'Volver arriba' })).not.toBeInTheDocument();
    act(() => window.dispatchEvent(new Event('scroll')));
    unmount();
    expect(scrollbar).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(cancel).toHaveBeenCalledWith(1);
  });
});

describe('Entrada a una sección desde otra ruta', () => {
  test('salta al fragmento de una URL directa tras montar la landing', async () => {
    const scrollSection = vi.fn();
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
    render(
      <MemoryRouter initialEntries={['/#beneficios']}>
        <ThemeProvider><NavigationFixture scrollSection={scrollSection} /></ThemeProvider>
      </MemoryRouter>,
    );

    await waitFor(() => expect(scrollSection).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' }));
    expect(document.getElementById('beneficios')).toHaveFocus();
  });

  test.each([
    { reduced: false, behavior: 'smooth' },
    { reduced: true, behavior: 'instant' },
  ])('enfoca el ancla tras montar la landing con scroll $behavior', async ({ reduced, behavior }) => {
    const user = userEvent.setup();
    const scrollSection = vi.fn();
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: reduced })));
    render(
      <MemoryRouter initialEntries={['/registrarse']}>
        <ThemeProvider>
          <Routes>
            <Route path="/registrarse" element={<PublicNavbar />} />
            <Route path="/" element={<NavigationFixture scrollSection={scrollSection} />} />
          </Routes>
        </ThemeProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('link', { name: 'Herramientas' }));
    await waitFor(() => expect(scrollSection).toHaveBeenCalledWith({ block: 'start', behavior }));
    expect(document.getElementById('funcionalidades')).toHaveFocus();
    expect(screen.getByTestId('ruta')).toHaveTextContent('/#funcionalidades');
  });
});

describe('Volver arriba', () => {
  test('queda fuera del orden de tabulación mientras está oculto', async () => {
    const { container } = render(<MemoryRouter><BackToTopButton visible={false} /><button>Continuar</button></MemoryRouter>);
    expect(container.querySelector('.landing-back-to-top button')).toHaveAttribute('tabindex', '-1');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Continuar' })).toHaveFocus();
  });

  test.each([
    { reduced: false, behavior: 'smooth' },
    { reduced: true, behavior: 'instant' },
  ])('vuelve con scroll $behavior y enfoca el Hero', async ({ reduced, behavior }) => {
    const user = userEvent.setup();
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: reduced })));
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    vi.stubGlobal('scrollY', 200);
    render(<MemoryRouter initialEntries={['/#beneficios']}><ThemeProvider><NavigationFixture /></ThemeProvider></MemoryRouter>);
    await waitFor(() => expect(document.getElementById('beneficios')).toHaveFocus());

    const button = screen.getByRole('button', { name: 'Volver arriba' });
    if (reduced) {
      await user.click(button);
    } else {
      button.focus();
      expect(button).toHaveFocus();
      await user.keyboard('{Enter}');
    }

    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior }));
    expect(document.getElementById('inicio')).toHaveFocus();
    expect(screen.getByTestId('ruta').textContent).toBe('/');
  });
});
