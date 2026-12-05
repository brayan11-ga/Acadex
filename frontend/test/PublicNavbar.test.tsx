import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, test } from 'vitest';
import { PublicNavbar } from '../src/components/public-navigation/PublicNavbar';
import { ThemeProvider } from '../src/contexts/ThemeContext';

afterEach(() => {
  localStorage.removeItem('acadex_dark_mode');
  document.documentElement.classList.remove('light-mode');
});

function CurrentRoute() {
  const { pathname, hash } = useLocation();
  return <output data-testid="ruta">{pathname}{hash}</output>;
}

function mount(path = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<PublicNavbar activeSection="inicio" />} />
          <Route path="*" element={<PublicNavbar />} />
        </Routes>
        <CurrentRoute />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

const navbar = () => within(screen.getByRole('navigation', { name: 'Navegación principal' }));
const links = [
  ['Inicio', '/'],
  ['Herramientas', '/#funcionalidades'],
  ['El recorrido', '/#como-funciona'],
  ['Beneficios', '/#beneficios'],
  ['Iniciar sesión', '/iniciarSesion'],
  ['Registrarse', '/registrarse'],
];

describe('Navbar público', () => {
  test('en la landing presenta los enlaces y el indicador de sección activa', () => {
    mount();

    const nav = navbar();
    expect(nav.getAllByRole('link')).toHaveLength(7);
    for (const [name, href] of links) {
      expect(nav.getByRole('link', { name })).toHaveAttribute('href', href);
    }
    expect(nav.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'location');
    expect(nav.getByRole('checkbox', { name: 'Tema claro' })).toBeVisible();
    expect(nav.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute('aria-expanded', 'false');
  });

  test.each(['/iniciarSesion', '/registrarse', '/olvide-contrasena', '/restablecer-contrasena'])(
    'en %s muestra el mismo menú y navega por teclado sin marcar una sección',
    async (path) => {
      const user = userEvent.setup();
      mount(path);

      const nav = navbar();
      expect(nav.getAllByRole('link')).toHaveLength(7);
      expect(nav.getByRole('checkbox', { name: 'Tema claro' })).toBeVisible();
      expect(nav.getByRole('button', { name: 'Abrir menú' })).toBeVisible();
      for (const [name, href] of links) {
        const link = nav.getByRole('link', { name });
        expect(link).toHaveAttribute('href', href);
        expect(link).not.toHaveAttribute('aria-current');
      }

      const logo = nav.getByRole('link', { name: 'Ir al inicio de Acadex' });
      expect(logo).toHaveAttribute('href', '/');
      await user.tab();
      expect(logo).toHaveFocus();
      await user.tab();
      expect(nav.getByRole('link', { name: 'Inicio' })).toHaveFocus();
      await user.tab();
      expect(nav.getByRole('link', { name: 'Herramientas' })).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(screen.getByTestId('ruta')).toHaveTextContent('/#funcionalidades');
    },
  );

  test('el menú móvil de autenticación comparte destinos y se cierra al navegar', async () => {
    const user = userEvent.setup();
    mount('/iniciarSesion');

    await user.click(navbar().getByRole('button', { name: 'Abrir menú' }));
    const menu = screen.getByRole('navigation', { name: 'Navegación móvil' });
    expect(within(menu).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(links.map(([, href]) => href));

    await user.click(within(menu).getByRole('link', { name: 'Beneficios' }));
    expect(screen.getByTestId('ruta')).toHaveTextContent('/#beneficios');
    expect(screen.queryByRole('navigation', { name: 'Navegación móvil' })).not.toBeInTheDocument();
  });

  test('persiste el tema entre rutas y reconstruye el selector con la opción guardada', async () => {
    const user = userEvent.setup();
    const { unmount } = mount();

    const toggle = navbar().getByRole('checkbox', { name: 'Tema claro' });
    toggle.focus();
    await user.keyboard(' ');
    expect(toggle).toBeChecked();
    expect(document.documentElement).toHaveClass('light-mode');
    expect(localStorage.getItem('acadex_dark_mode')).toBe('false');

    await user.click(navbar().getByRole('link', { name: 'Iniciar sesión' }));
    expect(screen.getByTestId('ruta')).toHaveTextContent('/iniciarSesion');
    expect(navbar().getByRole('checkbox', { name: 'Tema claro' })).toBeChecked();
    await user.click(navbar().getByRole('link', { name: 'Registrarse' }));
    expect(screen.getByTestId('ruta')).toHaveTextContent('/registrarse');
    expect(navbar().getByRole('checkbox', { name: 'Tema claro' })).toBeChecked();
    await user.click(navbar().getByRole('link', { name: 'Ir al inicio de Acadex' }));
    expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/$/);
    expect(navbar().getByRole('checkbox', { name: 'Tema claro' })).toBeChecked();

    unmount();
    mount('/registrarse');
    expect(navbar().getByRole('checkbox', { name: 'Tema claro' })).toBeChecked();
    expect(document.documentElement).toHaveClass('light-mode');
  });
});
