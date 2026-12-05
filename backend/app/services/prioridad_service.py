# prioridad_service
from datetime import datetime, timedelta
from math import fsum

from app.core.fechas_tarea import ahora_entrega, fecha_entrega_local
from app.repositories import prioridad_repository

MIN_HISTORIAL = 3
TRAMOS = (
    (timedelta(days=1), 5),
    (timedelta(days=3), 4),
    (timedelta(days=7), 3),
    (timedelta(days=14), 2),
)


def _ajuste_historial(historial: list[dict]) -> int:
    if len(historial) < MIN_HISTORIAL:
        return 0

    estimado_minutos = sum(fila["tiempo_estimado"] for fila in historial)
    real_segundos = fsum(fila["tiempo_real"] for fila in historial)
    tiempo_alto = real_segundos >= estimado_minutos * 72  # 60 s/min × 120 %
    tiempo_bajo = real_segundos < estimado_minutos * 60

    con_dificultad = [fila for fila in historial if fila["dificultad_real"] is not None]
    diferencia = fsum(
        fila["dificultad_real"] - fila["dificultad_estimada"] for fila in con_dificultad
    )
    dificultad_alta = bool(con_dificultad) and diferencia >= len(con_dificultad)
    dificultad_baja = diferencia < 0

    if (tiempo_alto and dificultad_baja) or (dificultad_alta and tiempo_bajo):
        return 0
    if tiempo_alto or dificultad_alta:
        return 1
    if tiempo_bajo and dificultad_baja:
        return -1
    return 0


def calcular_prioridad(
    fecha_entrega: datetime, historial: list[dict], *, ahora: datetime | None = None
) -> int | None:
    referencia = ahora_entrega() if ahora is None else fecha_entrega_local(ahora)
    restante = fecha_entrega_local(fecha_entrega) - referencia
    if restante <= timedelta(0):
        return None

    base = next((prioridad for maximo, prioridad in TRAMOS if restante <= maximo), 1)
    return max(1, min(5, base + _ajuste_historial(historial)))


def asignar_prioridad_inicial(db, tarea) -> None:
    recalcular_tarea(db, tarea)


def recalcular_pendientes(db, id_categoria, id_usuario, id_grupo) -> None:
    tareas = prioridad_repository.obtener_pendientes(db, id_categoria, id_usuario, id_grupo)
    recalcular_visibles(db, tareas)


def recalcular_tarea(db, tarea) -> None:
    recalcular_visibles(db, [tarea])


def recalcular_visibles(db, tareas, *, ahora: datetime | None = None) -> None:
    referencia = ahora_entrega() if ahora is None else fecha_entrega_local(ahora)
    historiales = {}
    for tarea in tareas:
        if (tarea.estado or "").lower() == "completada":
            continue
        if fecha_entrega_local(tarea.fecha_entrega) <= referencia:
            tarea.prioridad = None
            continue

        alcance = (tarea.id_categoria, tarea.id_usuario, tarea.id_grupo)
        if alcance not in historiales:
            historiales[alcance] = prioridad_repository.obtener_historial(db, *alcance)
        tarea.prioridad = calcular_prioridad(
            tarea.fecha_entrega, historiales[alcance], ahora=referencia
        )
