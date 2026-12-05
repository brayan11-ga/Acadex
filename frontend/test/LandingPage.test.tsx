import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, test } from 'vitest';
import LandingPage from '../src/pages/LandingPage';
import { ThemeProvider } from '../src/contexts/ThemeContext';

function CurrentRoute() {
  const { pathname, hash } = useLocation();
  return <output data-testid="ruta">{pathname}{hash}</output>;
}

describe('CP-1 - Página de inicio de Acadex', () => {
  const renderLandingPage = () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <LandingPage />
          <CurrentRoute />
        </ThemeProvider>
      </MemoryRouter>
    );
  };

  test('debe cargar correctamente la página principal', () => {
    renderLandingPage();

    expect(
      screen.getByRole('heading', { level: 1, name: /Tu mundo, en orden\./i })
    ).toBeInTheDocument();
  });

  test('debe mostrar las secciones principales de la página', () => {
    renderLandingPage();

    expect(
      document.getElementById('funcionalidades')
    ).toBeInTheDocument();

    expect(
      document.getElementById('como-funciona')
    ).toBeInTheDocument();

    expect(
      document.getElementById('beneficios')
    ).toBeInTheDocument();
  });

  test('Explora Acadex lleva al problema entre el Hero y Funcionalidades', async () => {
    const user = userEvent.setup();
    renderLandingPage();

    const problem = screen.getByRole('region', { name: 'Demasiadas tareas. Demasiados lugares.' });
    expect(problem.previousElementSibling?.id).toBe('inicio');
    expect(problem.nextElementSibling?.id).toBe('funcionalidades');
    await user.click(screen.getByRole('link', { name: 'Explora Acadex' }));
    expect(window.location.hash).toBe('#problema');
    await user.click(within(problem).getByRole('link', { name: '¿Y si todo pudiera estar conectado?' }));
    expect(window.location.hash).toBe('#funcionalidades');
  });

  test('debe permitir cambiar entre modo claro y oscuro', async () => {
    const user = userEvent.setup();

    renderLandingPage();

    const themeToggle = screen.getByRole('checkbox', { name: 'Tema claro' }) as HTMLInputElement;

    const initialState = themeToggle.checked;

    await user.click(themeToggle);

    expect(themeToggle.checked).toBe(!initialState);
    expect(document.documentElement.classList.contains('light-mode')).toBe(!initialState);
    expect(localStorage.getItem('acadex_dark_mode')).toBe(JSON.stringify(initialState));
  });

  test('el menú cerrado oculta sus enlaces y Escape devuelve el foco al botón', async () => {
    const user = userEvent.setup();
    renderLandingPage();

    const menuButton = screen.getByRole('button', { name: 'Abrir menú' });
    const menuId = menuButton.getAttribute('aria-controls');
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: 'Navegación móvil' })).not.toBeInTheDocument();

    await user.click(menuButton);
    const menu = screen.getByRole('navigation', { name: 'Navegación móvil' });
    expect(menu).toHaveAttribute('id', menuId);
    expect(menuButton).toHaveAccessibleName('Cerrar menú');
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    await user.tab();
    expect(within(menu).getByRole('link', { name: 'Inicio' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(menuButton).toHaveFocus();
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(menu).not.toBeVisible();
  });

  test('mantiene las secciones y el registro disponibles', () => {
  renderLandingPage();

  expect(
    screen.getByRole('heading', {
      name: 'De la idea al objetivo',
    })
  ).toBeVisible();

  const cta = screen.getByRole('region', {
    name: 'Tu próximo proyecto comienza aquí',
  });

  expect(
    within(cta).getByRole('link', {
      name: 'Crear mi espacio',
    })
  ).toBeVisible();
});

  test('navega a las secciones con React Router y enfoca el destino', async () => {
    const user = userEvent.setup();
    renderLandingPage();
    const nav = within(screen.getByRole('navigation', { name: 'Navegación principal' }));

    for (const [name, id] of [
      ['Herramientas', 'funcionalidades'],
      ['El recorrido', 'como-funciona'],
      ['Beneficios', 'beneficios'],
    ]) {
      await user.click(nav.getByRole('link', { name }));
      expect(screen.getByTestId('ruta')).toHaveTextContent(`/#${id}`);
      await waitFor(() => expect(document.getElementById(id)).toHaveFocus());
    }
  });
});
