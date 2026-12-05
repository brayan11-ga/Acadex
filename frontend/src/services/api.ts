// src/services/api.ts
// VITE_API_URL is the API origin (for example, http://localhost:8000).
const API_ORIGIN = import.meta.env.VITE_API_URL?.trim();

if (!API_ORIGIN) {
  throw new Error("Falta configurar VITE_API_URL en el entorno del frontend.");
}

export const API_BASE_URL = `${API_ORIGIN.replace(/\/+$/, "")}/api/v1`;

export class ErrorApi extends Error {
  readonly campos: Record<string, string>;

  constructor(mensaje: string, campos: Record<string, string> = {}) {
    super(mensaje);
    this.campos = campos;
  }
}

const mensajesValidacion: Record<string, string> = {
  missing: "Este campo es obligatorio.",
  string_too_short: "Este campo es obligatorio.",
  string_too_long: "Usa como máximo 100 caracteres.",
  int_type: "Introduce un número entero.",
  int_parsing: "Introduce un número entero.",
  int_from_float: "Introduce un número entero.",
  datetime_from_date_parsing: "Indica una fecha y hora válidas.",
};

async function errorDeRespuesta(respuesta: Response): Promise<ErrorApi> {
  const texto = await respuesta.text();
  try {
    const { detail } = JSON.parse(texto);
    if (typeof detail === "string") return new ErrorApi(detail);
    if (Array.isArray(detail)) {
      const campos: Record<string, string> = {};
      for (const item of detail) {
        if (item?.loc?.[0] === "body" && typeof item.loc[1] === "string" && typeof item.msg === "string") {
          campos[item.loc[1]] ??= mensajesValidacion[item.type] ?? item.msg.replace(/^Value error, /, "");
        }
      }
      const mensajes = detail
        .map((item) => typeof item?.msg === "string" ? item.msg : "")
        .filter(Boolean);
      return new ErrorApi(mensajes.join(" ") || "Revisa los datos enviados.", campos);
    }
  } catch {
    // Si el servidor no envía JSON, conserva el mensaje de respuesta.
  }
  return new ErrorApi(texto || "No se pudo completar la solicitud.");
}

export async function apiFetch<T>(
  ruta: string,
  opciones: RequestInit = {}
): Promise<T> {
  // 1. Recuperamos el token JWT guardado en el login
  const token = localStorage.getItem('access_token');

  // Detectamos si estamos enviando un archivo (FormData)
  const esFormData = opciones.body instanceof FormData;


  // 2. Construimos los headers incluyendo la autorización si el token existe
  const headers: HeadersInit = {
    // Solo ponemos application/json si NO es FormData
    ...(esFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
    ...opciones.headers,
  };

  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    ...opciones,
    headers, // <-- Pasamos los headers con el token integrado
  });

  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta);
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  return respuesta.json();
}

export async function apiFetchBlob(
  ruta: string,
  opciones: RequestInit = {}
): Promise<Blob> {
  const token = localStorage.getItem('access_token');
  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    ...opciones,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opciones.headers,
    },
  });

  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta);
  }

  return respuesta.blob();
}
