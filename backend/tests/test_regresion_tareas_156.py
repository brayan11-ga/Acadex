import json
from datetime import timedelta, timezone
from unittest.mock import patch

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401
from app.api.v1.router import router
from app.core.fechas_tarea import ahora_entrega, con_zona_entrega
from app.db.base import Base
from app.dependencies.auth import get_usuario_actual
from app.dependencies.db import get_db
from app.models.categoria import Categoria
from app.models.grupo import Grupo
from app.models.integrante import Integrante
from app.models.sesion_cronometro import SesionCronometro
from app.models.tarea import Tarea
from app.models.usuario import Usuario
from app.services import prioridad_service, tarea_service


@pytest.fixture
def laboratorio():
    engine = create_engine(
        "sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False}
    )
    Base.metadata.create_all(engine)
    with Session(engine, expire_on_commit=False) as db:
        usuario = Usuario(correo_electronico="regresion156@example.com", contrasena="sintetica")
        categoria = Categoria(nombre_categoria="Regresión")
        db.add_all([usuario, categoria])
        db.commit()
    def sesion():
        with Session(engine) as db:
            yield db
    api = FastAPI()
    api.include_router(router)
    api.dependency_overrides[get_db] = sesion
    api.dependency_overrides[get_usuario_actual] = lambda: usuario
    with TestClient(api) as cliente:
        yield cliente, engine, usuario.id_usuario, categoria.id_categoria
    engine.dispose()


def datos(categoria, fecha, **cambios):
    return {
        "nombre": "Entrega de ensayo",
        "descripcion": "Trabajo sintético.",
        "fecha_entrega": fecha.isoformat() if hasattr(fecha, "isoformat") else fecha,
        "dificultad_estimada": 3,
        "tiempo_estimado": 90,
        "id_categoria": categoria,
        **cambios,
    }


def crear(cliente, contenido, ruta="/tareas/"):
    respuesta = cliente.post("/api/v1" + ruta, json=contenido)
    assert respuesta.status_code == 201, respuesta.text
    return respuesta.json()


def test_offset_utc_y_cliente_legado_se_guardan_en_la_misma_hora(laboratorio):
    cliente, engine, _, categoria = laboratorio
    entrega = (ahora_entrega() + timedelta(minutes=25)).replace(second=0, microsecond=0)
    utc = con_zona_entrega(entrega).astimezone(timezone.utc)
    legado = crear(cliente, datos(categoria, entrega))
    moderno = crear(cliente, datos(categoria, utc))
    assert legado["fecha_entrega"] == moderno["fecha_entrega"] == con_zona_entrega(entrega).isoformat()
    assert not legado["vencida"] and not moderno["vencida"]
    with Session(engine) as db:
        assert db.get(Tarea, moderno["id_tarea"]).fecha_entrega == entrega


@pytest.mark.parametrize("minutos", [-1, 0])
def test_alta_y_pdf_rechazan_entrega_pasada_o_presente(laboratorio, minutos):
    cliente, _, _, categoria = laboratorio
    presente = ahora_entrega().replace(microsecond=0)
    contenido = datos(categoria, presente + timedelta(minutes=minutos))
    with patch.object(tarea_service, "ahora_entrega", return_value=presente):
        respuestas = [
            cliente.post("/api/v1/tareas/", json=contenido),
            cliente.post("/api/v1/tareas/con-pdf", data={"datos": json.dumps(contenido)},
                         files={"archivo": ("ensayo.pdf", b"%PDF-1.7", "application/pdf")}),
        ]
    for respuesta in respuestas:
        assert respuesta.status_code == 422, respuesta.text
        assert respuesta.json()["detail"][0]["loc"][-1] == "fecha_entrega"


@pytest.mark.parametrize(("campo", "valor"), [
    ("nombre", "   "), ("nombre", "a" * 101), ("descripcion", ""),
    ("id_categoria", 999), ("dificultad_estimada", 6), ("tiempo_estimado", 5.5),
])
def test_validacion_de_alta_responde_por_campo(laboratorio, campo, valor):
    cliente, _, _, categoria = laboratorio
    respuesta = cliente.post("/api/v1/tareas/", json=datos(
        categoria, ahora_entrega() + timedelta(days=1), **{campo: valor}
    ))
    assert respuesta.status_code == 422, respuesta.text
    assert respuesta.json()["detail"][0]["loc"][-1] == campo


def test_edicion_y_finalizacion_conservan_entrega_historica(laboratorio):
    cliente, engine, usuario, categoria = laboratorio
    entrega = ahora_entrega() - timedelta(days=1)
    with Session(engine) as db:
        tarea = Tarea(
            nombre="Histórica", fecha_entrega=entrega,
            tiempo_estimado=60, dificultad_estimada=2, id_usuario=usuario, id_categoria=categoria,
        )
        db.add(tarea)
        db.commit()
        ruta = f"/api/v1/tareas/{tarea.id_tarea}"
    respuesta = cliente.put(ruta, json={"nombre": "Histórica actualizada", "fecha_entrega": con_zona_entrega(entrega).isoformat()})
    assert respuesta.status_code == 200
    assert respuesta.json()["vencida"]
    assert cliente.put(ruta, json={"fecha_entrega": (entrega - timedelta(days=1)).isoformat()}).status_code == 422
    assert cliente.put(ruta, json={"estado": "Completada"}).status_code == 200
    assert cliente.get(ruta).json()["fecha_entrega"] == con_zona_entrega(entrega).isoformat()


def test_primera_tarea_y_orden_coinciden_en_panel_lista_y_calendario(laboratorio):
    cliente, _, _, categoria = laboratorio
    hoy = ahora_entrega()
    posterior = crear(cliente, datos(categoria, hoy + timedelta(days=1), tiempo_estimado=800))
    assert posterior["prioridad"] == 5
    cercana = crear(cliente, datos(categoria, hoy + timedelta(minutes=30), tiempo_estimado=1))
    misma_fecha = crear(cliente, datos(categoria, cercana["fecha_entrega"], dificultad_estimada=5))
    esperado = [misma_fecha["id_tarea"], cercana["id_tarea"], posterior["id_tarea"]]
    panel = cliente.get("/api/v1/panel").json()
    assert panel["tareaPrioritaria"]["id"] == esperado[0]
    assert [t["id"] for t in panel["proximasTareas"]] == esperado[1:]
    assert [t["id_tarea"] for t in cliente.get("/api/v1/tareas/").json()] == esperado
    calendario = cliente.get("/api/v1/tareas/calendario", params={
        "desde": hoy.date().isoformat(), "hasta": (hoy + timedelta(days=2)).date().isoformat(),
    })
    assert [t["id_tarea"] for t in calendario.json()] == esperado
    assert cliente.get(f"/api/v1/tareas/{posterior['id_tarea']}").json()["prioridad"] == 1


def test_recalcula_con_historial_al_completar_y_al_cambiar_categoria(laboratorio):
    cliente, engine, _, categoria = laboratorio
    with Session(engine) as db:
        otra = Categoria(nombre_categoria="Sin historial")
        db.add(otra)
        db.commit()
        otra_categoria = otra.id_categoria
    entrega = ahora_entrega() + timedelta(hours=4)
    pendiente = crear(cliente, datos(categoria, entrega, tiempo_estimado=120))
    por_mover = crear(cliente, datos(otra_categoria, entrega, tiempo_estimado=120))
    for _ in range(3):
        terminada = crear(cliente, datos(categoria, entrega, tiempo_estimado=60))
        with Session(engine) as db:
            db.get(Tarea, terminada["id_tarea"]).tiempo_acumulado = 180
            db.commit()
        assert cliente.put(f"/api/v1/tareas/{terminada['id_tarea']}", json={"estado": "Completada"}).status_code == 200
    assert cliente.get(f"/api/v1/tareas/{pendiente['id_tarea']}").json()["prioridad"] == 5
    respuesta = cliente.put(f"/api/v1/tareas/{por_mover['id_tarea']}", json={"id_categoria": categoria})
    assert respuesta.status_code == 200
    assert respuesta.json()["prioridad"] == 5


def test_grupo_recalcula_con_historial_propio_sin_keyerror(laboratorio):
    cliente, engine, usuario, categoria = laboratorio
    hoy = ahora_entrega()
    with Session(engine) as db:
        grupo = Grupo(nombre_grupo="Grupo 156", codigo_acceso="REG156")
        db.add(grupo)
        db.flush()
        grupo_id = grupo.id_grupo
        db.add(Integrante(id_usuario=usuario, id_grupo=grupo_id, rol="lider"))
        db.commit()

    ruta = f"/tareas/grupos/{grupo_id}"
    base = {"ids_usuarios": [usuario]}
    pasada = cliente.post("/api/v1" + ruta, json=datos(categoria, hoy - timedelta(minutes=1), **base))
    assert pasada.status_code == 422, pasada.text
    pendiente = crear(cliente, datos(categoria, hoy + timedelta(hours=4), tiempo_estimado=120, **base), ruta)
    assert pendiente["prioridad"] == 1
    for _ in range(3):
        tarea = crear(cliente, datos(categoria, hoy + timedelta(hours=4), tiempo_estimado=60, **base), ruta)
        with Session(engine) as db:
            db.add(SesionCronometro(
                id_tarea=tarea["id_tarea"], id_usuario=usuario,
                fecha_inicio=hoy - timedelta(hours=3), fecha_fin=hoy, duracion=10800,
            ))
            db.commit()
        cierre = cliente.post(f"/api/v1/tareas/{tarea['id_tarea']}/completar", json={"dificultad_real": 4})
        assert cierre.status_code == 200, cierre.text
    salida = cliente.get("/api/v1" + ruta).json()
    assert salida[0]["id_tarea"] == pendiente["id_tarea"]
    assert salida[0]["prioridad"] == 5

@pytest.mark.parametrize(("restantes", "esperada"), [(65, 5), (90, 4), (110, 3), (160, 2), (240, 1)])
def test_conserva_los_tramos_de_puntuacion_con_historial(restantes, esperada):
    hoy = ahora_entrega()
    muestra = {
        "tiempo_estimado": 60, "tiempo_real": 3600,
        "dificultad_estimada": 3, "dificultad_real": 3,
    }
    fecha = hoy + timedelta(minutes=restantes)
    assert prioridad_service.calcular_prioridad(fecha, 60, 3, [muestra] * 3, ahora=hoy) == esperada
