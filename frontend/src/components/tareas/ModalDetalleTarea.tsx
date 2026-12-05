import { ModalOverlay } from "../ui/ModalOverlay";
import type { TareaBackend } from "../../services/tareas";
import { adjuntosHabilitados } from "../../config/featureFlags";
import { SeccionAdjuntosTarea } from "./SeccionAdjuntosTarea";
import { formatearMinutos } from "../../utils/tiempo";

interface ModalDetalleTareaProps {
  tarea: TareaBackend;
  nombreCategoria: (id: number) => string;
  formatearFecha: (iso: string) => string;
  onCerrar: () => void;
}

export const ModalDetalleTarea = ({
  tarea,
  nombreCategoria,
  formatearFecha,
  onCerrar,
}: ModalDetalleTareaProps) => (
  <ModalOverlay className="pixel-modal-overlay" label={tarea.nombre} onDismiss={onCerrar}>
    <div className="pixel-modal-content">
      <div className="pixel-panel">
        <div className="pixel-panel-header">
          <h2 className="pixel-panel-title">{tarea.nombre}</h2>
          <button type="button" className="pixel-link-descartar" onClick={onCerrar}>
            × Cerrar
          </button>
        </div>
        <p><strong>Categoría:</strong> {nombreCategoria(tarea.id_categoria)}</p>
        <p><strong>Estado:</strong> {tarea.estado}</p>
        <p><strong>Fecha de entrega:</strong> {formatearFecha(tarea.fecha_entrega)}</p>
        <p><strong>Dificultad:</strong> Nivel {tarea.dificultad_estimada}</p>
        <p><strong>Tiempo estimado:</strong> {formatearMinutos(tarea.tiempo_estimado)}</p>
        <p><strong>Descripción:</strong> {tarea.descripcion || "Sin descripción"}</p>

        {adjuntosHabilitados() && (
          <SeccionAdjuntosTarea idTarea={tarea.id_tarea} modo="lectura" />
        )}
      </div>
    </div>
  </ModalOverlay>
);
