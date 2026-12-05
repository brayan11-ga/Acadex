import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';

import FormularioRestablecerContrasena from '../src/components/login/FormularioRestablecerContrasena';
import { API_BASE_URL } from '../src/services/api';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function abrirEnlace(ruta: string) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/restablecer-contrasena" element={<FormularioRestablecerContrasena />} />
        <Route path="/olvide-contrasena" element={<h1>Recuperar contraseña</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

function enviarContrasena() {
  fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: 'NuevaClave123' } });
  fireEvent.change(screen.getByLabelText('Confirmar contraseña'), { target: { value: 'NuevaClave123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
}

test('cambia la visibilidad de cada contraseña de forma independiente', () => {
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  abrirEnlace('/restablecer-contrasena?token=token-sintetico');

  const nueva = screen.getByLabelText('Nueva contraseña');
  const confirmacion = screen.getByLabelText('Confirmar contraseña');
  const botonNueva = within(nueva.parentElement!).getByRole('button', { name: 'Mostrar contraseña' });
  const botonConfirmacion = within(confirmacion.parentElement!).getByRole('button', { name: 'Mostrar contraseña' });
  fireEvent.change(nueva, { target: { value: 'NuevaClave123' } });
  fireEvent.change(confirmacion, { target: { value: 'NuevaClave123' } });

  fireEvent.click(botonNueva);
  expect(nueva).toHaveAttribute('type', 'text');
  expect(confirmacion).toHaveAttribute('type', 'password');
  expect(botonNueva).toHaveAttribute('aria-pressed', 'true');

  fireEvent.click(botonConfirmacion);
  fireEvent.click(botonNueva);
  expect(nueva).toHaveAttribute('type', 'password');
  expect(confirmacion).toHaveAttribute('type', 'text');
  expect(botonConfirmacion).toHaveAccessibleName('Ocultar contraseña');
  expect(nueva).toHaveValue('NuevaClave123');
  expect(confirmacion).toHaveValue('NuevaClave123');
  expect(fetchMock).not.toHaveBeenCalled();
});

test('el token rechazado ofrece navegar a la solicitud de un enlace nuevo', async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    Response.json({ detail: 'Token inválido o expirado' }, { status: 400 }),
  );
  vi.stubGlobal('fetch', fetchMock);
  abrirEnlace('/restablecer-contrasena?token=token-vencido');
  enviarContrasena();

  expect(await screen.findByRole('alert')).toHaveTextContent('Token inválido o expirado');
  expect(fetchMock).toHaveBeenCalledWith(
    `${API_BASE_URL}/usuarios/reset-password`,
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ token: 'token-vencido', nueva_contrasena: 'NuevaClave123' }),
    }),
  );
  fireEvent.click(screen.getByRole('link', { name: 'Solicitar un enlace nuevo' }));
  expect(screen.getByRole('heading', { name: 'Recuperar contraseña' })).toBeInTheDocument();
});

test('un fallo temporal mantiene el formulario y permite volver a intentar', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
    Response.json({ detail: 'Servicio no disponible' }, { status: 503 }),
  ));
  abrirEnlace('/restablecer-contrasena?token=token-sintetico');
  enviarContrasena();

  expect(await screen.findByRole('alert')).toHaveTextContent('Servicio no disponible');
  expect(screen.queryByRole('link', { name: 'Solicitar un enlace nuevo' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Cambiar contraseña' })).toBeEnabled();
});

test('el enlace sin token conserva acceso a la solicitud', () => {
  abrirEnlace('/restablecer-contrasena');
  expect(screen.getByRole('link', { name: 'Solicitar un enlace nuevo' }))
    .toHaveAttribute('href', '/olvide-contrasena');
});
