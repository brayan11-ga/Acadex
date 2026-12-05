# Ruta: backend/app/repositories/historial_tarea_repository.py
from datetime import datetime
from typing import List, Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session
from sqlalchemy.sql import Subquery

from app.models.historial_tarea import HistorialTarea
from app.models.tarea import Tarea


def ultimas_finalizaciones_individuales(
    id_usuario: int, *, id_categoria: int | None = None, con_tiempo: bool = False
) -> Subquery:
    """Selecciona una finalización por tarea propia que sigue completada."""
    consulta = (
        select(
            HistorialTarea.id_historial,
            HistorialTarea.fechahora_fin,
            Tarea.id_tarea,
            Tarea.id_categoria,
            func.row_number().over(
                partition_by=Tarea.id_tarea,
                order_by=(HistorialTarea.fechahora_fin.desc(), HistorialTarea.id_historial.desc()),
            ).label("orden"),
        )
        .join(Tarea, Tarea.id_tarea == HistorialTarea.id_tarea)
        .where(
            HistorialTarea.id_usuario == id_usuario,
            HistorialTarea.id_grupo.is_(None),
            Tarea.id_usuario == id_usuario,
            Tarea.id_grupo.is_(None),
            func.lower(Tarea.estado) == "completada",
        )
    )
    if id_categoria is not None:
        consulta = consulta.where(Tarea.id_categoria == id_categoria)
    if con_tiempo:
        consulta = consulta.where(HistorialTarea.tiempo_real > 0)

    ranking = consulta.subquery()
    return select(
        ranking.c.id_historial, ranking.c.fechahora_fin, ranking.c.id_tarea, ranking.c.id_categoria,
    ).where(ranking.c.orden == 1).subquery()


def obtener_fila(
    db: Session, id_usuario: int, id_tarea: int
) -> Optional[HistorialTarea]:
    """Devuelve la fila de historial de un usuario en una tarea (o None)."""
    return (
        db.query(HistorialTarea)
        .filter(
            HistorialTarea.id_usuario == id_usuario,
            HistorialTarea.id_tarea == id_tarea,
        )
        .order_by(HistorialTarea.id_historial)
        .first()
    )


def obtener_filas(db: Session, id_tarea: int) -> List[HistorialTarea]:
    """Devuelve todas las filas de historial de una tarea."""
    return (
        db.query(HistorialTarea)
        .filter(HistorialTarea.id_tarea == id_tarea)
        .order_by(HistorialTarea.id_historial)
        .all()
    )


def eliminar_por_tarea(db: Session, id_tarea: int) -> int:
    """Borra todo el historial de una tarea (C4b) y devuelve cuántas filas quitó.

    No hace commit: la reapertura y este borrado deben confirmarse juntos en
    una sola transacción desde el service.
    """
    filas = (
        db.query(HistorialTarea)
        .filter(HistorialTarea.id_tarea == id_tarea)
        .all()
    )
    for fila in filas:
        db.delete(fila)
    db.flush()
    return len(filas)


def eliminar_por_usuario_y_tarea(
    db: Session, id_tarea: int, id_usuario: int
) -> int:
    """Borra todo el historial del usuario en una tarea (C4c), sin commit."""
    filas = (
        db.query(HistorialTarea)
        .filter(
            HistorialTarea.id_tarea == id_tarea,
            HistorialTarea.id_usuario == id_usuario,
        )
        .all()
    )
    for fila in filas:
        db.delete(fila)
    db.flush()
    return len(filas)


def obtener_usuarios_completados(db: Session, id_tarea: int) -> set[int]:
    """IDs de usuarios que ya tienen al menos una fila de historial en la tarea."""
    filas = (
        db.query(HistorialTarea.id_usuario)
        .filter(HistorialTarea.id_tarea == id_tarea)
        .distinct()
        .all()
    )
    return {id_usuario for (id_usuario,) in filas}


def usuario_ya_completo(db: Session, id_tarea: int, id_usuario: int) -> bool:
    """True si ese usuario ya registró su parte en la tarea."""
    return obtener_fila(db, id_usuario, id_tarea) is not None


def upsert(
    db: Session,
    id_tarea: int,
    id_usuario: int,
    id_grupo: Optional[int],
    dificultad_real: int,
    tiempo_real: float,
    commit: bool = False,
) -> HistorialTarea:
    """Crea o actualiza la fila de historial del usuario en la tarea.

    La tabla no tiene una restricción única (id_usuario, id_tarea), así que se
    deduplica a mano: sobrevive la fila más antigua y las demás se eliminan.
    """
    filas = (
        db.query(HistorialTarea)
        .filter(
            HistorialTarea.id_usuario == id_usuario,
            HistorialTarea.id_tarea == id_tarea,
        )
        .order_by(HistorialTarea.id_historial)
        .all()
    )

    if filas:
        fila = filas[0]
        fila.fechahora_fin = datetime.now()
        fila.tiempo_real = tiempo_real
        fila.dificultad_real = dificultad_real
        if id_grupo is not None:
            fila.id_grupo = id_grupo
        for duplicado in filas[1:]:
            db.delete(duplicado)
    else:
        fila = HistorialTarea(
            id_tarea=id_tarea,
            id_usuario=id_usuario,
            id_grupo=id_grupo,
            fechahora_fin=datetime.now(),
            tiempo_real=tiempo_real,
            dificultad_real=dificultad_real,
        )
        db.add(fila)

    db.flush()
    if commit:
        db.commit()
        db.refresh(fila)
    return fila
