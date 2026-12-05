from datetime import UTC, datetime, timedelta
from unittest.mock import patch

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401
from app.api.v1.router import router
from app.core.fechas_tarea import con_zona_entrega
from app.core.security import create_access_token
from app.db.base import Base
from app.dependencies.db import get_db
from app.models.categoria import Categoria
from app.models.grupo import Grupo
from app.models.historial_tarea import HistorialTarea
from app.models.perfil import Perfil
from app.models.tarea import Tarea
from app.models.usuario import Usuario
from app.services import estadisticas_service


AHORA = datetime(2026, 12, 7, 10)
RESUMEN = "/api/v1/estadisticas/resumen"
BANDEJA = "/api/v1/notificaciones/"


@pytest.fixture
def laboratorio():
    engine = create_engine(
        "sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False}
    )
    Base.metadata.create_all(engine)
    with Session(engine, expire_on_commit=False) as db:
        usuarios = [
            Usuario(correo_electronico=f"estadisticas{indice}@example.com", contrasena="sintetica")
            for indice in range(2)
        ]
        db.add_all(usuarios)
        db.flush()
        db.add_all([
            Perfil(nombre_usuario="Propietaria", id_usuario=usuarios[0].id_usuario, notif_activas=True),
            Perfil(nombre_usuario="Otra usuaria", id_usuario=usuarios[1].id_usuario, notif_activas=False),
        ])
        ids = [usuario.id_usuario for usuario in usuarios]
        db.commit()

    def sesion():
        with Session(engine) as db:
            yield db

    app = FastAPI()
    app.include_router(router)
    app.dependency_overrides[get_db] = sesion
    with TestClient(app) as cliente, patch.object(estadisticas_service, "ahora_entrega", return_value=AHORA):
        yield cliente, engine, *ids
    engine.dispose()


def cabeceras(usuario):
    return {"Authorization": f"Bearer {create_access_token(str(usuario))}"}


def categoria(db, nombre):
    fila = Categoria(nombre_categoria=nombre)
    db.add(fila)
    db.flush()
    return fila.id_categoria


def tarea(db, usuario, id_categoria, entrega=AHORA, estado="pendiente", **datos):
    fila = Tarea(
        nombre="Ejercicio", fecha_entrega=entrega, estado=estado, id_usuario=usuario,
        id_categoria=id_categoria, **{"dificultad_estimada": 3, "tiempo_estimado": 10, **datos},
    )
    db.add(fila)
    db.flush()
    return fila


def historial(db, usuario, fila, segundos, dificultad, completado=AHORA):
    db.add(HistorialTarea(
        id_usuario=usuario, id_grupo=fila.id_grupo, id_tarea=fila.id_tarea,
        tiempo_real=segundos, dificultad_real=dificultad,
        fechahora_fin=con_zona_entrega(completado).astimezone(UTC).replace(tzinfo=None),
    ))


def resumen(cliente, usuario):
    respuesta = cliente.get(RESUMEN, headers=cabeceras(usuario))
    assert respuesta.status_code == 200, respuesta.text
    return respuesta.json()


def test_meta_compara_semanas_en_hora_colombiana_y_aisla_usuarios(laboratorio):
    cliente, engine, propia, otra = laboratorio
    inicio = datetime(2026, 12, 7)
    with Session(engine) as db:
        id_propia = categoria(db, "Propia")
        id_otra = categoria(db, "Ajena")
        tarea(db, propia, id_propia, inicio, "Completada")
        tarea(db, propia, id_propia, inicio + timedelta(days=7, seconds=-1))
        tarea(db, propia, id_propia, inicio + timedelta(days=7), "Completada")
        tarea(db, propia, id_propia, inicio - timedelta(days=7), "cOmPlEtAdA")
        tarea(db, propia, id_propia, inicio - timedelta(days=2))
        tarea(db, propia, id_propia, inicio - timedelta(seconds=1))
        tarea(db, propia, id_propia, inicio - timedelta(days=8), "Completada")
        tarea(db, otra, id_otra, inicio, "Completada")
        grupo = Grupo(nombre_grupo="Grupo", codigo_acceso="NOINDIV")
        db.add(grupo)
        db.flush()
        tarea(db, None, id_propia, inicio, "Completada", id_grupo=grupo.id_grupo)
        db.commit()

    assert cliente.get(RESUMEN).status_code == 401
    propia_data = resumen(cliente, propia)
    assert propia_data["meta_semanal"] == {
        "porcentaje": 50, "completadas": 1, "total": 2,
        "tendencia": "Subió frente a la semana anterior.",
    }
    assert [fila["categoria"] for fila in propia_data["categorias"]] == ["Propia"]
    assert resumen(cliente, otra)["meta_semanal"] == {
        "porcentaje": 100, "completadas": 1, "total": 1, "tendencia": None,
    }


def test_meta_vacia_y_cero_real_son_distintos(laboratorio):
    cliente, engine, propia, otra = laboratorio
    assert resumen(cliente, propia) == {
        "meta_semanal": {"porcentaje": None, "completadas": 0, "total": 0, "tendencia": None},
        "categorias": [],
    }
    with Session(engine) as db:
        id_categoria = categoria(db, "Meta")
        tarea(db, propia, id_categoria)
        tarea(db, propia, id_categoria, AHORA - timedelta(days=7), "Completada")
        tarea(db, otra, id_categoria)
        tarea(db, otra, id_categoria, AHORA - timedelta(days=7))
        db.commit()

    assert resumen(cliente, propia)["meta_semanal"] == {
        "porcentaje": 0, "completadas": 0, "total": 1,
        "tendencia": "Bajó frente a la semana anterior.",
    }
    assert resumen(cliente, otra)["meta_semanal"]["tendencia"] == "Se mantuvo frente a la semana anterior."


def test_muestra_ultimas_diez_distintas_y_detecta_mejora_inferior_al_diez_por_ciento(laboratorio):
    cliente, engine, propia, otra = laboratorio
    with Session(engine) as db:
        id_categoria = categoria(db, "Física")
        for indice, segundos in enumerate([580] * 5 + [600] * 5 + [3600, 3600]):
            fin = AHORA - timedelta(days=indice)
            fila = tarea(db, propia, id_categoria, fin - timedelta(seconds=1), "Completada")
            historial(db, propia, fila, segundos, 3, fin)
            if indice == 0:
                historial(db, propia, fila, 3600, 5, fin)
                historial(db, propia, fila, segundos, 3, fin)
        ajena = tarea(db, otra, id_categoria, estado="Completada")
        historial(db, otra, ajena, 300, 1, AHORA + timedelta(minutes=1))
        db.commit()

    datos = resumen(cliente, propia)["categorias"][0]
    assert datos["total_tareas"] == 10
    assert datos["serie_tiempos_min"] == [10] * 5 + [9.67] * 5
    assert datos["variacion_tiempo_pct"] == -3.3
    assert (datos["estado"], datos["mejora_tiempo"], datos["recomendacion"]) == ("eficiente", "mejora", "subir")
    assert datos["completadas_con_retraso"] == 12
    detalle = cliente.get(f"/api/v1/estadisticas/categorias/{id_categoria}/tareas", headers=cabeceras(otra))
    assert [item["tiempo_real"] for item in detalle.json()["tareas"]] == [5]


@pytest.mark.parametrize(("tiempos", "dificultad", "estado", "tendencia", "recomendacion"), [
    ([660, 660, 660], 3, "eficiente", "estable", "mantener"),
    ([661, 661, 661], 3, "deficiente", "estable", "bajar"),
    ([580, 600, 600], 4, "deficiente", "mejora", "bajar"),
    ([601, 600, 600], 3, "eficiente", "empeora", "mantener"),
    ([444, 444, 444], None, "eficiente", "estable", "mantener"),
    ([540, 600, 600], 3, "eficiente", "mejora", "subir"),
    ([541, 600, 600], 3, "eficiente", "mejora", "subir"),
])
def test_rendimiento_comparte_limites_y_reglas_con_detalle(laboratorio, tiempos, dificultad, estado, tendencia, recomendacion):
    cliente, engine, propia, _ = laboratorio
    with Session(engine) as db:
        id_categoria = categoria(db, "Lectura")
        for indice, segundos in enumerate(tiempos):
            fila = tarea(db, propia, id_categoria, estado="Completada")
            historial(db, propia, fila, segundos, dificultad, AHORA - timedelta(minutes=indice))
        db.commit()

    datos = resumen(cliente, propia)["categorias"][0]
    assert (datos["estado"], datos["mejora_tiempo"], datos["recomendacion"]) == (estado, tendencia, recomendacion)
    assert datos["completadas_con_retraso"] == datos["vencidas_sin_completar"] == 0
    if dificultad is None:
        assert datos["dificultad_real_prom"] == 2
    detalle = cliente.get(f"/api/v1/estadisticas/categorias/{id_categoria}/tareas", headers=cabeceras(propia))
    assert all(item["estado"] == estado for item in detalle.json()["tareas"])


def test_conteos_incluyen_tareas_sin_tiempo_y_excluyen_reabiertas_de_la_muestra(laboratorio):
    cliente, engine, propia, otra = laboratorio
    with Session(engine) as db:
        id_categoria = categoria(db, "Sistemas")
        id_cero = categoria(db, "Sin incidencias")
        puntual = tarea(db, propia, id_categoria, AHORA, "Completada")
        historial(db, propia, puntual, 590, 3)
        historial(db, propia, puntual, 590, 3, AHORA - timedelta(days=1))
        tarde = tarea(db, propia, id_categoria, AHORA - timedelta(seconds=1), "Completada")
        historial(db, propia, tarde, 590, 3)
        sin_tiempo = tarea(db, propia, id_categoria, AHORA - timedelta(hours=1), "Completada")
        historial(db, propia, sin_tiempo, 0, 3)
        reabierta = tarea(db, propia, id_categoria, AHORA, "en progreso")
        historial(db, propia, reabierta, 590, 3, AHORA + timedelta(minutes=1))
        tarea(db, propia, id_cero, AHORA + timedelta(seconds=1))
        tarea(db, otra, id_categoria, AHORA - timedelta(days=1))
        db.commit()

    filas = {fila["categoria"]: fila for fila in resumen(cliente, propia)["categorias"]}
    datos = filas["Sistemas"]
    assert (datos["total_tareas"], datos["estado"], datos["recomendacion"]) == (2, "insuficiente", "sin_datos")
    assert datos["serie_tiempos_min"] == []
    assert datos["completadas_con_retraso"] == 2
    assert datos["vencidas_sin_completar"] == 1
    assert filas["Sin incidencias"]["completadas_con_retraso"] == filas["Sin incidencias"]["vencidas_sin_completar"] == 0
    detalle = cliente.get(f"/api/v1/estadisticas/categorias/{id_categoria}/tareas", headers=cabeceras(propia))
    assert sorted(item["con_retraso"] for item in detalle.json()["tareas"]) == [False, True]


def test_aviso_de_dificultad_respeta_muestra_preferencia_y_destinatario(laboratorio):
    cliente, engine, propia, otra = laboratorio
    with Session(engine) as db:
        id_categoria = categoria(db, "Álgebra")
        tareas = {
            usuario: [
                tarea(db, usuario, id_categoria, tiempo_acumulado=13).id_tarea for _ in range(4)
            ]
            for usuario in (propia, otra)
        }
        db.commit()

    for usuario in (propia, otra):
        for indice, id_tarea in enumerate(tareas[usuario], start=1):
            respuesta = cliente.put(
                f"/api/v1/tareas/{id_tarea}", json={"estado": "Completada"}, headers=cabeceras(usuario),
            )
            assert respuesta.status_code == 200, respuesta.text
            avisos = cliente.get(BANDEJA, headers=cabeceras(usuario)).json()
            esperado = 1 if usuario == propia and indice >= 3 else 0
            assert len(avisos) == esperado

    aviso = cliente.get(BANDEJA, headers=cabeceras(propia)).json()[0]
    assert aviso["titulo"] == "Dificultad por categoría"
    assert "Álgebra: +1" in aviso["detalles"]
    assert resumen(cliente, propia)["categorias"][0]["recomendacion"] == "bajar"
    assert resumen(cliente, otra)["categorias"][0]["total_tareas"] == 4
    assert cliente.get(BANDEJA, headers=cabeceras(otra)).json() == []
