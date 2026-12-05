# app/services/panel_service.py
from sqlalchemy.orm import Session
from datetime import datetime
from app.core.fechas_tarea import ahora_entrega
from app.repositories.panel_repository import panel_repository
from app.services import prioridad_service
from app.schemas.panel_schema import DatosPanelResponse, TareaPanelSchema, ProgresoDiarioSchema, DiaProgresoSchema
from app.models.tarea import Tarea

class PanelService:
    def _formatear_fecha(self, fecha: datetime, ahora: datetime) -> str:
        """Da formato amigable a la fecha de vencimiento."""
        if not fecha:
            return ""
        
        hoy = ahora.date()
        fecha_tarea = fecha.date()
        delta = (fecha_tarea - hoy).days
        
        hora = fecha.strftime('%H:%M')
        
        if delta == 0:
            return f"Hoy, {hora}"
        elif delta == 1:
            return f"Mañana, {hora}"
        elif delta < 0:
            return f"Vencida (Hace {abs(delta)} días)"
        
        return f"{fecha.strftime('%d/%m/%Y')} {hora}"

    def obtener_datos_panel(self, db: Session, id_usuario: int) -> DatosPanelResponse:
        ahora = ahora_entrega()
        vigentes = panel_repository.obtener_tareas_vigentes(db, id_usuario, ahora=ahora)
        prioridad_service.recalcular_visibles(db, [tarea for tarea, _ in vigentes], ahora=ahora)
        db.flush()
        tarjetas = [
            TareaPanelSchema(
                id=tarea.id_tarea,
                titulo=tarea.nombre,
                descripcion=tarea.descripcion,
                estado=tarea.estado,
                fechaVencimiento=self._formatear_fecha(tarea.fecha_entrega, ahora),
                etiqueta=categoria.upper(),
            )
            for tarea, categoria in panel_repository.obtener_tareas_vigentes(db, id_usuario, limite=4, ahora=ahora)
        ]

        # 3. Procesar el Progreso Diario y Totales reales de la BD
        historial = panel_repository.obtener_historial_semana(db, id_usuario)
        pendientes = panel_repository.contar_tareas_pendientes(db, id_usuario)
        
        # Consultamos el total absoluto de tareas que tiene este usuario en la BD
        total_tareas_db = db.query(Tarea).filter(Tarea.id_usuario == id_usuario).count()
        
        # Las tareas completadas totales son el total general menos las pendientes actuales
        completadas_total = total_tareas_db - pendientes
        if completadas_total < 0:
            completadas_total = 0

        total_tareas = total_tareas_db

        # Mapear los días de la semana (0=LUN, 1=MAR, ..., 6=DOM)
        nombres_dias = ["LUN", "MAR", "MIE", "JUE", "VIE", "SAB", "DOM"]
        conteo_dias = {i: 0 for i in range(7)}
        
        # Cada registro en el historial cuenta para el día de la semana en que se finalizó
        for registro in historial:
            if registro.fechahora_fin:
                conteo_dias[registro.fechahora_fin.weekday()] += 1

        hoy_weekday = datetime.now().weekday()
        dias_progreso = []
        
        # Generar la lista para el frontend limitando a la semana de lunes a domingo
        for i in range(7):
            dias_progreso.append(DiaProgresoSchema(
                dia=nombres_dias[i],
                cantidad=conteo_dias[i],
                actual=(i == hoy_weekday)
            ))

        progreso = ProgresoDiarioSchema(
            completadas=completadas_total,
            total=total_tareas,
            dias=dias_progreso
        )

        # Retornar el objeto consolidado final
        return DatosPanelResponse(
            tareaPrioritaria=tarjetas[0] if tarjetas else None,
            progreso=progreso,
            proximasTareas=tarjetas[1:]
        )

panel_service = PanelService()