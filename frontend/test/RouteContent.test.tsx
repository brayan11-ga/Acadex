
import { lazy } from 'react';
import type { ReactNode } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import { RouteContent } from '../src/router/RouteContent';

describe('Carga diferida de rutas', () => {
  test('anuncia la espera y muestra la ruta al resolver la importación', async () => {
    let resolvePage!: (module: { default: () => ReactNode }) => void;

    const pagePromise = new Promise<{ default: () => ReactNode }>((resolve) => {
      resolvePage = resolve;
    });

    const Page = lazy(() => pagePromise);

    render(
      <MemoryRouter>
        <RouteContent><Page /></RouteContent>
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Cargando página…');

    await act(async () => {
      resolvePage({ default: () => <h1>Vista cargada</h1> });
      await pagePromise;
    });

    expect(screen.getByRole('heading', { name: 'Vista cargada' })).toBeVisible();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('ofrece recargar si falla un chunk y permite continuar al cambiar de ruta', async () => {
    const user = userEvent.setup();
    const BrokenPage = lazy(() => Promise.reject(new Error('Chunk no disponible')));

    render(
      <MemoryRouter initialEntries={['/rota']}>
        <Link to="/disponible">Otra ruta</Link>
        <RouteContent>
          <Routes>
            <Route path="/rota" element={<BrokenPage />} />
            <Route path="/disponible" element={<h1>Vista disponible</h1>} />
          </Routes>
        </RouteContent>
      </MemoryRouter>,
      { onCaughtError: vi.fn() },
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Comprueba tu conexión');
    expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeVisible();

    await user.click(screen.getByRole('link', { name: 'Otra ruta' }));
    expect(screen.getByRole('heading', { name: 'Vista disponible' })).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
