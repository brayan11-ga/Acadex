// Ruta: frontend/src/services/tareas.ts
import { apiFetch, apiFetchBlob } from "./api";

export interface TareaBackend {
  id_tarea: number;
  nombre: string;
  descripcion: string | null;
  fecha_entrega: string;
  estado: string;
  vencida:boolean;
  dificultad_estimada: number;
  tiempo_estimado: number;
  prioridad: number | null;
  id_categoria: number;
  id_usuario: number | null;
  id_grupo: number | null;
  max_archivos: number;
  total_archivos: number;
  cronometro_activo: boolean;
  tiempo_acumulado: number;
}

export interface NuevaTareaPayload {
  nombre: string;
  descripcion: string;
  fecha_entrega: string;
  dificultad_estimada: number;
  tiempo_estimado: number;
  id_categoria: number;
  id_usuario?: number;
}

export interface ActualizarTareaPayload {
  nombre?: string;
  descripcion?: string;
  fecha_entrega?: string;
  dificultad_estimada?: number;
  tiempo_estimado?: number;
  id_categoria?: number;
  max_archivos?: number;
  estado?: string;
}

export function listarTareas(): Promise<TareaBackend[]> {
  return apiFetch<TareaBackend[]>("/tareas/");
}

export function obtenerTarea(idTarea: number): Promise<TareaBackend> {
  return apiFetch<TareaBackend>(`/tareas/${idTarea}`);
}

// Mapeo corregido a 'desde' y 'hasta' para cumplir con los requerimientos de FastAPI
export function obtenerTareasCalendario(
  fechaInicio: string,
  fechaFin: string
): Promise<TareaBackend[]> {
  return apiFetch<TareaBackend[]>(
    `/tareas/calendario?desde=${fechaInicio}&hasta=${fechaFin}`
  );
}

export function crearTarea(datos: NuevaTareaPayload): Promise<TareaBackend> {
  return apiFetch<TareaBackend>("/tareas/", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function crearTareaConPdf(datos: NuevaTareaPayload, archivo: File): Promise<TareaBackend> {
  const formData = new FormData();
  formData.append("datos", JSON.stringify(datos));
  formData.append("archivo", archivo);
  return apiFetch<TareaBackend>("/tareas/con-pdf", {
    method: "POST",
    body: formData,
  });
}

export function actualizarTarea(
  idTarea: number,
  datos: ActualizarTareaPayload
): Promise<TareaBackend> {
  return apiFetch<TareaBackend>(`/tareas/${idTarea}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
}

export function completarParteTarea(
  idTarea: number,
  dificultadReal: number
): Promise<TareaBackend> {
  return apiFetch<TareaBackend>(`/tareas/${idTarea}/completar`, {
    method: "POST",
    body: JSON.stringify({ dificultad_real: dificultadReal }),
  });
}

export function reabrirTarea(idTarea: number): Promise<TareaBackend> {
  return apiFetch<TareaBackend>(`/tareas/${idTarea}/reabrir`, {
    method: "POST",
  });
}

export function eliminarTarea(idTarea: number): Promise<void> {
  return apiFetch<void>(`/tareas/${idTarea}`, {
    method: "DELETE",
  });
}

// frontend/src/services/tareas.ts

// Esta interfaz coincide con lo que Pydantic nos devuelve
export interface TareaPropuestaIA {
  titulo: string | null;
  descripcion: string | null;
  dificultad_estimada: number | null;
  tiempo_estimado: number | null;
  id_categoria: number | null;
}

export async function analizarDocumentoIA(archivo: File): Promise<TareaPropuestaIA> {
  const formData = new FormData();
  formData.append("archivo", archivo);

  // Usamos apiFetch. Como pasamos formData, se manejarán los headers correctamente
  return apiFetch<TareaPropuestaIA>("/tareas/analizar-documento", {
    method: "POST",
    body: formData,
  });
}

export interface ArchivoTarea {
  id_archivo: number;
  nombre: string;
  tamano: number | null;
  tipo: "PDF" | "DOCX" | "JPG" | "PNG";
  fecha_adjuncion: string;
  id_tarea: number;
  puede_eliminar: boolean;
}

export function listarArchivosTarea(idTarea: number): Promise<ArchivoTarea[]> {
  return apiFetch<ArchivoTarea[]>(`/tareas/${idTarea}/archivos`);
}

export function subirArchivoTarea(idTarea: number, archivo: File): Promise<ArchivoTarea> {
  const formData = new FormData();
  formData.append("archivo", archivo);
  return apiFetch<ArchivoTarea>(`/tareas/${idTarea}/archivos`, {
    method: "POST",
    body: formData,
  });
}

export function descargarArchivoTarea(idTarea: number, idArchivo: number): Promise<Blob> {
  return apiFetchBlob(`/tareas/${idTarea}/archivos/${idArchivo}`);
}

export function eliminarArchivoTarea(idTarea: number, idArchivo: number): Promise<void> {
  return apiFetch<void>(`/tareas/${idTarea}/archivos/${idArchivo}`, {
    method: "DELETE",
  });
}

export interface TareaGrupalCreatePayload {
  nombre: string;
  descripcion?: string | null;
  fecha_entrega: string;
  dificultad_estimada: number;
  tiempo_estimado: number;
  id_categoria: number;
  ids_usuarios: number[];
}

export interface IntegranteAsignadoBackend {
  id_usuario: number;
  correo_electronico: string;
  completado: boolean;
}

export function listarTareasDeGrupo(idGrupo: number): Promise<TareaBackend[]> {
  return apiFetch<TareaBackend[]>(`/tareas/grupos/${idGrupo}`);
}

export function crearTareaGrupal(
  idGrupo: number,
  datos: TareaGrupalCreatePayload,
): Promise<TareaBackend> {
  return apiFetch<TareaBackend>(`/tareas/grupos/${idGrupo}`, {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function listarAsignadosTarea(idTarea: number): Promise<IntegranteAsignadoBackend[]> {
  return apiFetch<IntegranteAsignadoBackend[]>(`/tareas/${idTarea}/asignados`);
}

export function reasignarAsignadosTarea(
  idTarea: number,
  idsUsuarios: number[],
): Promise<TareaBackend> {
  return apiFetch<TareaBackend>(`/tareas/${idTarea}/asignados`, {
    method: "PUT",
    body: JSON.stringify({ ids_usuarios: idsUsuarios }),
  });
}

export function listarTareasAsignadasMias(): Promise<TareaBackend[]> {
  return apiFetch<TareaBackend[]>("/tareas/asignadas/mias");
}
