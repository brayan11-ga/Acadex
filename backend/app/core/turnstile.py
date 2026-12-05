import hashlib
import logging

import httpx
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.config.settings import settings
from app.core.request_guard import limitar_solicitudes


SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
MENSAJE_INVALIDO = "La verificación de seguridad no es válida o venció. Inténtalo de nuevo."
MENSAJE_NO_DISPONIBLE = "La verificación de seguridad no está disponible. Inténtalo más tarde."
logger = logging.getLogger(__name__)


def verificar_turnstile(db: Session, token: str | None, accion: str) -> None:
    if not settings.turnstile_enabled:
        return
    if not token or not token.strip() or len(token) > 2048:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, MENSAJE_INVALIDO)

    try:
        respuesta = httpx.post(
            SITEVERIFY_URL,
            data={"secret": settings.turnstile_secret_key.get_secret_value().strip(), "response": token},
            timeout=httpx.Timeout(5.0, connect=2.0),
        )
        respuesta.raise_for_status()
        resultado = respuesta.json()
        if not isinstance(resultado, dict) or type(resultado.get("success")) is not bool:
            raise ValueError("Respuesta inesperada de Siteverify")
        if resultado["success"] is False:
            codigos = resultado.get("error-codes", [])
            if isinstance(codigos, list) and any(
                codigo in codigos for codigo in ("internal-error", "invalid-input-secret", "missing-input-secret")
            ):
                raise ValueError("Siteverify no pudo validar el token")
    except (httpx.HTTPError, ValueError):
        logger.warning("Siteverify no está disponible o devolvió una respuesta inesperada")
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, MENSAJE_NO_DISPONIBLE) from None

    hostname = resultado.get("hostname")
    if (
        not resultado["success"]
        or not isinstance(hostname, str)
        or hostname.lower() not in settings.turnstile_hostnames
        or resultado.get("action") != accion
    ):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, MENSAJE_INVALIDO)

    # Siteverify puede aceptar reintentos cercanos mientras propaga el uso del token.
    # El contador persistente consume cada token una vez, incluso entre instancias.
    huella = hashlib.sha256(token.encode()).hexdigest()
    try:
        limitar_solicitudes(db, "turnstile_token", huella, maximo=1, ventana_segundos=300)
    except HTTPException as error:
        if error.status_code == status.HTTP_429_TOO_MANY_REQUESTS:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, MENSAJE_INVALIDO) from None
        raise
