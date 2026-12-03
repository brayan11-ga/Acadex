from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.dependencies.db import get_db
# Asegúrate de importar tu dependencia real de autenticación (ajusta la ruta según tu estructura)
from app.dependencies.auth import get_usuario_actual
from app.services.estadisticas_service import obtener_resumen_estadisticas, obtener_progreso_grupo as progreso_del_grupo_service, obtener_tareas_categoria as tareas_categoria_service
from app.schemas.estadisticas_schema import ResumenEstadisticasResponse, ProgresoGrupoResponse, TareasCategoriaResponse

router = APIRouter(prefix="/estadisticas", tags=["Estadísticas Dashboard"])

@router.get("/resumen", response_model=ResumenEstadisticasResponse)
def obtener_resumen_dashboard(
    db: Session = Depends(get_db),
    usuario_actual = Depends(get_usuario_actual)  # <-- Se coloca aquí dentro como parámetro de la función
):
    return obtener_resumen_estadisticas(db, usuario_actual.id_usuario)
    
@router.get("/grupos/{id_grupo}/progreso", response_model=ProgresoGrupoResponse)
def obtener_progreso_del_grupo(
    id_grupo:int,
    db:Session=Depends(get_db),
    usuario_actual=Depends(get_usuario_actual),
):
    return progreso_del_grupo_service(db, id_grupo, usuario_actual.id_usuario)

@router.get("/categorias/{id_categoria}/tareas", response_model=TareasCategoriaResponse)
def tareas_de_categoria(
    id_categoria: int,
    db: Session = Depends(get_db),
    usuario_actual=Depends(get_usuario_actual),
):
    return tareas_categoria_service(db, id_categoria, usuario_actual.id_usuario)