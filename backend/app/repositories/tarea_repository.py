# app/repositories/tarea_repository.py
from datetime import date, datetime, timedelta
from app.core.fechas_tarea import ahora_entrega
from typing import List, Optional
from sqlalchemy import and_, case, func, or_, select
from sqlalchemy.orm import Session
from app.models.tarea import Tarea
from app.models.integrante import Integrante
from app.schemas.tarea import TareaCreate, TareaUpdate

def crear_tarea(
    db: Session,
    datos: TareaCreate,
    commit: bool = True,
    *,
    max_archivos: int | None = None,
) -> Tarea:
    valores = datos.model_dump()
    if max_archivos is not None:
        valores["max_archivos"] = max_archivos
    nueva_tarea = Tarea(**valores)
    db.add(nueva_tarea)
    db.flush()
    if commit:
        db.commit()
        db.refresh(nueva_tarea)
    return nueva_tarea

def obtener_tarea_por_id(db: Session, id_tarea: int) -> Optional[Tarea]:
    return db.query(Tarea).filter(Tarea.id_tarea == id_tarea).first()

def obtener_todas_las_tareas(db: Session) -> List[Tarea]:
    return db.query(Tarea).all()

def obtener_tareas_visibles_para_usuario(
    db: Session, id_usuario: int, *, ahora: datetime | None = None
) -> List[Tarea]:
    grupos_usuario = select(Integrante.id_grupo).where(Integrante.id_usuario == id_usuario)
    return (
        db.query(Tarea)
        .filter(or_(Tarea.id_usuario==id_usuario, Tarea.id_grupo.in_(grupos_usuario)))
        .order_by(*orden_por_prioridad(ahora))
        .all()
    )

def actualizar_tarea(
    db: Session, tarea: Tarea, datos: TareaUpdate, commit: bool = True
) -> Tarea:
    cambios = datos.model_dump(exclude_unset=True)
    for campo, valor in cambios.items():
        setattr(tarea, campo, valor)
    db.flush()
    if commit:
        db.commit()
        db.refresh(tarea)
    return tarea

def eliminar_tarea(db: Session, tarea: Tarea) -> None:
    db.delete(tarea)
    db.commit()

def obtener_tareas_por_rango(
    db: Session,
    fecha_inicio: date,
    fecha_fin: date,
    id_usuario: int,
    id_grupo: Optional[int] = None,
    *,
    ahora: datetime | None = None,
) -> List[Tarea]:
    query = db.query(Tarea).filter(
        Tarea.fecha_entrega >= fecha_inicio,
        Tarea.fecha_entrega < fecha_fin + timedelta(days=1),
    )
    if id_grupo is not None:
        query = query.filter(Tarea.id_grupo == id_grupo)
    else:
        grupos_usuario = select(Integrante.id_grupo).where(Integrante.id_usuario == id_usuario)
        query = query.filter(
            or_(Tarea.id_usuario == id_usuario, Tarea.id_grupo.in_(grupos_usuario))
        )
    return query.order_by(*orden_por_prioridad(ahora)).all()

def obtener_tareas_por_grupo(
    db: Session, id_grupo: int, *, ahora: datetime | None = None
) -> List[Tarea]:
    return db.query(Tarea).filter(Tarea.id_grupo == id_grupo).order_by(*orden_por_prioridad(ahora)).all()

def orden_por_prioridad(ahora: datetime | None = None):
    referencia = ahora_entrega() if ahora is None else ahora
    completada = func.lower(Tarea.estado) == "completada"
    vencida = and_(~completada, Tarea.fecha_entrega <= referencia)
    vigente = and_(~completada, ~vencida)
    return (
        case((completada, 2), (vencida, 1), else_=0),
        case((vencida, Tarea.fecha_entrega)).desc().nulls_last(),
        case((vigente, Tarea.prioridad)).desc().nulls_last(),
        Tarea.fecha_entrega.asc(),
        Tarea.prioridad.desc().nulls_last(),
        Tarea.dificultad_estimada.desc(),
        Tarea.id_tarea.asc(),
    )
