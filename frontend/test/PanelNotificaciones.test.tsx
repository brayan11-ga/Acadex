import { configureStore } from '@reduxjs/toolkit';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, test, vi } from 'vitest';

import { PanelNotificaciones } from '../src/components/common/PanelNotificaciones';
import { API_BASE_URL } from '../src/services/api';
import notificaciones from '../src/store/notificacionesSlice';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('la bandeja consulta la ruta de notificaciones y muestra el aviso recibido', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json([{
    id_notificacion: 1,
    titulo: 'Nuevo avance subido',
    detalles: "Se subió un archivo en la tarea 'Entrega'",
    fecha_envio: '2026-12-05T12:00:00',
    estado: false,
    tipo: 'archivo_tarea',
  }]));
  vi.stubGlobal('fetch', fetchMock);
  const store = configureStore({ reducer: { notificaciones } });
  render(<Provider store={store}><PanelNotificaciones /></Provider>);

  fireEvent.click(screen.getByRole('button', { name: 'Notificaciones' }));
  expect(await screen.findByText('Nuevo avance subido')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
    `${API_BASE_URL}/notificaciones/`,
    expect.objectContaining({ headers: expect.any(Object) }),
  );
});
