import { create, isAxiosError } from 'axios';
import { z } from 'zod';

export const loginSchema = z.object({
  correo_electronico: z.string().trim().pipe(z.email('Escribe un correo electrónico válido.')),
  contrasena: z.string().refine((value) => value.trim().length > 0, 'Escribe tu contraseña.'),
});

export type Credentials = z.infer<typeof loginSchema>;

export const registrationSchema = z.object({
  nombre_usuario: z.string().trim()
    .min(1, 'Escribe tu nombre de usuario.')
    .refine((value) => [...value].length <= 50, 'Usa hasta 50 caracteres.'),
  correo_electronico: loginSchema.shape.correo_electronico,
  contrasena: z.string()
    .refine((value) => value.trim().length > 0, 'Escribe tu contraseña.')
    .refine((value) => [...value].length >= 8, 'Usa al menos 8 caracteres.'),
  confirmacion: z.string().min(1, 'Repite la contraseña.'),
  acepta_tratamiento_datos: z.boolean().refine(Boolean, 'Autoriza el tratamiento de datos para continuar.'),
  confirma_aviso_almacenamiento: z.boolean().refine(Boolean, 'Confirma la lectura del aviso para continuar.'),
}).refine(({ contrasena, confirmacion }) => contrasena === confirmacion, {
  path: ['confirmacion'],
  message: 'Las contraseñas no coinciden.',
});

export type Registration = z.infer<typeof registrationSchema>;

const tokenSchema = z.object({
  access_token: z.string().regex(/^[\w-]+\.[\w-]+\.[\w-]+$/),
  token_type: z.literal('bearer'),
});

const userSchema = z.object({
  id_usuario: z.number().int().positive(),
  correo_electronico: z.email(),
  fecha_registro: z.iso.date(),
  es_admin: z.boolean(),
});

export type Account = z.infer<typeof userSchema>;

const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const api = create({ timeout: 12_000, withCredentials: false, maxRedirects: 0 });

export class AuthError extends Error {
  constructor(
    readonly code: 'credentials' | 'expired' | 'connection' | 'rateLimit' |
      'locked' | 'configuration' | 'duplicateEmail' | 'validation' | 'unexpected',
    message: string,
    readonly retryAt?: number,
  ) {
    super(message);
  }
}

export function apiOrigin() {
  try {
    const url = new URL(baseUrl ?? '');
    if (
      (url.protocol !== 'http:' && url.protocol !== 'https:') ||
      !url.hostname || url.username || url.password || url.search || url.hash || url.pathname !== '/'
    ) {
      throw new Error();
    }
    return url.origin;
  } catch {
    throw new AuthError(
      'configuration',
      'Configura EXPO_PUBLIC_API_URL con el origen de la API de Acadex.',
    );
  }
}

function classifyError(error: unknown, operation: 'login' | 'account' | 'register'): AuthError {
  if (error instanceof AuthError) return error;
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (operation !== 'register' && (status === 401 || status === 403)) {
      return operation === 'login'
        ? new AuthError('credentials', 'Correo o contraseña incorrectos.')
        : new AuthError('expired', 'Tu sesión venció o dejó de ser válida. Inicia sesión de nuevo.');
    }
    if (operation === 'register') {
      if (status === 400 && error.response?.data?.detail === 'El correo ya está registrado') {
        return new AuthError('duplicateEmail', 'El correo ya está registrado. Inicia sesión o usa otro correo.');
      }
      if (status === 422) {
        return new AuthError('validation', 'Revisa tus datos y los consentimientos antes de volver a enviar.');
      }
    }
    if (status === 429 || status === 423) {
      const raw = String(error.response?.headers['retry-after'] ?? '');
      const delay = /^\d+$/.test(raw) ? Number(raw) * 1000 : Date.parse(raw) - Date.now();
      const retryAt = Number.isFinite(delay) && delay > 0 ? Date.now() + delay : undefined;
      return status === 423
        ? new AuthError('locked', 'Tu cuenta está bloqueada temporalmente.', retryAt)
        : new AuthError('rateLimit', 'Demasiadas solicitudes. Inténtalo más tarde.', retryAt);
    }
    if (!error.response) {
      return new AuthError('connection', 'No se pudo conectar con Acadex. Revisa tu conexión e inténtalo de nuevo.');
    }
  }
  return new AuthError('unexpected', 'Acadex no pudo completar la solicitud. Inténtalo de nuevo.');
}

export async function postLogin(credentials: Credentials) {
  try {
    const { data } = await api.post<unknown>('/api/v1/usuarios/login', credentials, {
      baseURL: apiOrigin(),
    });
    return tokenSchema.parse(data).access_token;
  } catch (error) {
    throw classifyError(error, 'login');
  }
}

export async function getAuthenticated<T>(
  path: '/api/v1/usuarios/me' | '/api/v1/panel' | '/api/v1/perfiles/me',
  token: string,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
) {
  try {
    const { data } = await api.get<unknown>(path, {
      baseURL: apiOrigin(),
      headers: { Authorization: 'Bearer ' + token },
      signal,
    });
    return schema.parse(data);
  } catch (error) {
    throw classifyError(error, 'account');
  }
}

export function getAccount(token: string) {
  return getAuthenticated('/api/v1/usuarios/me', token, userSchema);
}


export async function postRegistration({
  nombre_usuario,
  correo_electronico,
  contrasena,
  acepta_tratamiento_datos,
  confirma_aviso_almacenamiento,
}: Omit<Registration, 'confirmacion'>) {
  try {
    const { data } = await api.post<unknown>('/api/v1/usuarios/', {
      nombre_usuario,
      correo_electronico,
      contrasena,
      acepta_tratamiento_datos,
      confirma_aviso_almacenamiento,
    }, { baseURL: apiOrigin() });
    return userSchema.parse(data);
  } catch (error) {
    throw classifyError(error, 'register');
  }
}
