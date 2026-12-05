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
from app.models.historial_tarea import HistorialTarea
from app.models.integrante import Integrante
from app.models.sesion_cronometro import SesionCronometro
from app.models.tarea import Tarea
from app.models.usuario import Usuario
from app.services import tarea_service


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


def test_el_plazo_y_los_desempates_coinciden_en_panel_lista_y_calendario(laboratorio):
    cliente, _, _, categoria = laboratorio
    hoy = ahora_entrega()
    posterior = crear(cliente, datos(categoria, hoy + timedelta(hours=30), tiempo_estimado=800))
    assert posterior["prioridad"] == 4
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
    assert cliente.get(f"/api/v1/tareas/{posterior['id_tarea']}").json()["prioridad"] == 4


def test_recalcula_con_historial_al_completar_y_al_cambiar_categoria(laboratorio):
    cliente, engine, _, categoria = laboratorio
    with Session(engine) as db:
        otra = Categoria(nombre_categoria="Sin historial")
        db.add(otra)
        db.commit()
        otra_categoria = otra.id_categoria
    entrega = ahora_entrega() + timedelta(hours=48)
    pendiente = crear(cliente, datos(categoria, entrega, tiempo_estimado=120))
    por_mover = crear(cliente, datos(otra_categoria, entrega, tiempo_estimado=120))
    assert pendiente["prioridad"] == por_mover["prioridad"] == 4
    for _ in range(3):
        terminada = crear(cliente, datos(categoria, entrega, tiempo_estimado=60))
        with Session(engine) as db:
            db.get(Tarea, terminada["id_tarea"]).tiempo_acumulado = 180
            db.commit()
        assert cliente.put(f"/api/v1/tareas/{terminada['id_tarea']}", json={"estado": "Completada"}).status_code == 200
    assert cliente.get(f"/api/v1/tareas/{pendiente['id_tarea']}").json()["prioridad"] == 5
    with Session(engine) as db:
        assert db.get(Tarea, por_mover["id_tarea"]).prioridad == 4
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
    pendiente = crear(cliente, datos(categoria, hoy + timedelta(hours=48), tiempo_estimado=120, **base), ruta)
    assert pendiente["prioridad"] == 4
    for _ in range(3):
        tarea = crear(cliente, datos(categoria, hoy + timedelta(hours=48), tiempo_estimado=60, **base), ruta)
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


def test_prioridad_ajustada_precede_a_fecha_en_panel_lista_y_calendario(laboratorio):
    cliente, engine, usuario, categoria = laboratorio
    hoy = ahora_entrega()
    with Session(engine) as db:
        otra = Categoria(nombre_categoria="Sin historial de prioridad")
        db.add(otra)
        db.flush()
        id_otra = otra.id_categoria
        for _ in range(3):
            tarea = Tarea(
                nombre="Historial medido", fecha_entrega=hoy, estado="Completada",
                tiempo_estimado=60, dificultad_estimada=3, id_usuario=usuario, id_categoria=categoria,
            )
            db.add(tarea)
            db.flush()
            db.add(HistorialTarea(
                id_tarea=tarea.id_tarea, id_usuario=usuario, tiempo_real=4320, dificultad_real=3,
            ))
        db.commit()

    cercana = crear(cliente, datos(id_otra, hoy + timedelta(hours=36), nombre="Cercana"))
    posterior = crear(cliente, datos(categoria, hoy + timedelta(hours=48), nombre="Posterior ajustada"))
    assert cercana["prioridad"] == 4
    assert posterior["prioridad"] == 5
    esperado = [posterior["id_tarea"], cercana["id_tarea"]]

    lista = cliente.get("/api/v1/tareas/").json()
    assert [t["id_tarea"] for t in lista[:2]] == esperado
    panel = cliente.get("/api/v1/panel").json()
    assert panel["tareaPrioritaria"]["id"] == esperado[0]
    assert [t["id"] for t in panel["proximasTareas"]] == esperado[1:]
    calendario = cliente.get("/api/v1/tareas/calendario", params={
        "desde": hoy.date().isoformat(), "hasta": (hoy + timedelta(days=3)).date().isoformat(),
    })
    assert [t["id_tarea"] for t in calendario.json()[:2]] == esperado


def test_vencidas_pierden_prioridad_y_completadas_conservan_su_estado_y_valor(laboratorio):
    cliente, engine, usuario, categoria = laboratorio
    hoy = ahora_entrega()
    con_estado = [
        ("Vencida anterior", hoy - timedelta(days=1), "pendiente", 5),
        ("Completada histórica", hoy - timedelta(days=3), "Completada", 3),
        ("Vencida reciente", hoy - timedelta(minutes=1), "En progreso", 1),
        ("Vigente", hoy + timedelta(days=10), "pendiente", 5),
    ]
    with Session(engine) as db:
        for nombre, fecha, estado, prioridad in con_estado:
            db.add(Tarea(
                nombre=nombre, fecha_entrega=fecha, estado=estado, prioridad=prioridad,
                tiempo_estimado=60, dificultad_estimada=3, id_usuario=usuario, id_categoria=categoria,
            ))
        db.commit()

    respuesta = cliente.get("/api/v1/tareas/")
    assert respuesta.status_code == 200
    assert [(t["nombre"], t["prioridad"], t["vencida"]) for t in respuesta.json()] == [
        ("Vigente", 2, False),
        ("Vencida reciente", None, True),
        ("Vencida anterior", None, True),
        ("Completada histórica", 3, False),
    ]
    panel = cliente.get("/api/v1/panel").json()
    assert panel["tareaPrioritaria"]["titulo"] == "Vigente"
    assert panel["proximasTareas"] == []


def test_finalizacion_personal_expone_la_misma_dificultad_en_historial_y_estadisticas(laboratorio):
    cliente, engine, usuario, categoria = laboratorio
    entrega = ahora_entrega() + timedelta(days=2)
    tarea = crear(cliente, datos(categoria, entrega, tiempo_estimado=100))
    id_tarea = tarea["id_tarea"]
    with Session(engine) as db:
        db.get(Tarea, id_tarea).tiempo_acumulado = 74
        db.commit()

    cierre = cliente.put(f"/api/v1/tareas/{id_tarea}", json={"estado": "Completada"})
    assert cierre.status_code == 200, cierre.text
    with Session(engine) as db:
        historial = db.query(HistorialTarea).filter_by(id_tarea=id_tarea, id_usuario=usuario).one()
        assert (historial.tiempo_real, historial.dificultad_real) == (4440, 2)

    estadisticas = cliente.get(f"/api/v1/estadisticas/categorias/{categoria}/tareas")
    assert estadisticas.status_code == 200, estadisticas.text
    assert estadisticas.json()["tareas"][0]["dificultad_real"] == 2
