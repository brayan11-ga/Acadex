import { useEffect, useRef, useState } from 'react';
import { turnstileHabilitado } from '../../config/featureFlags';

type Accion = 'login' | 'register' | 'forgot_password';
type Tamano = 'compact' | 'flexible';

interface TurnstileApi {
  render: (contenedor: HTMLElement, opciones: {
    sitekey: string;
    action: Accion;
    size: Tamano;
    language: 'es';
    retry: 'never';
    'refresh-expired': 'never';
    'refresh-timeout': 'never';
    'response-field': false;
    callback: (token: string) => void;
    'error-callback': () => boolean;
    'expired-callback': () => void;
    'timeout-callback': () => void;
  }) => string;
  remove: (id: string) => void;
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const ERROR_WIDGET = 'No se pudo cargar la verificación de seguridad.';
let carga: Promise<TurnstileApi> | undefined;

function cargarTurnstile() {
  const api = () => (window as Window & { turnstile?: TurnstileApi }).turnstile;
  const cargado = api();
  if (cargado) return Promise.resolve(cargado);

  carga ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    const fallar = () => {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error(ERROR_WIDGET));
    };
    const timeout = window.setTimeout(fallar, 15_000);
    script.async = true;
    script.src = SCRIPT_URL;
    script.onerror = fallar;
    script.onload = () => {
      const turnstile = api();
      if (!turnstile) {
        fallar();
        return;
      }
      window.clearTimeout(timeout);
      resolve(turnstile);
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    carga = undefined;
    throw error;
  });
  return carga;
}

export function Turnstile({ accion, onToken }: { accion: Accion; onToken: (token: string | null) => void }) {
  const habilitado = turnstileHabilitado();
  const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();
  const contenedor = useRef<HTMLDivElement>(null);
  const [tamano, setTamano] = useState<Tamano>('compact');
  const [intento, setIntento] = useState(0);
  const [estado, setEstado] = useState<{ mensaje: string; error: boolean } | null>(null);

  useEffect(() => {
    const elemento = contenedor.current;
    if (!elemento || !sitekey) return;
    const ajustar = () => setTamano(elemento.clientWidth >= 300 ? 'flexible' : 'compact');
    ajustar();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(ajustar);
    observer.observe(elemento);
    return () => observer.disconnect();
  }, [sitekey]);

  useEffect(() => {
    const elemento = contenedor.current;
    if (!elemento || !sitekey) return;
    let activo = true;
    let eliminar: (() => void) | undefined;
    const informarError = (mensaje: string) => {
      if (!activo) return;
      onToken(null);
      setEstado({ mensaje, error: true });
    };

    onToken(null);
    setEstado({ mensaje: 'Cargando verificación de seguridad…', error: false });
    void cargarTurnstile().then((api) => {
      if (!activo) return;
      const id = api.render(elemento, {
        sitekey,
        action: accion,
        size: tamano,
        language: 'es',
        retry: 'never',
        'refresh-expired': 'never',
        'refresh-timeout': 'never',
        'response-field': false,
        callback: (token) => {
          if (!activo) return;
          setEstado(null);
          onToken(token);
        },
        'error-callback': () => {
          informarError('La verificación de seguridad falló.');
          return true;
        },
        'expired-callback': () => informarError('La verificación de seguridad venció.'),
        'timeout-callback': () => informarError('Se agotó el tiempo para completar la verificación.'),
      });
      eliminar = () => api.remove(id);
      setEstado((actual) => actual?.error ? actual : null);
    }).catch(() => informarError(ERROR_WIDGET));

    return () => {
      activo = false;
      eliminar?.();
    };
  }, [accion, intento, onToken, sitekey, tamano]);

  if (!habilitado) return null;
  if (!sitekey) return <p className="form-error" role="alert">La verificación de seguridad no está configurada.</p>;

  return (
    <div className="mt-3">
      <div ref={contenedor} className="d-flex justify-content-center" />
      {estado && (
        <p className={estado.error ? 'form-error' : undefined} role={estado.error ? 'alert' : 'status'}>
          {estado.mensaje}
        </p>
      )}
      {estado?.error && (
        <button className="btn btn-outline-light btn-sm mt-2" type="button" onClick={() => setIntento(intento + 1)}>
          Reintentar verificación
        </button>
      )}
    </div>
  );
}
