# prioridad_service
import math
from statistics import mean
from datetime import datetime
from app.core.fechas_tarea import ahora_entrega, fecha_entrega_local
from app.repositories import prioridad_repository

VENTANA=10
MIN_HISTORIAL=3
SEGUNDOS_POR_MINUTOS=60
UMBRAL_SCORE=[(1.0,5),(0.8,4),(0.6,3),(0.4,2)] #mas 1 punto de la dificultad
FACTOR_TIEMPO_MIN = 0.5  # el tiempo efectivo nunca baja de la mitad de lo estimado
FACTOR_TIEMPO_MAX = 3.0  # ni pasa del triple

def _minutos_restantes(fecha_entrega,ahora:datetime | None =None)->float:
    referencia = ahora_entrega() if ahora is None else fecha_entrega_local(ahora)
    return (fecha_entrega_local(fecha_entrega) - referencia).total_seconds() / 60

def _valores_efectivos(tiempo_estimado:int, dificultad_estimada:int, historial: list[dict]):
    muestra=[h for h in historial[:VENTANA] 
            if h["tiempo_estimado"] and h["tiempo_real"] and h["tiempo_real"] > 0
            ]
    if len(muestra)<MIN_HISTORIAL:
        return None

    factor=(
        mean(h["tiempo_real"]/SEGUNDOS_POR_MINUTOS for h in muestra)/ mean(h["tiempo_estimado"] for h in muestra)
    )
    factor = max(FACTOR_TIEMPO_MIN, min(FACTOR_TIEMPO_MAX, factor))
    tiempo_efectivo=tiempo_estimado*factor

    con_dif=[h for h in muestra if h["dificultad_real"] is not None]
    if con_dif:
        sesgo=(mean(h["dificultad_real"]for h in con_dif)-mean(h["dificultad_estimada"] for h in con_dif)
        )
        dificultad_efectiva=max(1, min (5,math.floor(dificultad_estimada + sesgo + 0.5)))
    else:
        dificultad_efectiva=dificultad_estimada
    return tiempo_efectivo, dificultad_efectiva

def calcular_prioridad(fecha_entrega:datetime,tiempo_estimado:int, dificultad_estimada:int,historial:list[dict],es_primera:bool=False,ahora:datetime|None=None,)->int:
    if es_primera:
        return 5

    efectivos = _valores_efectivos(tiempo_estimado, dificultad_estimada, historial)
    if efectivos is None:
        # Sin historial, las tareas vigentes se ordenan por fecha.
        return 1
    tiempo_ef, dif_ef = efectivos
    restantes=_minutos_restantes(fecha_entrega, ahora)

    if restantes<=tiempo_ef:
        return 5
    
    score=(tiempo_ef/restantes)*(1+dif_ef /10)
    for minimo, prioridad in UMBRAL_SCORE:
        if score>=minimo:
            return prioridad
    return 1

def asignar_prioridad_inicial(db, tarea) -> None:
    recalcular_tarea(db, tarea)


def recalcular_pendientes(db, id_categoria, id_usuario, id_grupo) -> None:
    tareas = prioridad_repository.obtener_pendientes(db, id_categoria, id_usuario, id_grupo)
    recalcular_visibles(db, tareas)


def recalcular_tarea(db, tarea) -> None:
    recalcular_visibles(db, [tarea])


def calcular_dificultad_real(dificultad_estimada:int, tiempo_estimado:int, tiempo_real:float | None)->int:
    # sin timpos registrados no se podra medir, se conservara la estimacion
    if not tiempo_real or tiempo_real <= 0 or not tiempo_estimado:
        return dificultad_estimada
    ratio=(tiempo_real/ SEGUNDOS_POR_MINUTOS)/tiempo_estimado
    ajuste=-1 if ratio <= 0.75 else 0 if ratio <= 1.25 else 1 if ratio <= 2 else 2
    return max(1, min(5, dificultad_estimada + ajuste))

def recalcular_visibles(db, tareas) -> None:
    ahora = ahora_entrega()
    historiales = {}
    unica_personal = {}
    for tarea in tareas:
        if (tarea.estado or "").lower() == "completada":
            continue
        if fecha_vencida(tarea.fecha_entrega, ahora):
            tarea.prioridad = None
            continue

        usuario, grupo = tarea.id_usuario, tarea.id_grupo
        if grupo is None:
            if usuario not in unica_personal:
                unica_personal[usuario] = prioridad_repository.contar_tareas(
                    db, usuario, None, tarea.id_tarea
                ) == 0

        es_primera = grupo is None and unica_personal[usuario]
        alcance = (tarea.id_categoria, usuario, grupo)
        if not es_primera and alcance not in historiales:
            historiales[alcance] = prioridad_repository.obtener_historial(db, *alcance)
        tarea.prioridad = calcular_prioridad(
            tarea.fecha_entrega, tarea.tiempo_estimado, tarea.dificultad_estimada,
            historiales.get(alcance, []), es_primera=es_primera, ahora=ahora,
        )


def fecha_vencida(fecha_entrega: datetime, ahora: datetime | None = None) -> bool:
    return _minutos_restantes(fecha_entrega, ahora) <= 0
