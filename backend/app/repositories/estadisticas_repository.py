# Ruta: backend/app/repositories/estadisticas_repository.py
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.models.tarea import Tarea
from app.models.historial_tarea import HistorialTarea
from app.models.categoria import Categoria
from app.models.sesion_cronometro import SesionCronometro

class EstadisticasRepository:
    def obtener_historial_rango(self, db:Session, id_usuario: int, fecha_inicio: datetime, fecha_fin: datetime):
        return db.query(HistorialTarea, Tarea, Categoria)\
            .join(Tarea, HistorialTarea.id_tarea == Tarea.id_tarea)\
            .join(Categoria, Tarea.id_categoria == Categoria.id_categoria)\
            .filter(
                HistorialTarea.id_usuario == id_usuario,
                HistorialTarea.fechahora_fin >= fecha_inicio,
                HistorialTarea.fechahora_fin <= fecha_fin,
                HistorialTarea.id_grupo.is_(None),
            ).all()

    def contar_tareas_esperadas_rango(self, db:Session, id_usuario:int , fecha_inicio:datetime, fecha_fin:datetime):
        return db.query(Tarea)\
        .filter(
            Tarea.id_usuario==id_usuario,
            Tarea.fecha_entrega>=fecha_inicio,
            Tarea.fecha_entrega<=fecha_fin
        ).count()

    def obtener_tareas_categoria(self, db: Session, id_usuario: int, id_categoria: int, limite: int):
        posicion = func.row_number().over(
            partition_by=HistorialTarea.id_tarea,
            order_by=(HistorialTarea.fechahora_fin.desc(), HistorialTarea.id_historial.desc()),
        ).label("posicion")

        ranking = (
            select(HistorialTarea.id_historial.label("id_historial"), posicion)
            .join(Tarea, Tarea.id_tarea == HistorialTarea.id_tarea)
            .where(
                HistorialTarea.id_usuario == id_usuario,
                HistorialTarea.id_grupo.is_(None),
                HistorialTarea.tiempo_real.is_not(None),
                Tarea.id_categoria == id_categoria,
            )
            .subquery()
        )

        consulta = (
            select(HistorialTarea, Tarea)
            .join(ranking, ranking.c.id_historial == HistorialTarea.id_historial)
            .join(Tarea, Tarea.id_tarea == HistorialTarea.id_tarea)
            .where(ranking.c.posicion == 1)
            .order_by(HistorialTarea.fechahora_fin.desc())
            .limit(limite)
        )
        return db.execute(consulta).all()
    
    def obtener_sesiones_de_tareas(self, db:Session, id_usuario:int, ids_tarea:list[int]):
        if not ids_tarea:
            return []
        return(
            db.query(SesionCronometro)
            .filter(
                SesionCronometro.id_usuario==id_usuario,
                SesionCronometro.id_tarea.in_(ids_tarea),
                SesionCronometro.fecha_fin.is_not(None),
            )
            .order_by(SesionCronometro.fecha_inicio)
            .all()
        )
    
    def contar_tareas_semana(self,db:Session, id_usuario:int, fecha_inicio:datetime, fecha_fin:datetime):
        total, completadas=db.query(
            func.count(Tarea.id_tarea),
            func.count(Tarea.id_tarea).filter(Tarea.estado=="completada"),
        ).filter(
            Tarea.id_usuario==id_usuario,
            Tarea.fecha_entrega>=fecha_inicio,
            Tarea.fecha_entrega<fecha_fin,
        ).one()
        return total, completadas
        
    def obtener_ultimas_por_categoria(self,db:Session,id_usuario:int,limite:int):
        pos_tarea=func.row_number().over(
            partition_by=HistorialTarea.id_tarea,
            order_by=(HistorialTarea.fechahora_fin.desc(), HistorialTarea.id_historial.desc()),
        ).label("pos_tarea")

        por_tarea=(
            select(
                HistorialTarea.id_historial.label("id_historial"),
                HistorialTarea.fechahora_fin.label("fechahora_fin"),
                Tarea.id_categoria.label("id_categoria"),
                pos_tarea,
            )
            .join(Tarea, Tarea.id_tarea==HistorialTarea.id_tarea)
            .where(
                HistorialTarea.id_usuario==id_usuario,
                HistorialTarea.id_grupo.is_(None),
                HistorialTarea.tiempo_real.is_not(None),
            )
            .subquery()
        )

        posicion=func.row_number().over(
            partition_by=por_tarea.c.id_categoria,
            order_by=(por_tarea.c.fechahora_fin.desc(),por_tarea.c.id_historial.desc()),
        ).label("posicion")

        ranking=(
            select(por_tarea.c.id_historial.label("id_historial"),posicion)
            .where(por_tarea.c.pos_tarea==1)
            .subquery()
        )
        
        consulta=(
            select(HistorialTarea,Tarea, Categoria)
            .join(ranking,ranking.c.id_historial==HistorialTarea.id_historial)
            .join(Tarea,Tarea.id_tarea==HistorialTarea.id_tarea)
            .join(Categoria,Categoria.id_categoria==Tarea.id_categoria)
            .where(ranking.c.posicion<=limite)
            .order_by(Categoria.nombre_categoria,HistorialTarea.fechahora_fin.desc())
            )
        return db.execute(consulta).all()

estadisticas_repository=EstadisticasRepository()