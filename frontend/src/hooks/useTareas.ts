// src/hooks/useTareas.ts
import { useState, useEffect } from "react";
import { obtenerEstadisticas } from "../services/estadisticasService";
import type { RendimientoCategoria } from "../types/estadisticas";
import {
  listarTareas,
  obtenerTarea,
  eliminarTarea,
  actualizarTarea,
  type TareaBackend,
} from "../services/tareas";
import { listarCategorias, type Categoria } from "../services/categorias";
import { useModoVista } from "./useModoVista";


export const useTareas = (refreshKey: number) => {
  const [tareas, setTareas] = useState<TareaBackend[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carga, setCarga] = useState({ clave: refreshKey, pendiente: true });
  const cargando = carga.pendiente;
  const [error, setError] = useState<string | null>(null);
  const [tareaDetalle, setTareaDetalle] = useState<TareaBackend | null>(null);
  const [tareaAEliminar, setTareaAEliminar] = useState<number | null>(null);
  
  // Estados de vista y filtros
  // Estados de vista y filtros
  const [rendimiento, setRendimiento] = useState<RendimientoCategoria[]>([]);
  const [filtroActivo, setFiltroActivo] = useState<string>("todas");
  const [modoVista, setModoVista] = useModoVista("acadex:vista-tareas");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const [paginacionAnterior, setPaginacionAnterior] = useState({
    filtro: filtroActivo,
    cantidad: tareas.length,
    modo: modoVista,
  });
  const categoriasPorPagina = modoVista === "cuadricula" ? 6 : 3;

  if (!Object.is(carga.clave, refreshKey)) {
    setCarga({ clave: refreshKey, pendiente: true });
  }

  // Carga inicial de datos
  useEffect(() => {
    let activo = true;
    Promise.all([
      listarTareas(),
      listarCategorias(),
      obtenerEstadisticas().catch(() => null),
    ])
      .then(([datosTareas, datosCategorias, datosEstadisticas]) => {
        if (!activo) return;
        setTareas(datosTareas);
        setCategorias(datosCategorias);
        setRendimiento(datosEstadisticas?.categorias ?? []);
        setError(null);
      })
      .catch(() => {
        if (activo) setError("No se pudieron cargar las tareas");
      })
      .finally(() => {
        if (activo) setCarga({ clave: refreshKey, pendiente: false });
      });

    return () => {
      activo = false;
    };
  }, [refreshKey]);
  
  // Reiniciar paginación al cambiar filtros
  if (
    paginacionAnterior.filtro !== filtroActivo ||
    paginacionAnterior.cantidad !== tareas.length ||
    paginacionAnterior.modo !== modoVista
  ) {
    setPaginacionAnterior({ filtro: filtroActivo, cantidad: tareas.length, modo: modoVista });
    setPaginaActual(1);
  }

  // Utilidades y cálculos
  const nombreCategoria = (id: number) =>
    categorias.find((c) => c.id_categoria === id)?.nombre_categoria ?? "Sin categoría";

  const formatearFecha = (iso: string) =>
    new Date(iso).toLocaleString("es-CO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const esVencida = (t:TareaBackend) => t.estado !== "Completada" && t.vencida;
  
  const tareasVencidas = tareas.filter(esVencida).length;
  const tareasPendientes =tareas.filter((t)=>t.estado !=="Completada" && !t.vencida).length;

  const tareasFiltradas = tareas.filter((tarea) => {
    if (filtroActivo === "alta") return tarea.dificultad_estimada >= 4;
    if (filtroActivo === "activas") return tarea.estado !== "Completada";
    if (filtroActivo === "vencidas") return esVencida(tarea);
    if (filtroActivo === "completadas") return tarea.estado === "Completada";
    return true;
  });

  const gruposFiltrados = Array.from(
    tareasFiltradas.reduce((mapa, tarea)=>{
      const lista=mapa.get(tarea.id_categoria)??[];
      lista.push(tarea);
      mapa.set(tarea.id_categoria, lista);
      return mapa;
    }, new Map<number, TareaBackend[]>())
  )
  .map(([idCategoria, tareasGrupo]) => {
  const nombre = nombreCategoria(idCategoria);
  return {
    idCategoria,
    nombre,
    tareas: tareasGrupo,
    rendimiento: rendimiento.find((r) => r.categoria === nombre) ?? null,
  };
})
  .sort((a, b)=>a.nombre.localeCompare(b.nombre,"es"));

  const inicio = (paginaActual-1) * categoriasPorPagina;
  const gruposPaginados = gruposFiltrados.slice(inicio, inicio + categoriasPorPagina);
  const totalPaginas = Math.ceil(gruposFiltrados.length / categoriasPorPagina);

  // Acciones (Handlers)
  const solicitarEliminar = (id: number) => {
  setTareaAEliminar(id); // Esto abrirá el modal
};

const confirmarEliminar = async () => {
  if (tareaAEliminar === null) return;
  try {
    await eliminarTarea(tareaAEliminar);
    setTareas((actuales) => actuales.filter((t) => t.id_tarea !== tareaAEliminar));
    setTareaAEliminar(null); // Cierra el modal tras el éxito
  } catch (error) {
    setError(error instanceof Error ? error.message : "No se pudo eliminar la tarea");
    setTareaAEliminar(null); // Cierra el modal aunque falle
  }
};

const cancelarEliminar = () => {
  setTareaAEliminar(null); // Solo cierra el modal
};

  const [tareaVencidaPorCompletar, setTareaVencidaPorCompletar]=useState<TareaBackend | null>(null);

  const aplicarCambioEstado =async(tarea:TareaBackend) =>{
    const nuevoEstado= tarea.estado ==="Completada"?"Pendiente": "Completada";
    try{
      const tareaActualizada = await actualizarTarea(tarea.id_tarea, {estado:nuevoEstado});
      setTareas((actuales)=> actuales.map((t)=>(t.id_tarea === tarea.id_tarea ? tareaActualizada: t)));
    } catch{
      setError("No se pudo actualizar el estado de la tarea")
    }
  };

  const manejarCambiarEstado = async (tarea: TareaBackend) => {
    if (esVencida(tarea)){
      setTareaVencidaPorCompletar(tarea);
    return; 
    }
    await aplicarCambioEstado(tarea);
  };

  const confirmarCompletarVencida = async()=>{
    if (!tareaVencidaPorCompletar) return;
    const tarea = tareaVencidaPorCompletar;
    setTareaVencidaPorCompletar(null);
    await aplicarCambioEstado(tarea);
  };

  const cancelarCompletarVencida =()=> setTareaVencidaPorCompletar(null);

  const manejarVerDetalles = async (id: number) => {
    try {
      const tarea = await obtenerTarea(id);
      setTareaDetalle(tarea);
    } catch {
      setError("No se pudieron cargar los detalles");
    }
  };

  return {
    
    cargando, error, tareaDetalle, setTareaDetalle,
    filtroActivo, setFiltroActivo, modoVista, setModoVista,
    paginaActual, setPaginaActual, totalPaginas, gruposPaginados, gruposFiltrados, tareasPendientes,
    totalTareas: tareas.length,
    totalTareasFiltradas: tareasFiltradas.length,
    nombreCategoria, formatearFecha, manejarCambiarEstado, manejarVerDetalles,
    tareasVencidas, tareaVencidaPorCompletar, confirmarCompletarVencida, cancelarCompletarVencida,
    tareaAEliminar, solicitarEliminar, confirmarEliminar, cancelarEliminar
  };
};
