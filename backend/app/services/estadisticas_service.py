# estadisticas_service.py
from fastapi import HTTPException
from app.models.categoria import Categoria
from collections import defaultdict
from datetime import datetime,timedelta
from sqlalchemy.orm import Session
from app.services import tarea_service
from app.repositories.estadisticas_repository import estadisticas_repository
from app.schemas.estadisticas_schema import SesionTareaSchema, TareaCategoriaSchema, TareasCategoriaResponse
from app.schemas.estadisticas_schema import (IntegranteProgresoSchema, RendimientoCategoriaSchema, MetaSemanalSchema, ResumenEstadisticasResponse, TareaProgresoSchema, ProgresoGrupoResponse)

MUESTRA_POR_CATEGORIA = 10   # RF-022
MIN_TAREAS_CATEGORIA = 3     # RF-024
UMBRAL_MEJORA = 0.10         # variación del 10 % para hablar de mejora o empeora
ORDEN_ESTADO = {"deficiente": 0, "eficiente": 1, "insuficiente": 2}

def _campo(obj, nombre):
    return obj[nombre] if isinstance(obj, dict) else getattr(obj, nombre)

def obtener_progreso_grupo(db: Session, id_grupo: int, id_usuario: int) -> ProgresoGrupoResponse:
    tareas = tarea_service.listar_tareas_de_grupo(db, id_grupo, id_usuario)
    ahora = datetime.now()
    progreso = []
    for t in tareas:
        id_tarea = _campo(t, "id_tarea")
        entrega = _campo(t, "fecha_entrega")
        asignados = tarea_service.listar_asignados_de_tarea(db, id_tarea, id_usuario)
        integrantes = [
            IntegranteProgresoSchema(
                id_usuario=_campo(a, "id_usuario"),
                completado=bool(_campo(a, "completado")),
            )
            for a in asignados
        ]
        completa = bool(integrantes) and all(i.completado for i in integrantes)
        progreso.append(TareaProgresoSchema(
            id_tarea=id_tarea,
            nombre=_campo(t, "nombre"),
            fecha_entrega=entrega,
            vencida=(not completa) and entrega < ahora,
            integrantes=integrantes,
        ))
    completadas = sum(1 for p in progreso if p.integrantes and all(i.completado for i in p.integrantes))
    return ProgresoGrupoResponse(
        id_grupo=id_grupo, total_tareas=len(progreso),
        tareas_completadas=completadas,
        tareas_vencidas=sum(1 for p in progreso if p.vencida),
        tareas=progreso,
    )

def _promedio(valores):
    validos = [v for v in valores if v is not None]
    return sum(validos) / len(validos) if validos else None


def _meta_semanal(db: Session, id_usuario: int) -> MetaSemanalSchema:
    ahora = datetime.now()
    inicio = (ahora -timedelta(days=(ahora.weekday()+1)%7)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    fin=inicio + timedelta(days=7)

    total, completadas = estadisticas_repository.contar_tareas_semana(db, id_usuario, inicio, fin)
    porcentaje = int((completadas / total)* 100) if total >0 else 0

    return MetaSemanalSchema(
        porcentaje=porcentaje,
        completadas=completadas,
        total=total,
        tendencia="En buen camino" if porcentaje >= 50 else "Necesita atención",
    )

def _evaluar_categoria(nombre: str, id_categoria:int, filas: list) -> RendimientoCategoriaSchema:
    # `filas` viene ordenada de la más reciente a la más antigua: [(historial, tarea), ...]
    tiempos_reales = [h.tiempo_real for h, _ in filas]
    tiempo_real = _promedio(tiempos_reales)/60 #segundos a min
    tiempo_est = _promedio([t.tiempo_estimado for _, t in filas])
    dif_est = _promedio([t.dificultad_estimada for _, t in filas])
    dif_real = _promedio([h.dificultad_real for h, _ in filas])

    base = dict(
        id_categoria=id_categoria,
        categoria=nombre,
        total_tareas=len(filas),
        tiempo_estimado_prom=round(tiempo_est, 1),
        tiempo_real_prom=round(tiempo_real, 1),
        dificultad_estimada_prom=round(dif_est, 1),
        dificultad_real_prom=round(dif_real, 1) if dif_real is not None else None,
    )

    if len(filas) < MIN_TAREAS_CATEGORIA:
        return RendimientoCategoriaSchema(**base, estado="insuficiente", recomendacion="sin_datos")

    eficiente = tiempo_real <= tiempo_est * 1.10 and (dif_real is None or dif_real <= dif_est)

    # Mejora de tiempo: mitad más reciente vs. mitad anterior de la muestra
    mitad = len(tiempos_reales) // 2
    recientes = _promedio(tiempos_reales[:mitad])
    anteriores = _promedio(tiempos_reales[mitad:])
    mejora, variacion = None, None
    if recientes is not None and anteriores:
        variacion = (recientes - anteriores) / anteriores
        if variacion <= -UMBRAL_MEJORA:
            mejora = "mejora"
        elif variacion >= UMBRAL_MEJORA:
            mejora = "empeora"
        else:
            mejora = "estable"

    if eficiente and mejora != "empeora":
        recomendacion = "subir"
    elif not eficiente and mejora != "mejora":
        recomendacion = "bajar"
    else:
        recomendacion = "mantener"

    return RendimientoCategoriaSchema(
        **base,
        estado="eficiente" if eficiente else "deficiente",
        mejora_tiempo=mejora,
        variacion_tiempo_pct=round(variacion * 100, 1) if variacion is not None else None,
        recomendacion=recomendacion,
    )


def obtener_resumen_estadisticas(db: Session, id_usuario: int) -> ResumenEstadisticasResponse:
    filas = estadisticas_repository.obtener_ultimas_por_categoria(db, id_usuario, MUESTRA_POR_CATEGORIA)

    por_categoria = defaultdict(list)
    ids={}
    for historial, tarea, categoria in filas:
        por_categoria[categoria.nombre_categoria].append((historial, tarea))
        ids[categoria.nombre_categoria]=categoria.id_categoria

    categorias = [_evaluar_categoria(nombre, ids[nombre], f) for nombre, f in por_categoria.items()]
    categorias.sort(key=lambda c: (ORDEN_ESTADO[c.estado], c.categoria))

    return ResumenEstadisticasResponse(
        meta_semanal=_meta_semanal(db, id_usuario),
        categorias=categorias,
    )

def obtener_tareas_categoria(db:Session, id_categoria:int, id_usuario:int)->TareasCategoriaResponse:
    categoria=db.get(Categoria, id_categoria)
    if not categoria:
        raise HTTPException(status_code=404, detail="Categoria no encontrada")

    filas=estadisticas_repository.obtener_tareas_categoria(db, id_usuario, id_categoria, MUESTRA_POR_CATEGORIA)
    sesiones=estadisticas_repository.obtener_sesiones_de_tareas(db, id_usuario,[t.id_tarea for _, t in filas])
    por_tarea=defaultdict(list)
    for s in sesiones:
        por_tarea[s.id_tarea].append(SesionTareaSchema(
            inicio=s.fecha_inicio, fin=s.fecha_fin, duracion_min=round((s.duracion or 0)/60,1),
        ))

    tareas=[]
    for h,t in filas:
        real_min=h.tiempo_real /60 #segundoa a min
        eficiente=real_min<=t.tiempo_estimado * 1.10 and(
            h.dificultad_real is None or h.dificultad_real<=t.dificultad_estimada
        )
        tareas.append(TareaCategoriaSchema(
            id_tarea=t.id_tarea,
            nombre=t.nombre,
            fecha_entrega=t.fecha_entrega, 
            fecha_completado=h.fechahora_fin,
            con_retraso=h.fechahora_fin>t.fecha_entrega,
            tiempo_estimado=round(t.tiempo_estimado, 1),
            tiempo_real=round(real_min, 1),
            dificultad_estimada=t.dificultad_estimada,
            dificultad_real=h.dificultad_real,
            estado="eficiente" if eficiente else "deficiente",
            sesiones=por_tarea.get(t.id_tarea,[]),
        ))
    return TareasCategoriaResponse(id_categoria=id_categoria, categoria=categoria.nombre_categoria, tareas=tareas)