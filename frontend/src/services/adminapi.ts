// adminApi
import { API_BASE_URL } from './api';

export function headersConToken(extra: Record<string, string> = {}): Record<string, string> {
    const token = localStorage.getItem('access_token');
    return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
    };
}

export class ApiRequestError extends Error {
    public readonly status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
        this.name = 'ApiRequestError';
    }
}

export async function fetchJSON<T>(path: string, options: RequestInit = {}): Promise<T | null> {
    try {
    const respuesta = await fetch(`${API_BASE_URL}${path}`, options);
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
    if (respuesta.status === 204) return null;
    return (await respuesta.json()) as T;
    } catch (error) {
    console.error(`Error al conectar con la API (${options.method ?? 'GET'} ${path}):`, error);
    return null;
    }
}


// ---------- Helpers genéricos por entidad ----------
export const adminApi = {
    listar: <T>(entidad: string) =>
    // Las colecciones con barra final deben coincidir con sus rutas FastAPI
    // para evitar redirecciones HTTP detrás del proxy HTTPS de producción.
    fetchJSON<T[]>(`/${entidad}${['usuarios', 'grupos', 'categorias', 'tareas'].includes(entidad) ? '/' : ''}`, {
        headers: headersConToken(),
    }),

    eliminar: (entidad: string, id: number | string) =>
    fetchJSON<void>(`/${entidad}/${id}`, { method: 'DELETE', headers: headersConToken() }),

    // restablecer contraseña hasheada
    restablecerPassword: <T>(id: number | string) =>
    fetchJSON<T>(`/usuarios/${id}/restablecer-password`, {
        method: 'POST',
        headers: headersConToken(),
    }),
    
    obtenerMe: async <T>() => {
        const respuesta = await fetch(`${API_BASE_URL}/usuarios/me`, {
            headers: headersConToken(),
        });
        if (!respuesta.ok) {
            throw new ApiRequestError(respuesta.status, 'No se pudo verificar la sesión.');
        }
        return (await respuesta.json()) as T;
    },
    resumen: <T>() => fetchJSON<T>('/admin/resumen', { headers: headersConToken() }),
};

