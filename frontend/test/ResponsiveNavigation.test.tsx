import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';
import Sidebar from '../src/components/layout/Sidebar';
import { ModalOverlay } from '../src/components/ui/ModalOverlay';

vi.mock('../src/hooks/hooks', () => ({ useAppSelector: () => false }));
afterEach(cleanup);

test('el menú móvil se cierra con Escape y devuelve el foco al botón', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Sidebar onCrearRapido={vi.fn()} />
    </MemoryRouter>,
  );
  const menu = screen.getByRole('button', { name: 'Menú', exact: true });
  expect(menu).toHaveAttribute('aria-expanded', 'false');
  await user.click(menu);
  expect(menu).toHaveAttribute('aria-expanded', 'true');
  screen.getByRole('link', { name: 'tareas' }).focus();
  await user.keyboard('{Escape}');
  expect(menu).toHaveAttribute('aria-expanded', 'false');
  expect(menu).toHaveFocus();
});

test('seleccionar un destino cierra el menú móvil y navega', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/panel']}>
      <Sidebar onCrearRapido={vi.fn()} />
      <Routes>
        <Route path="/panel" element={<h1>Panel</h1>} />
        <Route path="/tareas" element={<h1>Tareas</h1>} />
      </Routes>
    </MemoryRouter>,
  );
  const menu = screen.getByRole('button', { name: 'Menú', exact: true });
  await user.click(menu);
  await user.click(screen.getByRole('link', { name: 'tareas' }));
  expect(screen.getByRole('heading', { name: 'Tareas' })).toBeVisible();
  expect(menu).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('link', { name: 'tareas', current: 'page' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'admin' })).toBeNull();
});

test('el diálogo distingue Escape y fondo y permite conservar el borrador', () => {
  const dismiss = vi.fn();
  render(
    <ModalOverlay
      className="test-overlay"
      label="Editar tarea"
      onDismiss={dismiss}
      dismissOnBackdrop={false}
    >
      <button type="button">Guardar</button>
    </ModalOverlay>,
  );
  const dialog = screen.getByRole('dialog', { name: 'Editar tarea' });
  expect(dialog).toHaveAttribute('open');
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
  fireEvent.click(dialog);
  expect(dismiss).not.toHaveBeenCalled();
  const cancel = new Event('cancel', { cancelable: true });
  fireEvent(dialog, cancel);
  expect(cancel.defaultPrevented).toBe(true);
  expect(dismiss).toHaveBeenCalledExactlyOnceWith('escape');
});
