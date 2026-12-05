from datetime import datetime
from typing import Annotated, List, Optional

from pydantic import (
    AfterValidator, BaseModel, BeforeValidator, ConfigDict, Field, StringConstraints,
    computed_field, field_serializer, field_validator, model_validator,
)

from app.core.fechas_tarea import ahora_entrega, con_zona_entrega, fecha_entrega_local
from app.config.settings import (
    MAX_ARCHIVOS_POR_TAREA,
    MAX_ARCHIVOS_POR_TAREA_DEFECTO,
)

def _fecha_iso(valor):
    if isinstance(valor, datetime) or (
        isinstance(valor, str) and len(valor) >= 16 and valor[10] in "Tt "
    ):
        return valor
    raise ValueError("Indica la fecha y hora de entrega.")


def _entero(valor):
    if isinstance(valor, bool):
        raise ValueError("Introduce un número entero.")
    return valor


def error_campo(campo: str, mensaje: str) -> list[dict]:
    return [{"loc": ["body", campo], "msg": mensaje, "type": "value_error"}]


NombreTarea = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
DescripcionTarea = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
FechaTarea = Annotated[datetime, BeforeValidator(_fecha_iso), AfterValidator(fecha_entrega_local)]
DificultadTarea = Annotated[int, BeforeValidator(_entero), Field(ge=1, le=5)]
# El máximo refleja el tipo integer de PostgreSQL.
MinutosTarea = Annotated[int, BeforeValidator(_entero), Field(gt=0, le=2147483647)]
CategoriaTarea = Annotated[int, BeforeValidator(_entero), Field(gt=0, le=2147483647)]


class TareaBase(BaseModel):
    nombre: str
    descripcion: Optional[str] = None
    fecha_entrega: datetime
    dificultad_estimada: int = Field(..., ge=1, le=5)
    tiempo_estimado: int = Field(..., gt=0)
    prioridad: Optional[int] = None
    id_categoria: int

class TareaPropuestaIA(BaseModel):
    titulo: NombreTarea | None = None
    descripcion: DescripcionTarea | None = None
    dificultad_estimada: DificultadTarea | None = None
    tiempo_estimado: MinutosTarea | None = None
    id_categoria: int | None = None

    @field_validator("titulo", "descripcion", mode="before")
    @classmethod
    def texto_ausente(cls, valor):
        return None if isinstance(valor, str) and not valor.strip() else valor


class TareaCreate(TareaBase):
    nombre: NombreTarea
    descripcion: DescripcionTarea
    fecha_entrega: FechaTarea
    dificultad_estimada: DificultadTarea
    tiempo_estimado: MinutosTarea
    id_categoria: CategoriaTarea
    id_usuario: Optional[int] = None
    id_grupo: Optional[int] = None

    @model_validator(mode="after")
    def validar_owner(self):
        if self.id_usuario is not None and self.id_grupo is not None:
            raise ValueError(
                "La tarea no puede pertenecer a un usuario y a un grupo al mismo tiempo"
            )
        return self

class TareaUpdate(BaseModel):
    nombre: NombreTarea | None = None
    descripcion: DescripcionTarea | None = None
    fecha_entrega: FechaTarea | None = None
    estado: Optional[str] = None
    dificultad_estimada: DificultadTarea | None = None
    tiempo_estimado: MinutosTarea | None = None
    prioridad: Optional[int] = None
    id_categoria: CategoriaTarea | None = None
    max_archivos: Optional[int] = Field(default=None, ge=1)

    @field_validator(
        "nombre", "descripcion", "fecha_entrega", "dificultad_estimada", "tiempo_estimado", "id_categoria"
    )
    @classmethod
    def campo_presente(cls, valor):
        if valor is None:
            raise ValueError("Este campo es obligatorio.")
        return valor


class TareaResponse(TareaBase):
    id_tarea: int
    estado: str
    tiempo_acumulado: float
    cronometro_activo: bool
    id_usuario: Optional[int] = None
    id_grupo: Optional[int] = None
    max_archivos: int
    total_archivos: int = 0

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("fecha_entrega")
    def serializar_entrega(self, fecha: datetime) -> datetime:
        return con_zona_entrega(fecha)

    @computed_field
    @property
    def vencida(self)-> bool:
        if (self.estado or"").lower()=="completada":
            return False
        return fecha_entrega_local(self.fecha_entrega) <= ahora_entrega()

class TareaGrupalCreate(BaseModel):
    nombre: NombreTarea
    descripcion: DescripcionTarea
    fecha_entrega: FechaTarea
    dificultad_estimada: DificultadTarea
    tiempo_estimado: MinutosTarea
    id_categoria: CategoriaTarea
    ids_usuarios: List[int] = Field(default_factory=list)
    max_archivos: int = Field(
        default=MAX_ARCHIVOS_POR_TAREA_DEFECTO, ge=1, le=MAX_ARCHIVOS_POR_TAREA
    )

class CompletarTareaRequest(BaseModel):
    dificultad_real: int = Field(..., ge=1, le=5)

class ReasignarAsignadosRequest(BaseModel):
    # La lista es el conjunto completo nuevo; el service valida vacía/repetidos
    # para devolver 400 con el mensaje de negocio, no 422.
    ids_usuarios: List[int] = Field(default_factory=list)

class IntegranteAsignadoResponse(BaseModel):
    id_usuario: int
    correo_electronico: str
    completado: bool = False

    model_config = ConfigDict(from_attributes=True)