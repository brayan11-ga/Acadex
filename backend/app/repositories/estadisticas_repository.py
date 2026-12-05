# Ruta: backend/app/repositories/estadisticas_repository.py
from datetime import datetime

from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.models.categoria import Categoria
from app.models.historial_tarea import HistorialTarea
from app.models.sesion_cronometro import SesionCronometro
from app.models.tarea import Tarea
from app.repositories.historial_tarea_repository import ultimas_finalizaciones_individuales


class EstadisticasRepository:
    def obtener_historial_rango(self, db: Session, id_usuario: int, fecha_inicio: datetime, fecha_fin: datetime):
        return (
            db.query(HistorialTarea, Tarea, Categoria)
            .join(Tarea, HistorialTarea.id_tarea == Tarea.id_tarea)
            .join(Categoria, Tarea.id_categoria == Categoria.id_categoria)
            .filter(
                HistorialTarea.id_usuario == id_usuario,
                HistorialTarea.fechahora_fin >= fecha_inicio,
                HistorialTarea.fechahora_fin <= fecha_fin,
                HistorialTarea.id_grupo.is_(None),
            )
            .all()
        )

    def contar_tareas_esperadas_rango(self, db: Session, id_usuario: int, fecha_inicio: datetime, fecha_fin: datetime):
        return (
            db.query(Tarea)
            .filter(
                Tarea.id_usuario == id_usuario,
                Tarea.fecha_entrega >= fecha_inicio,
                Tarea.fecha_entrega <= fecha_fin,
            )
            .count()
        )

    def obtener_tareas_categoria(self, db: Session, id_usuario: int, id_categoria: int, limite: int):
        historial = ultimas_finalizaciones_individuales(id_usuario, id_categoria=id_categoria, con_tiempo=True)
        consulta = (
            select(HistorialTarea, Tarea)
            .join(historial, historial.c.id_historial == HistorialTarea.id_historial)
            .join(Tarea, Tarea.id_tarea == HistorialTarea.id_tarea)
            .order_by(historial.c.fechahora_fin.desc(), historial.c.id_historial.desc())
            .limit(limite)
        )
        return db.execute(consulta).all()

    def obtener_sesiones_de_tareas(self, db: Session, id_usuario: int, ids_tarea: list[int]):
        if not ids_tarea:
            return []
        return (
            db.query(SesionCronometro)
            .filter(
                SesionCronometro.id_usuario == id_usuario,
                SesionCronometro.id_tarea.in_(ids_tarea),
                SesionCronometro.fecha_fin.is_not(None),
            )
            .order_by(SesionCronometro.fecha_inicio)
            .all()
        )

    def contar_tareas_semana(self, db: Session, id_usuario: int, fecha_inicio: datetime, fecha_fin: datetime):
        return db.execute(
            select(
                func.count(Tarea.id_tarea),
                func.count(Tarea.id_tarea).filter(func.lower(Tarea.estado) == "completada"),
            ).where(
                Tarea.id_usuario == id_usuario,
                Tarea.id_grupo.is_(None),
                Tarea.fecha_entrega >= fecha_inicio,
                Tarea.fecha_entrega < fecha_fin,
            )
        ).one()

    def contar_vencidas_por_categoria(self, db: Session, id_usuario: int, ahora: datetime):
        vencida = and_(func.lower(Tarea.estado) != "completada", Tarea.fecha_entrega <= ahora)
        return db.execute(
            select(
                Categoria.id_categoria,
                Categoria.nombre_categoria,
                func.count(Tarea.id_tarea).filter(vencida),
            )
            .join(Tarea, Tarea.id_categoria == Categoria.id_categoria)
            .where(Tarea.id_usuario == id_usuario, Tarea.id_grupo.is_(None))
            .group_by(Categoria.id_categoria, Categoria.nombre_categoria)
        ).all()

    def obtener_fechas_de_finalizacion(self, db: Session, id_usuario: int):
        historial = ultimas_finalizaciones_individuales(id_usuario)
        return db.execute(
            select(historial.c.id_categoria, Tarea.fecha_entrega, historial.c.fechahora_fin)
            .join(Tarea, Tarea.id_tarea == historial.c.id_tarea)
        ).yield_per(250)

    def obtener_ultimas_por_categoria(self, db: Session, id_usuario: int, limite: int):
        historial = ultimas_finalizaciones_individuales(id_usuario, con_tiempo=True)
        posicion = func.row_number().over(
            partition_by=historial.c.id_categoria,
            order_by=(historial.c.fechahora_fin.desc(), historial.c.id_historial.desc()),
        ).label("posicion")
        ranking = select(historial.c.id_historial, posicion).subquery()
        consulta = (
            select(HistorialTarea, Tarea)
            .join(ranking, ranking.c.id_historial == HistorialTarea.id_historial)
            .join(Tarea, Tarea.id_tarea == HistorialTarea.id_tarea)
            .where(ranking.c.posicion <= limite)
            .order_by(Tarea.id_categoria, ranking.c.posicion)
        )
        return db.execute(consulta).all()


estadisticas_repository = EstadisticasRepository()
