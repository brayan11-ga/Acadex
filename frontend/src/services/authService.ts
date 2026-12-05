import { API_BASE_URL } from './api';

interface ApiError {
    detail?: string | Array<{ msg?: string }>;
}

async function obtenerMensajeError(res: Response, predeterminado: string): Promise<string> {
    try {
        const error = await res.json() as ApiError;
        if (typeof error.detail === 'string') return error.detail;
        if (Array.isArray(error.detail)) {
            return error.detail.map((item) => item.msg).filter(Boolean).join('. ') || predeterminado;
        }
    } catch {
        return predeterminado;
    }
    return predeterminado;
}

export async function registrarUsuario(
    email: string,
    username: string,
    password: string,
    aceptaTratamientoDatos: boolean,
    confirmaAvisoAlmacenamiento: boolean,
    honeypot: string,
    turnstileToken?: string,
) {
    const res = await fetch(`${API_BASE_URL}/usuarios/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        correo_electronico: email,
        nombre_usuario: username,
        contrasena: password,
        acepta_tratamiento_datos: aceptaTratamientoDatos,
        confirma_aviso_almacenamiento: confirmaAvisoAlmacenamiento,
        sitio_web: honeypot,
        turnstile_token: turnstileToken,
    }),
});

    if (!res.ok) {
    throw new Error(await obtenerMensajeError(res, 'Error al registrar el usuario'));
    }
    return res.json();
}

export async function iniciarSesion(email: string, password: string, turnstileToken?: string) {
    const res = await fetch(`${API_BASE_URL}/usuarios/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
    correo_electronico: email,
    contrasena: password,
        turnstile_token: turnstileToken,
    }),
});

    if (!res.ok) {
    throw new Error(await obtenerMensajeError(res, 'Correo o contraseña incorrectos'));
    }

  return res.json(); // { access_token, token_type }
}

export async function solicitarRestablecimiento(email: string, turnstileToken?: string) {
    const res = await fetch(`${API_BASE_URL}/usuarios/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo_electronico: email, turnstile_token: turnstileToken }),
    });

    if (!res.ok) {
        throw new Error(await obtenerMensajeError(res, 'No se pudo enviar la solicitud'));
    }
    return res.json();
}

export class EnlaceRecuperacionInvalido extends Error {}

export async function restablecerContrasena(token: string, nuevaContrasena: string) {
    const res = await fetch(`${API_BASE_URL}/usuarios/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, nueva_contrasena: nuevaContrasena }),
    });

    if (!res.ok) {
        const mensaje = await obtenerMensajeError(res, 'No se pudo restablecer la contraseña');
        if (res.status === 400) throw new EnlaceRecuperacionInvalido(mensaje);
        throw new Error(mensaje);
    }
    return res.json();
}
