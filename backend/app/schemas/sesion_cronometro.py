# Ruta: backend/app/schemas/sesion_cronometro.py
from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict


# Datos para iniciar una sesión de cronómetro (entrada del endpoint).
class SesionCronometroCreate(BaseModel):
    id_usuario: int
    id_tarea: int


# Una sesión tal como se devuelve al frontend. Va ANTES de las clases
# que la usan, porque Python necesita conocerla primero.
class SesionCronometroOut(BaseModel):
    id_sesion: int
    fecha_inicio: datetime
    fecha_fin: Optional[datetime] = None
    duracion: Optional[float] = None
    id_usuario: int
    id_tarea: int

    model_config = ConfigDict(from_attributes=True)


# Estado del cronómetro (activa, aviso, pausada, cerrada) con su sesión.
class SesionCronometroEstado(BaseModel):
    estado: Literal["activa", "aviso", "pausada_automaticamente", "cerrada"]
    limite_segundos: int
    segundos_gracia_restantes: Optional[int] = None
    sesion: SesionCronometroOut


# Resumen del cronómetro de una tarea: tiempo acumulado, el de la
# sesión actual y la sesión abierta, si existe.
class CronometroTareaOut(BaseModel):
    segundos_acumulados: int
    segundos_sesion_actual: int = 0
    limite_segundos: int
    sesion: Optional[SesionCronometroOut] = None