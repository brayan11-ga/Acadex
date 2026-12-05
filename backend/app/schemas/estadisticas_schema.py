# app/schemas/estadisticas_schema.py
from datetime import datetime
from pydantic import BaseModel, Field
from typing import List, Optional, Literal

# 1. Bloque: Meta Semanal (Weekly Goal)
class MetaSemanalSchema(BaseModel):
    porcentaje: int | None  # Ej: 82
    completadas: int       # Ej: 41
    total: int             # Ej: 50
    tendencia: str | None  # Comparación con la semana anterior.

class RendimientoCategoriaSchema(BaseModel):
    id_categoria:int
    categoria:str
    total_tareas:int
    tiempo_estimado_prom:float = 0
    tiempo_real_prom:float = 0
    dificultad_estimada_prom:float = 0
    dificultad_real_prom:Optional[float]=None
    diferencia_dificultad: float | None = None
    completadas_con_retraso: int = 0
    vencidas_sin_completar: int = 0
    serie_tiempos_min: list[float] = Field(default_factory=list)
    estado:Literal["eficiente","deficiente","insuficiente"]
    mejora_tiempo:Optional[Literal["mejora","estable","empeora"]]=None
    variacion_tiempo_pct: Optional[float]=None
    recomendacion:Literal["subir","mantener","bajar","sin_datos"]

class ResumenEstadisticasResponse(BaseModel):
    meta_semanal: MetaSemanalSchema
    categorias:list[RendimientoCategoriaSchema]

class IntegranteProgresoSchema(BaseModel):
    id_usuario:int
    completado:bool

class TareaProgresoSchema(BaseModel):
    id_tarea:int
    nombre:str
    integrantes:List[IntegranteProgresoSchema]
    fecha_entrega: datetime
    vencida: bool

class ProgresoGrupoResponse(BaseModel):
    id_grupo:int
    total_tareas:int
    tareas_completadas:int
    tareas_vencidas: int
    tareas:list[TareaProgresoSchema]

class SesionTareaSchema(BaseModel):
    inicio: datetime
    fin: Optional[datetime] = None
    duracion_min: float

class TareaCategoriaSchema(BaseModel):
    id_tarea: int
    nombre: str
    fecha_entrega: datetime
    fecha_completado: datetime
    con_retraso: bool
    tiempo_estimado: float          # min
    tiempo_real: float              # min
    dificultad_estimada: int
    dificultad_real: Optional[int] = None
    estado: Literal["eficiente", "deficiente"]
    sesiones: list[SesionTareaSchema]

class TareasCategoriaResponse(BaseModel):
    id_categoria: int
    categoria: str
    tareas: list[TareaCategoriaSchema]