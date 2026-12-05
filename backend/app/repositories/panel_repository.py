# app/repositories/panel_repository.py
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.core.fechas_tarea import ahora_entrega
from app.models.tarea import Tarea
from app.repositories.tarea_repository import orden_por_prioridad
from app.models.categoria import Categoria
from app.models.historial_tarea import HistorialTarea

class PanelRepository:
    def obtener_tareas_vigentes(
        self, db: Session, id_usuario: int, limite: int | None = None, *, ahora: datetime | None = None
    ):
        referencia = ahora_entrega() if ahora is None else ahora
        return (
            db.query(Tarea, Categoria.nombre_categoria)
            .join(Categoria, Tarea.id_categoria == Categoria.id_categoria)
            .filter(
                Tarea.id_usuario == id_usuario,
                func.lower(Tarea.estado) != "completada",
                Tarea.fecha_entrega > referencia,
            )
            .order_by(*orden_por_prioridad(referencia))
            .limit(limite)
            .all()
        )

    def obtener_historial_semana(self, db: Session, id_usuario: int):
        """
        Obtiene las tareas completadas en los últimos 7 días para armar el gráfico.
        """
        hace_una_semana = datetime.now() - timedelta(days=7)
        return db.query(HistorialTarea)\
            .filter(HistorialTarea.id_usuario == id_usuario, HistorialTarea.fechahora_fin >= hace_una_semana)\
            .all()

    def contar_tareas_pendientes(self, db: Session, id_usuario: int):
        """
        Cuenta cuántas tareas le faltan al usuario por completar en total.
        """
        return db.query(Tarea)\
            .filter(
                Tarea.id_usuario == id_usuario, 
                func.lower(Tarea.estado) != 'completada'  # <-- Y aquí también
            )\
            .count()

panel_repository = PanelRepository()