# estadisticas_service.py
from fastapi import HTTPException
from app.models.categoria import Categoria
from collections import Counter, defaultdict
from datetime import UTC, datetime, time, timedelta
from math import fsum
from statistics import mean
from sqlalchemy.orm import Session
from app.core.fechas_tarea import ahora_entrega, con_zona_entrega
from app.models.historial_tarea import HistorialTarea
from app.models.tarea import Tarea
from app.repositories import notificacion_repository, perfil_repository
from app.services.dificultad_service import calcular_dificultad_real
from app.repositories.estadisticas_repository import estadisticas_repository
from app.schemas.estadisticas_schema import SesionTareaSchema, TareaCategoriaSchema, TareasCategoriaResponse
from app.schemas.estadisticas_schema import (IntegranteProgresoSchema, RendimientoCategoriaSchema, MetaSemanalSchema, ResumenEstadisticasResponse, TareaProgresoSchema, ProgresoGrupoResponse)

MUESTRA_POR_CATEGORIA = 10
MIN_TAREAS_CATEGORIA = 3
ORDEN_ESTADO = {"deficiente": 0, "eficiente": 1, "insuficiente": 2}

def _campo(obj, nombre):
    return obj[nombre] if isinstance(obj, dict) else getattr(obj, nombre)

def obtener_progreso_grupo(db: Session, id_grupo: int, id_usuario: int) -> ProgresoGrupoResponse:
    from app.services import tarea_service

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

def _meta_semanal(db: Session, id_usuario: int, ahora: datetime) -> MetaSemanalSchema:
    inicio = datetime.combine(ahora.date() - timedelta(days=ahora.weekday()), time.min)
    semana = timedelta(days=7)
    total, completadas = estadisticas_repository.contar_tareas_semana(db, id_usuario, inicio, inicio + semana)
    if not total:
        return MetaSemanalSchema(porcentaje=None, completadas=0, total=0, tendencia=None)

    total_anterior, completadas_anteriores = estadisticas_repository.contar_tareas_semana(
        db, id_usuario, inicio - semana, inicio
    )
    tendencia = None
    if total_anterior:
        diferencia = completadas * total_anterior - completadas_anteriores * total
        if diferencia > 0:
            tendencia = "Subió frente a la semana anterior."
        elif diferencia < 0:
            tendencia = "Bajó frente a la semana anterior."
        else:
            tendencia = "Se mantuvo frente a la semana anterior."
    return MetaSemanalSchema(
        porcentaje=completadas * 100 // total,
        completadas=completadas,
        total=total,
        tendencia=tendencia,
    )


def _dificultad_real(historial: HistorialTarea, tarea: Tarea) -> int:
    if historial.dificultad_real is not None:
        return historial.dificultad_real
    return calcular_dificultad_real(tarea.dificultad_estimada, tarea.tiempo_estimado, historial.tiempo_real)


def _eficiente(real_segundos: float, estimado_minutos: int, dificultad_real: int, estimada: int) -> bool:
    return real_segundos <= estimado_minutos * 66 and dificultad_real <= estimada  # 60 s/min × 110 %


def _evaluar_categoria(nombre: str, id_categoria: int, filas: list) -> RendimientoCategoriaSchema:
    cantidad = len(filas)
    base = dict(id_categoria=id_categoria, categoria=nombre, total_tareas=cantidad)
    if cantidad < MIN_TAREAS_CATEGORIA:
        return RendimientoCategoriaSchema(**base, estado="insuficiente", recomendacion="sin_datos")

    # Las filas vienen de la finalización más reciente a la más antigua.
    tiempos = [historial.tiempo_real for historial, _ in filas]
    estimado_minutos = sum(tarea.tiempo_estimado for _, tarea in filas)
    real_segundos = fsum(tiempos)
    dificultad_estimada = sum(tarea.dificultad_estimada for _, tarea in filas)
    dificultad_real = sum(_dificultad_real(historial, tarea) for historial, tarea in filas)
    eficiente = _eficiente(real_segundos, estimado_minutos, dificultad_real, dificultad_estimada)

    mitad = cantidad // 2
    recientes, anteriores = mean(tiempos[:mitad]), mean(tiempos[mitad:])
    variacion = (recientes - anteriores) / anteriores
    if variacion < 0:
        mejora = "mejora"
    elif variacion > 0:
        mejora = "empeora"
    else:
        mejora = "estable"

    if not eficiente:
        recomendacion = "bajar"
    elif mejora == "mejora":
        recomendacion = "subir"
    else:
        recomendacion = "mantener"

    return RendimientoCategoriaSchema(
        **base,
        tiempo_estimado_prom=round(estimado_minutos / cantidad, 1),
        tiempo_real_prom=round(real_segundos / cantidad / 60, 1),
        dificultad_estimada_prom=round(dificultad_estimada / cantidad, 1),
        dificultad_real_prom=round(dificultad_real / cantidad, 1),
        diferencia_dificultad=round((dificultad_real - dificultad_estimada) / cantidad, 1),
        estado="eficiente" if eficiente else "deficiente",
        mejora_tiempo=mejora,
        variacion_tiempo_pct=round(variacion * 100, 1),
        serie_tiempos_min=[round(segundos / 60, 2) for segundos in reversed(tiempos)],
        recomendacion=recomendacion,
    )


def _fecha_historial_local(fecha: datetime) -> datetime:
    # El cronómetro y las finalizaciones se registran en UTC. La entrega usa hora de Colombia.
    instante = fecha.replace(tzinfo=UTC) if fecha.tzinfo is None else fecha
    return con_zona_entrega(instante)


def _con_retraso(entrega: datetime, finalizacion: datetime) -> bool:
    return _fecha_historial_local(finalizacion) > con_zona_entrega(entrega)


def obtener_resumen_estadisticas(db: Session, id_usuario: int) -> ResumenEstadisticasResponse:
    ahora = ahora_entrega()
    por_categoria = defaultdict(list)
    for historial, tarea in estadisticas_repository.obtener_ultimas_por_categoria(db, id_usuario, MUESTRA_POR_CATEGORIA):
        por_categoria[tarea.id_categoria].append((historial, tarea))

    retrasos = Counter(
        id_categoria
        for id_categoria, entrega, fin in estadisticas_repository.obtener_fechas_de_finalizacion(db, id_usuario)
        if _con_retraso(entrega, fin)
    )
    categorias = []
    for id_categoria, nombre, vencidas in estadisticas_repository.contar_vencidas_por_categoria(db, id_usuario, ahora):
        resultado = _evaluar_categoria(nombre, id_categoria, por_categoria[id_categoria])
        resultado.completadas_con_retraso = retrasos[id_categoria]
        resultado.vencidas_sin_completar = vencidas
        categorias.append(resultado)
    categorias.sort(key=lambda categoria: (ORDEN_ESTADO[categoria.estado], categoria.categoria))

    return ResumenEstadisticasResponse(meta_semanal=_meta_semanal(db, id_usuario, ahora), categorias=categorias)


def avisar_cambio_dificultad(db: Session, id_usuario: int, id_categoria: int) -> None:
    # El bloqueo serializa la consulta y la inserción de avisos de un mismo perfil.
    perfil = perfil_repository.get_perfil_by_usuario(db, id_usuario, bloquear=True)
    if perfil is None or not perfil.notif_activas:
        return

    categoria = db.get(Categoria, id_categoria)
    filas = estadisticas_repository.obtener_tareas_categoria(db, id_usuario, id_categoria, MUESTRA_POR_CATEGORIA)
    resultado = _evaluar_categoria(categoria.nombre_categoria, id_categoria, filas)
    diferencia = resultado.diferencia_dificultad
    if not diferencia:
        return

    tipo = f"dificultad_categoria:{id_categoria}:{diferencia:+.1f}"
    if notificacion_repository.existe_notificacion_tipo(db, id_usuario, tipo):
        return

    puntos = f"{abs(diferencia):.1f}".replace(".", ",").removesuffix(",0")
    signo = "+" if diferencia > 0 else "−"
    unidad = "punto" if abs(diferencia) == 1 else "puntos"
    notificacion_repository.crear_notificacion(
        db,
        titulo="Dificultad por categoría",
        detalles=f"{resultado.categoria}: {signo}{puntos} {unidad} frente a la dificultad estimada.",
        tipo=tipo,
        id_usuario=id_usuario,
        commit=False,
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
        dificultad = _dificultad_real(h, t)
        eficiente = _eficiente(h.tiempo_real, t.tiempo_estimado, dificultad, t.dificultad_estimada)
        tareas.append(TareaCategoriaSchema(
            id_tarea=t.id_tarea,
            nombre=t.nombre,
            fecha_entrega=con_zona_entrega(t.fecha_entrega),
            fecha_completado=_fecha_historial_local(h.fechahora_fin),
            con_retraso=_con_retraso(t.fecha_entrega, h.fechahora_fin),
            tiempo_estimado=round(t.tiempo_estimado, 1),
            tiempo_real=round(h.tiempo_real / 60, 1),
            dificultad_estimada=t.dificultad_estimada,
            dificultad_real=dificultad,
            estado="eficiente" if eficiente else "deficiente",
            sesiones=por_tarea.get(t.id_tarea,[]),
        ))
    return TareasCategoriaResponse(id_categoria=id_categoria, categoria=categoria.nombre_categoria, tareas=tareas)