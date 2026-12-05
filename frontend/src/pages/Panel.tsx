// src/pages/Panel.tsx
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/hooks';
import { fetchPanelData } from '../store/panelSlice';
import type { AppLayoutContext } from '../types/AppLayoutContext';
import { listarTareas, actualizarTarea, obtenerTarea, type TareaBackend } from '../services/tareas';
import { listarCategorias, type Categoria } from '../services/categorias';
import { ModalConfirmacion } from '../components/layout/ModalConfirmacion';
import { ModalDetalleTarea } from '../components/tareas/ModalDetalleTarea';
import { PanelTareasVencidas } from '../components/panel/PanelTareasVencidas';
import { PanelHero } from '../components/panel/PanelHero';
import { PanelTareasRecientes } from '../components/panel/PanelTareasRecientes';
import { PanelLoadingSkeleton } from '../components/skeletons/LoadingSkeletons';
import { diaEntrega, formatearEntrega as formatearFecha } from '../utils/fechaEntrega';
import '../styles/contenido-tareas.css';
import '../styles/Panel.css';

export const Panel = () => {
  const dispatch = useAppDispatch();
  const { data: datos, error } = useAppSelector((state) => state.panel);
  const { nombreUsuario, abrirModalGlobal, refreshKey } = useOutletContext<AppLayoutContext>();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [tareas, setTareas]= useState<TareaBackend[]>([]);
  const [categorias, setCategorias]= useState<Categoria[]>([]);
  const [tareaDetalle, setTareaDetalle]= useState<TareaBackend | null>(null);
  const [tareaVencida, setTareaVencida]= useState<TareaBackend | null>(null);

  const cargarTareas =()=>
    Promise.all([listarTareas(), listarCategorias()])
      .then(([lista, cats])=>{
        setCategorias(cats);
        setTareas(lista.filter((t)=>t.id_usuario !== null && t.estado.toLowerCase() !== 'completada'));
      })
      .catch(()=> setTareas([]));

  useEffect(() => {
    dispatch(fetchPanelData());
    void cargarTareas();
  }, [dispatch, refreshKey]);

  const manejarCompletarTarea = async (idTarea: number) => {
    try {
      setErrorAccion(null);
      // Actualizamos el estado en el backend a "Completada"
      await actualizarTarea(idTarea, { estado: "Completada" });
      dispatch(fetchPanelData());
      void cargarTareas();
    } catch {
      setErrorAccion("No se pudo completar la tarea desde el panel.");
    }
  };

  const confirmarCompletarVencida=async()=>{
    if (!tareaVencida) return;
    const id = tareaVencida.id_tarea;
    setTareaVencida(null);
    await manejarCompletarTarea(id);
  };

  const nombreCategoria =(id:number)=>
    categorias.find((e)=> e.id_categoria === id)?.nombre_categoria ?? 'Sin categoria';

  if (!datos && !error) {
    return <PanelLoadingSkeleton />;
  }

  if (error && !datos) {
    return (
      <div className="panel-contenedor">
        <section className="empty-state" role="alert">
          <h1 className="empty-state__title">No pudimos cargar tu panel</h1>
          <p className="empty-state__description">Revisa tu conexión e inténtalo de nuevo.</p>
          <button
            type="button"
            className="empty-state__action"
            onClick={() => void dispatch(fetchPanelData())}
          >
            Reintentar
          </button>
        </section>
      </div>
    );
  }

  const tareaPrioritaria = datos?.tareaPrioritaria;
  const vencidas = tareas.filter((t)=>t.vencida);
  const proximas=tareas
    .filter((t)=>!t.vencida && t.id_tarea !== tareaPrioritaria?.id)
    .slice(0, 5)

  const resume=(()=>{
    const diaHoy = diaEntrega(new Date().toISOString());
    const finSemana = new Date(`${diaHoy}T00:00:00Z`);
    finSemana.setUTCDate(finSemana.getUTCDate() + 7);
    const diaSemana = finSemana.toISOString().slice(0, 10);
    let hoy =0;
    let semana =0;
    for (const t of tareas){
      if (t.vencida) continue;
      const entrega = diaEntrega(t.fecha_entrega);
      if (entrega === diaHoy) hoy++;
      else if (entrega <= diaSemana) semana++;
    }
    return {vencidas:vencidas.length, hoy, semana, pendientes:tareas.length};
  })();

  const saludo = nombreUsuario
    ? '¡Te damos la bienvenida a Acadex, ' + nombreUsuario + '!'
    : '¡Te damos la bienvenida a Acadex!';

  return (
    <div className="panel-contenedor">
      <section className="panel-header-titulos">
        <h1 className="pixel-title-main">{saludo}</h1>
        <p className="pixel-subtitle">Aquí tienes un resumen para organizar tu estudio.</p>
      </section>

      {errorAccion && <p className="pixel-error">{errorAccion}</p>}

      <PanelHero 
        tareaPrioritaria={tareaPrioritaria} 
        resumen={resume} 
        onCompletarTarea={manejarCompletarTarea} 
      />

      <PanelTareasRecientes
      tareas={proximas}
      nombreCategoria={nombreCategoria}
      formatearFecha={formatearFecha}
      onVerDetalles={(id) =>
        void obtenerTarea(id)
          .then(setTareaDetalle)
          .catch(() => setErrorAccion('No se pudieron cargar los detalles.'))
      }
      onCompletar={(t)=>void manejarCompletarTarea(t.id_tarea)}
      onCrearTarea={abrirModalGlobal} 
      />
      <PanelTareasVencidas
      tareas={vencidas}
      nombreCategoria={nombreCategoria}
      formatearFecha={formatearFecha}
      onVerDetalles={(id) =>
        void obtenerTarea(id)
          .then(setTareaDetalle)
          .catch(() => setErrorAccion('No se pudieron cargar los detalles.'))
      }
      onSeleccionar={setTareaVencida}
      />
      {tareaDetalle && (
        <ModalDetalleTarea
          tarea={tareaDetalle}
          nombreCategoria={nombreCategoria}
          formatearFecha={formatearFecha}
          onCerrar={() => setTareaDetalle(null)}
        />
      )}

      <ModalConfirmacion
        isOpen={tareaVencida !== null}
        title="Esta tarea venció"
        message="La fecha de entrega ya pasó. ¿Quieres marcarla como completada de todas formas? Se registrará como entregada con retraso."
        onConfirm={confirmarCompletarVencida}
        onCancel={() => setTareaVencida(null)}
      />
    </div>
  );
};
export default Panel;
