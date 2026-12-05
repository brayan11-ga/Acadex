import { configureStore } from '@reduxjs/toolkit';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, test, vi } from 'vitest';

import { PanelNotificaciones } from '../src/components/common/PanelNotificaciones';
import { API_BASE_URL } from '../src/services/api';
import notificaciones, { obtenerNotificaciones } from '../src/store/notificacionesSlice';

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

test('actualiza al abrir y muestra un aviso generado después del montaje', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json([{
      id_notificacion: 2,
      titulo: 'Dificultad por categoría',
      detalles: 'Álgebra: +1 punto frente a la dificultad estimada.',
      fecha_envio: '2026-12-05T12:00:00',
      estado: false,
      tipo: 'dificultad_categoria:2:+1.0',
    }]));
  vi.stubGlobal('fetch', fetchMock);
  const store = configureStore({ reducer: { notificaciones } });
  render(<Provider store={store}><PanelNotificaciones /></Provider>);
  await waitFor(() => expect(store.getState().notificaciones.cargando).toBe(false));

  fireEvent.click(screen.getByRole('button', { name: 'Notificaciones' }));
  expect(await screen.findByText('Dificultad por categoría')).toBeInTheDocument();
  expect(screen.getByText(/Álgebra: \+1/)).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('una respuesta anterior no repone avisos al cargar la bandeja de una sesión nueva', async () => {
  let responderAnterior!: (valor: Response) => void;
  const anterior = new Promise<Response>((resolver) => { responderAnterior = resolver; });
  const aviso = {
    id_notificacion: 1, titulo: 'Aviso anterior', detalles: 'Dificultad de otra cuenta',
    fecha_envio: '2026-12-05T12:00:00', estado: false, tipo: 'dificultad_categoria:2:+1.0',
  };
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(Response.json([aviso]))
    .mockReturnValueOnce(anterior)
    .mockResolvedValueOnce(Response.json([])));
  const store = configureStore({ reducer: { notificaciones } });

  await store.dispatch(obtenerNotificaciones());
  expect(store.getState().notificaciones.lista).toEqual([aviso]);
  const solicitudAnterior = store.dispatch(obtenerNotificaciones());
  const solicitudNueva = store.dispatch(obtenerNotificaciones());
  expect(store.getState().notificaciones.lista).toEqual([]);
  await solicitudNueva;
  responderAnterior(Response.json([aviso]));
  await solicitudAnterior;
  expect(store.getState().notificaciones.lista).toEqual([]);
});
