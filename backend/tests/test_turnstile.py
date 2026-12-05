from unittest.mock import Mock

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import SecretStr
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.v1.endpoints import usuarios
from app.config.settings import settings
from app.core import turnstile
from app.models.limite_solicitud import LimiteSolicitud


HOST = "acadex.example.test"
TOKEN = "token-sintetico"
PAYLOAD = {"correo_electronico": "persona@example.com", "contrasena": "ClaveSegura123"}
ENDPOINTS = [
    ("/usuarios/login", "login", "login", PAYLOAD, 200),
    ("/usuarios/", "register", "registrar_usuario", {
        **PAYLOAD, "acepta_tratamiento_datos": True, "confirma_aviso_almacenamiento": True,
    }, 201),
    ("/usuarios/forgot-password", "forgot_password", "solicitar_reset_por_correo", PAYLOAD, 200),
]


@pytest.fixture
def cliente(monkeypatch):
    monkeypatch.setattr(settings, "turnstile_enabled", True)
    monkeypatch.setattr(settings, "turnstile_secret_key", SecretStr("clave-sintetica"))
    monkeypatch.setattr(settings, "turnstile_allowed_hostnames", f" {HOST.upper()} , otro.example.test")
    monkeypatch.setattr(settings, "password_reset_enabled", True)
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    LimiteSolicitud.__table__.create(engine)

    def db_pruebas():
        with Session(engine) as session:
            yield session

    app = FastAPI()
    app.include_router(usuarios.router)
    app.dependency_overrides[usuarios.get_db] = db_pruebas
    with TestClient(app) as client:
        yield client
    engine.dispose()


def simular_siteverify(monkeypatch, resultado=None, *, status=200, error=None, content=None):
    request = httpx.Request("POST", turnstile.SITEVERIFY_URL)
    post = Mock(return_value=httpx.Response(status, json=resultado, content=content, request=request), side_effect=error)
    monkeypatch.setattr(turnstile.httpx, "post", post)
    return post


@pytest.mark.parametrize("ruta,accion,servicio,payload,estado", ENDPOINTS)
def test_endpoints_exigen_y_validan_token(cliente, monkeypatch, ruta, accion, servicio, payload, estado):
    resultado = {
        "login": "jwt-sintetico",
        "registrar_usuario": {"correo_electronico": "persona@example.com", "id_usuario": 1,
                              "fecha_registro": "2026-01-01", "es_admin": False},
        "solicitar_reset_por_correo": None,
    }
    operacion = Mock(return_value=resultado[servicio])
    monkeypatch.setattr(usuarios.service, servicio, operacion)
    siteverify = simular_siteverify(monkeypatch, {"success": True, "hostname": HOST, "action": accion})

    assert cliente.post(ruta, json=payload).status_code == 400
    operacion.assert_not_called()
    siteverify.assert_not_called()

    assert cliente.post(ruta, json={**payload, "turnstile_token": TOKEN}).status_code == estado
    operacion.assert_called_once()
    siteverify.assert_called_once_with(
        turnstile.SITEVERIFY_URL,
        data={"secret": "clave-sintetica", "response": TOKEN},
        timeout=httpx.Timeout(5.0, connect=2.0),
    )

    assert cliente.post(ruta, json={**payload, "turnstile_token": TOKEN}).status_code == 400
    operacion.assert_called_once()


@pytest.mark.parametrize("resultado,esperado", [
    ({"success": False, "error-codes": ["invalid-input-response"]}, 400),
    ({"success": False, "error-codes": ["timeout-or-duplicate"]}, 400),
    ({"success": False, "error-codes": ["internal-error"]}, 503),
    ({"success": False, "error-codes": ["invalid-input-secret"]}, 503),
    ({"success": True, "hostname": HOST, "action": "register"}, 400),
    ({"success": True, "hostname": f"sub.{HOST}", "action": "login"}, 400),
    ({"success": True, "action": "login"}, 400),
    ({"success": True, "hostname": HOST}, 400),
    ({"success": "true", "hostname": HOST, "action": "login"}, 503),
    ([], 503),
])
def test_respuesta_de_siteverify(cliente, monkeypatch, resultado, esperado):
    simular_siteverify(monkeypatch, resultado)
    login = Mock()
    monkeypatch.setattr(usuarios.service, "login", login)
    respuesta = cliente.post("/usuarios/login", json={**PAYLOAD, "turnstile_token": TOKEN})
    assert respuesta.status_code == esperado
    login.assert_not_called()


@pytest.mark.parametrize("fallo", [
    {"error": httpx.ReadTimeout("timeout simulado")},
    {"status": 502},
    {"content": b"respuesta ilegible"},
])
def test_fallo_del_proveedor_bloquea_login(cliente, monkeypatch, fallo):
    simular_siteverify(monkeypatch, **fallo)
    login = Mock()
    monkeypatch.setattr(usuarios.service, "login", login)
    respuesta = cliente.post("/usuarios/login", json={**PAYLOAD, "turnstile_token": TOKEN})
    assert respuesta.status_code == 503
    login.assert_not_called()


@pytest.mark.parametrize("token", [" ", "x" * 2049])
def test_rechaza_tokens_fuera_de_limites_sin_llamar_cloudflare(cliente, monkeypatch, token):
    siteverify = simular_siteverify(monkeypatch)
    assert cliente.post("/usuarios/login", json={**PAYLOAD, "turnstile_token": token}).status_code == 400
    siteverify.assert_not_called()


def test_login_sin_turnstile_conserva_compatibilidad(cliente, monkeypatch):
    monkeypatch.setattr(settings, "turnstile_enabled", False)
    monkeypatch.setattr(usuarios.service, "login", Mock(return_value="jwt-sintetico"))
    siteverify = simular_siteverify(monkeypatch)
    assert cliente.post("/usuarios/login", json=PAYLOAD).status_code == 200
    siteverify.assert_not_called()


def test_limite_por_ip_precede_a_turnstile(cliente, monkeypatch):
    siteverify = simular_siteverify(monkeypatch)
    for _ in range(120):
        assert cliente.post("/usuarios/login", json=PAYLOAD).status_code == 400
    respuesta = cliente.post("/usuarios/login", json={**PAYLOAD, "turnstile_token": TOKEN})
    assert respuesta.status_code == 429
    assert respuesta.headers["Retry-After"]
    siteverify.assert_not_called()


@pytest.mark.parametrize("entorno,clave,hostnames", [
    ("test", "", HOST),
    ("test", "clave-sintetica", ""),
    ("test", "clave-sintetica", "*.example.test"),
    ("test", "clave-sintetica", f"https://{HOST}"),
    ("production", "1x0000000000000000000000000000000AA", HOST),
])
def test_configuracion_invalida_falla_al_inicio(entorno, clave, hostnames):
    configuracion = settings.model_copy(update={
        "app_env": entorno,
        "turnstile_enabled": True,
        "turnstile_secret_key": SecretStr(clave),
        "turnstile_allowed_hostnames": hostnames,
    })
    with pytest.raises(RuntimeError, match="Turnstile|TURNSTILE"):
        configuracion.validar_configuracion_turnstile()
