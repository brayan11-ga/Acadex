import { describe, test, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../src/contexts/ThemeContext';

import { PublicNavbar } from '../src/components/public-navigation/PublicNavbar';
import Features from '../src/components/landing/Features';

describe('CP-003 - Navegación hacia Funcionalidades', () => {
  test('El enlace Funcionalidades debe apuntar a la sección correspondiente', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <PublicNavbar />
          <Features />
        </ThemeProvider>
      </MemoryRouter>
    );

    const navegacion = screen.getByRole('navigation');

    const enlaceFuncionalidades = within(navegacion).getByRole('link', {
      name: 'Herramientas',
    });

    expect(enlaceFuncionalidades).toBeInTheDocument();

    expect(enlaceFuncionalidades).toHaveAttribute(
      'href',
      '/#funcionalidades'
    );

    const seccionFuncionalidades = document.getElementById(
      'funcionalidades'
    );

    expect(seccionFuncionalidades).toBeInTheDocument();
  });
});
