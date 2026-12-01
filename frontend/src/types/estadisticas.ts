// src/types/estadisticas.ts

export type EstadoCategoria='eficiente'|'deficiente'|'insuficiente';
export type MejoraTiempo='mejora'|'estable'|'empeora';
export type RecomendacionDificultad='subir'|'mantener'|'bajar'|'sin_datos';

export interface IntegranteProgreso{
  id_usuario:number;
  completado:boolean;
}

export interface TareaProgreso{
  id_tarea:number;
  nombre:string;
  integrantes:IntegranteProgreso[];
}

export interface ProgresoGrupo{
  id_usuario:number;
  total_tareas:number;
  tareas_completadas:number;
  tareas:TareaProgreso[];
}

export interface MetaSemanal {
  porcentaje: number;
  completadas: number;
  total: number;
  tendencia: string;
}


export interface RendimientoCategoria{
  completadas_con_retraso?:number;
  vencidas_sin_completar: number;
  categoria:string;
  total_tareas:number;
  tiempo_estimado_prom:number;
  tiempo_real_prom:number;
  dificultad_estimada_prom:number;
  dificultad_real_prom:number|null;
  estado:EstadoCategoria;
  mejora_tiempo:MejoraTiempo|null;
  variacion_tiempo_pct:number|null;
  recomendacion:RecomendacionDificultad;
}

export interface ResumenEstadisticas {
  meta_semanal: MetaSemanal;
  categorias:RendimientoCategoria[];
}