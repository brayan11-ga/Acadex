# prioridad_service
import math
from statistics import mean
from datetime import datetime, time
from app.repositories import prioridad_repository

VENTANA=10
MIN_HISTORIAL=3
SEGUNDOS_POR_MINUTOS=60
UMBRAL_HORAS=[(24,5),(72,4),(168,3),(336,2)] #mas de 14 dias
UMBRAL_TIEMPO = 0.2  # 20% desviacion del tiempo
UMBRAL_DIFICULTAD = 1  # 1 punto de sesgo por dificultad

def _minutos_restantes(fecha_entrega,ahora:datetime | None =None)->float:
    if not isinstance(fecha_entrega,datetime):
        fecha_entrega=datetime.combine(fecha_entrega,time.max)
    ahora=ahora or datetime.now(fecha_entrega.tzinfo)
    return (fecha_entrega-ahora).total_seconds()/60

def prioridad_base(minutos_restantes:float)-> int:
    horas=minutos_restantes /60
    for limite, prioridad in UMBRAL_HORAS:
        if horas <= limite:
            return prioridad
    return 1

def _ajuste_historial(historial: list[dict])-> int:
    muestra=[
        h for h in historial[:VENTANA]
        if h ["tiempo_estimado"] and h ["tiempo_real"] and h["tiempo_real"]>0
    ]
    if len(muestra)<MIN_HISTORIAL:
        return 0
    ratio=(
        mean(h["tiempo_real"]/SEGUNDOS_POR_MINUTOS for h in muestra)
        / mean(h["tiempo_estimado"] for h in muestra)
    )
    sube=ratio>=1 + UMBRAL_TIEMPO
    baja=ratio<=1 - UMBRAL_TIEMPO
    con_dif=[h for h in muestra if h.get("dificultad_real") is not None]
    if con_dif:
        sesgo=(mean(h["dificultad_real"] for h in con_dif)
                - mean(h["dificultad_estimada"] for h in con_dif))
        sube=sube or sesgo >= UMBRAL_DIFICULTAD
        baja= baja or sesgo<= -UMBRAL_DIFICULTAD
    if sube and not baja:
        return 1
    if baja and not sube:
        return -1
    return 0

def calcular_prioridad(fecha_entrega: datetime, tiempo_estimado: int, dificultad_estimada:int,
                        historial: list[dict], es_primera: bool=False,
                        ahora: datetime | None =None)-> int:
    base= prioridad_base(_minutos_restantes(fecha_entrega,ahora))
    return max(1, min(5,base+_ajuste_historial(historial)))

def _calcular_para(db,tarea,es_primera=False)->int:
    historial=prioridad_repository.obtener_historial(
        db,tarea.id_categoria,tarea.id_usuario,tarea.id_grupo
    )
    return calcular_prioridad(tarea.fecha_entrega,tarea.tiempo_estimado,tarea.dificultad_estimada, historial, es_primera)

def asignar_prioridad_inicial(db,tarea)->None:
    tarea.prioridad =None if fecha_vencida(tarea.fecha_entrega) else _calcular_para(db, tarea)
    
def recalcular_pendientes(db,id_categoria,id_usuario,id_grupo)->None:
    for t in prioridad_repository.obtener_pendientes(db, id_categoria, id_usuario, id_grupo):
        t.prioridad=None if fecha_vencida(t.fecha_entrega) else _calcular_para(db,t)

def recaulcular_tarea(db,tarea)->None:
    tarea.prioridad=None if fecha_vencida(tarea.fecha_entrega) else _calcular_para(db, tarea)

def calcular_dificultad_real(dificultad_estimada:int, tiempo_estimado:int, tiempo_real:float | None)->int:
    # sin timpos registrados no se podra medir, se conservara la estimacion
    if not tiempo_real or tiempo_real <= 0 or not tiempo_estimado:
        return dificultad_estimada
    minutos_reales=tiempo_real / SEGUNDOS_POR_MINUTOS
    valor=dificultad_estimada*minutos_reales/tiempo_estimado
    return max(1, min(5, math.floor(valor+0.5)))

def recalcular_visibles(db, tareas) -> None:
    historiales = {}
    for t in tareas:
        if (t.estado or "").lower() == "completada":
            continue
        if fecha_vencida(t.fecha_entrega):
            t.prioridad = None
            continue
        clave=(t.id_categoria, t.id_usuario, t.id_grupo)
        if clave not in historiales:
            historiales[clave]=prioridad_repository.obtener_historial(db, *clave)
        t.prioridad = calcular_prioridad(
            t.fecha_entrega, t.tiempo_estimado, t.dificultad_estimada, historiales[clave]
        )

def _a_datetime(fecha_entrega):
    if not isinstance(fecha_entrega, datetime):
        return datetime.combine(fecha_entrega, time.max)
    return fecha_entrega

def fecha_vencida(fecha_entrega, ahora:datetime |None= None)->bool:
    fecha_entrega= _a_datetime(fecha_entrega)
    ahora= ahora or datetime.now(fecha_entrega.tzinfo)
    return fecha_entrega<ahora

