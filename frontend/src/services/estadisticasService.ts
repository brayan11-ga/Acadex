// src/services/estadisticasService.ts
import { apiFetch } from './api';
import type { ResumenEstadisticas, ProgresoGrupo, TareasCategoria } from '../types/estadisticas';

export const obtenerProgresoGrupo=(idGrupo:number,):Promise<ProgresoGrupo>=>
  apiFetch<ProgresoGrupo>(`/estadisticas/grupos/${idGrupo}/progreso`);

export const obtenerTareasCategoria = (idCategoria: number): Promise<TareasCategoria> =>
  apiFetch<TareasCategoria>(`/estadisticas/categorias/${idCategoria}/tareas`);

export const obtenerEstadisticas = async (): Promise<ResumenEstadisticas> => {
  try {
    // Llamamos a la ruta relativa; apiFetch se encarga de la BASE_URL y del token JWT
    return await apiFetch<ResumenEstadisticas>('/estadisticas/resumen');
  } catch (error) {
    console.error("Error al obtener las estadísticas del dashboard:", error);
    throw error;
  }
};