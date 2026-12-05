// src/types/estadisticas.ts

export type EstadoCategoria='eficiente'|'deficiente'|'insuficiente';
export type MejoraTiempo='mejora'|'estable'|'empeora';
export type RecomendacionDificultad='subir'|'mantener'|'bajar'|'sin_datos';
export interface SesionTarea{inicio:string, fin:string | null; duracion_min:number;}

export interface IntegranteProgreso{
  id_usuario:number;
  completado:boolean;
}

export interface TareaProgreso{
  id_tarea:number;
  nombre:string;
  fecha_entrega:string;
  vencida:boolean;
  integrantes:IntegranteProgreso[];
}

export interface ProgresoGrupo{
  id_grupo:number;          // antes id_usuario; el backend envía id_grupo
  total_tareas:number;
  tareas_completadas:number;
  tareas_vencidas:number;
  tareas:TareaProgreso[];
}

export interface MetaSemanal {
  porcentaje: number | null;
  completadas: number;
  total: number;
  tendencia: string | null;
}


export interface RendimientoCategoria{
  id_categoria:number;
  completadas_con_retraso?:number;
  vencidas_sin_completar?: number;
  categoria:string;
  total_tareas:number;
  tiempo_estimado_prom:number;
  tiempo_real_prom:number;
  dificultad_estimada_prom:number;
  dificultad_real_prom:number|null;
  estado:EstadoCategoria;
  mejora_tiempo:MejoraTiempo|null;
  variacion_tiempo_pct:number|null;
  serie_tiempos_min?:number[];
  recomendacion:RecomendacionDificultad;
}

export interface ResumenEstadisticas {
  meta_semanal: MetaSemanal;
  categorias:RendimientoCategoria[];
}

export interface TareasCategoria {
  id_categoria: number;
  categoria: string;
  tareas: TareaCategoria[];
}
export interface TareaCategoria{
  id_tarea: number;
  nombre: string;
  fecha_entrega: string;
  fecha_completado: string;
  con_retraso: boolean;
  tiempo_estimado: number;
  tiempo_real: number;
  dificultad_estimada: number;
  dificultad_real: number | null;
  estado: 'eficiente' | 'deficiente';
  sesiones: SesionTarea[];
}

export interface TareaCategoria{id_categoria:number; categoria:string; tareas:TareaCategoria[];}