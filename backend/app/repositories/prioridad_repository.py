# prioridad_repositorio
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.historial_tarea import HistorialTarea
from app.models.tarea import Tarea
from app.repositories.historial_tarea_repository import ultimas_finalizaciones_individuales


def _alcance_tarea(id_usuario, id_grupo):
    if id_grupo is not None:
        return [Tarea.id_grupo == id_grupo]
    return [Tarea.id_usuario == id_usuario, Tarea.id_grupo.is_(None)]


def obtener_historial(db: Session, id_categoria, id_usuario, id_grupo, limite: int = 10) -> list[dict]:
    if id_grupo is not None:
        return _historial_grupal(db, id_categoria, id_grupo, limite)

    historial = ultimas_finalizaciones_individuales(id_usuario, id_categoria=id_categoria, con_tiempo=True)
    filas = (
        db.query(Tarea.tiempo_estimado, Tarea.dificultad_estimada, HistorialTarea.tiempo_real, HistorialTarea.dificultad_real)
        .join(HistorialTarea, HistorialTarea.id_tarea == Tarea.id_tarea)
        .join(historial, historial.c.id_historial == HistorialTarea.id_historial)
        .order_by(historial.c.fechahora_fin.desc(), historial.c.id_historial.desc())
        .limit(limite)
        .all()
    )
    return [fila._asdict() for fila in filas]


def _historial_grupal(db: Session, id_categoria, id_grupo, limite: int) -> list[dict]:
    ultimo_fin = func.max(HistorialTarea.fechahora_fin)
    filas = (
        db.query(
            Tarea.tiempo_estimado,
            Tarea.dificultad_estimada,
            func.avg(HistorialTarea.tiempo_real).label("tiempo_real"),
            func.avg(HistorialTarea.dificultad_real).label("dificultad_real"),
        )
        .join(Tarea, Tarea.id_tarea == HistorialTarea.id_tarea)
        .filter(
            Tarea.id_categoria == id_categoria,
            HistorialTarea.tiempo_real > 0,
            HistorialTarea.id_grupo == id_grupo,
            Tarea.id_grupo == id_grupo,
            func.lower(Tarea.estado) == "completada",
        )
        .group_by(Tarea.id_tarea, Tarea.tiempo_estimado, Tarea.dificultad_estimada)
        .order_by(ultimo_fin.desc(), Tarea.id_tarea.desc())
        .limit(limite)
        .all()
    )
    return [fila._asdict() for fila in filas]


def obtener_pendientes(db: Session, id_categoria, id_usuario, id_grupo) -> list[Tarea]:
    return db.query(Tarea).filter(
        Tarea.id_categoria == id_categoria,
        func.lower(Tarea.estado) != "completada",
        *_alcance_tarea(id_usuario, id_grupo),
    ).all()
