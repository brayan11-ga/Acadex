import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Turnstile } from '../src/components/auth/Turnstile';
import FormularioLogin from '../src/components/login/FormularioLogin';
import FormularioOlvidoContrasena from '../src/components/login/FormularioOlvidoContrasena';
import FormularioRegistro from '../src/components/register/Formularioregister';
import { store } from '../src/store/store';

interface OpcionesWidget {
  action: string;
  size: string;
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => boolean;
  'timeout-callback': () => void;
}

const renderWidget = vi.fn((_contenedor: HTMLElement, _opciones: OpcionesWidget) => 'widget-prueba');
const removeWidget = vi.fn();
const fetchApi = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv('VITE_TURNSTILE_ENABLED', 'true');
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'clave-publica-sintetica');
  vi.stubGlobal('turnstile', { render: renderWidget, remove: removeWidget });
  vi.stubGlobal('fetch', fetchApi);
  fetchApi.mockImplementation(async () => Response.json({ detail: 'Solicitud rechazada' }, { status: 400 }));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function opcionesActuales(): OpcionesWidget {
  return renderWidget.mock.lastCall![1];
}

test.each([
  [FormularioLogin, 'login', 'Iniciar sesión', '/usuarios/login'],
  [FormularioRegistro, 'register', 'Registrarse', '/usuarios/'],
  [FormularioOlvidoContrasena, 'forgot_password', 'Enviar enlace', '/usuarios/forgot-password'],
] as const)('%s envía el token correcto y lo renueva después del intento', async (Formulario, accion, boton, ruta) => {
  render(
    <StrictMode>
      <Provider store={store}>
        <MemoryRouter><Formulario /></MemoryRouter>
      </Provider>
    </StrictMode>,
  );

  await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(1));
  const opciones = opcionesActuales();
  expect(opciones).toMatchObject({ action: accion, size: 'compact' });
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'prueba@example.com' } });
  if (accion !== 'forgot_password') {
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'ClaveSegura123' } });
  }
  if (accion === 'register') {
    fireEvent.change(screen.getByLabelText('Nombre de usuario'), { target: { value: 'Persona de prueba' } });
    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), { target: { value: 'ClaveSegura123' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /Política de tratamiento de datos/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /aviso de cookies y almacenamiento local/i }));
  }

  const enviar = screen.getByRole('button', { name: boton });
  expect(enviar).toBeDisabled();
  fireEvent.submit(enviar.closest('form')!);
  expect(fetchApi).not.toHaveBeenCalled();

  act(() => opciones.callback('token-inicial'));
  expect(enviar).toBeEnabled();
  fireEvent.click(enviar);
  expect(await screen.findByRole('alert')).toHaveTextContent('Solicitud rechazada');
  expect(fetchApi).toHaveBeenCalledTimes(1);
  const [url, solicitud] = fetchApi.mock.calls[0];
  expect(url).toBe(`http://localhost:8000/api/v1${ruta}`);
  expect(JSON.parse(solicitud!.body as string)).toMatchObject({ turnstile_token: 'token-inicial' });
  expect(enviar).toBeDisabled();
  expect(removeWidget).toHaveBeenCalledWith('widget-prueba');
  await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(2));
  act(() => opciones.callback('token-anterior'));
  expect(enviar).toBeDisabled();
  act(() => opcionesActuales().callback('token-nuevo'));
  expect(enviar).toBeEnabled();
});

test.each([
  ['expired-callback', 'La verificación de seguridad venció.'],
  ['error-callback', 'La verificación de seguridad falló.'],
  ['timeout-callback', 'Se agotó el tiempo para completar la verificación.'],
] as const)('%s elimina el token y permite reintentar', async (evento, mensaje) => {
  const onToken = vi.fn();
  render(<Turnstile accion="login" onToken={onToken} />);
  await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(1));
  act(() => opcionesActuales().callback('token-inicial'));
  expect(onToken).toHaveBeenLastCalledWith('token-inicial');
  act(() => { opcionesActuales()[evento](); });
  expect(onToken).toHaveBeenLastCalledWith(null);
  expect(screen.getByRole('alert')).toHaveTextContent(mensaje);
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar verificación' }));
  await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(2));
  expect(screen.queryByRole('alert')).toBeNull();
});

test('una carga fallida del script se puede reintentar', async () => {
  vi.stubGlobal('turnstile', undefined);
  const selector = 'script[src^="https://challenges.cloudflare.com/turnstile/"]';
  render(<Turnstile accion="login" onToken={vi.fn()} />);
  const primero = document.head.querySelector(selector)!;
  fireEvent.error(primero);
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar la verificación');
  expect(primero.isConnected).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar verificación' }));
  const segundo = document.head.querySelector(selector)!;
  expect(segundo).not.toBe(primero);
  fireEvent.error(segundo);
  await screen.findByRole('alert');
});

test('una clave pública ausente bloquea el envío si Turnstile está habilitado', () => {
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', '');
  render(<MemoryRouter><FormularioOlvidoContrasena /></MemoryRouter>);
  expect(screen.getByRole('alert')).toHaveTextContent('La verificación de seguridad no está configurada');
  expect(screen.getByRole('button', { name: 'Enviar enlace' })).toBeDisabled();
  expect(renderWidget).not.toHaveBeenCalled();
});

test('el widget se adapta al ancho disponible y pide un token nuevo al cambiar de tamaño', async () => {
  let ajustar: ResizeObserverCallback | undefined;
  class Observer {
    constructor(callback: ResizeObserverCallback) { ajustar = callback; }
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal('ResizeObserver', Observer);
  const ancho = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(325);
  const onToken = vi.fn();
  try {
    render(<Turnstile accion="login" onToken={onToken} />);
    await waitFor(() => expect(opcionesActuales().size).toBe('flexible'));
    act(() => opcionesActuales().callback('token-inicial'));
    ancho.mockReturnValue(280);
    act(() => ajustar?.([], {} as ResizeObserver));
    await waitFor(() => expect(opcionesActuales().size).toBe('compact'));
    expect(onToken).toHaveBeenLastCalledWith(null);
  } finally {
    ancho.mockRestore();
  }
});
