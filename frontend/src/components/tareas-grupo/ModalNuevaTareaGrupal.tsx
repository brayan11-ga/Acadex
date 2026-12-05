// Ruta: frontend/src/components/tareas-grupo/ModalNuevaTareaGrupal.tsx
import { ModalOverlay } from "../ui/ModalOverlay";
import { useRef, useState } from "react";
import FormularioNuevaTarea from "../tareas/FormularioNuevaTarea";
import type { IntegranteAsignable } from "../../types/tareaGrupo";
import "../../styles/tareas-grupo.css";

const FORM_ID = "formulario-tarea-grupal-modal";

interface ModalNuevaTareaGrupalProps {
  idGrupo: number;
  integrantes: IntegranteAsignable[];
  usuarioActualId: number | null;
  onCerrar: () => void;
  onCreada: () => void;
}

export default function ModalNuevaTareaGrupal({
  idGrupo,
  integrantes,
  usuarioActualId,
  onCerrar,
  onCreada,
}: ModalNuevaTareaGrupalProps) {
  const [enviando, setEnviando] = useState(false);
  const [hayCambios, setHayCambios] = useState(false);
  const [envioPermitido, setEnvioPermitido] = useState(false);
  const [confirmandoDescarte, setConfirmandoDescarte] = useState(false);
  const descartarRef = useRef<HTMLButtonElement>(null);

function solicitarCierre() {
  if (enviando) return;
  if (!hayCambios) {
    onCerrar();
    return;
  }
  setConfirmandoDescarte(true);
}

  function seguirEditando() {
    setConfirmandoDescarte(false);
    descartarRef.current?.focus();
  }

  return (
    <ModalOverlay
      className="tareas-grupo-overlay"
      labelledBy="tareas-grupo-modal-titulo"
      describedBy="tareas-grupo-modal-subtitulo"
      onDismiss={(reason) => {
        if (reason === "escape" && confirmandoDescarte) seguirEditando();
        else solicitarCierre();
      }}
    >
      <div className="tareas-grupo-modal">
        <header className="tareas-grupo-modal-cabecera">
          <div>
            <h2 id="tareas-grupo-modal-titulo" className="tareas-grupo-modal-titulo">
              Nueva tarea grupal
            </h2>
            <p id="tareas-grupo-modal-subtitulo" className="tareas-grupo-modal-subtitulo">
              Define el objetivo y a quién le toca.
            </p>
          </div>
          <button
            type="button"
            ref={descartarRef}
            className="tareas-grupo-boton tareas-grupo-boton--descartar"
            onClick={solicitarCierre}
            disabled={enviando}
          >
            ✕ Descartar
          </button>
        </header>

        {confirmandoDescarte && (
          <div className="tareas-grupo-confirmar" role="alertdialog" aria-labelledby="tareas-grupo-confirmar-texto">
            <p id="tareas-grupo-confirmar-texto">¿Descartar los cambios?</p>
            <div className="tareas-grupo-confirmar-acciones">
              <button
                type="button"
                className="tareas-grupo-boton tareas-grupo-boton--secundario tareas-grupo-boton--pequeno"
                autoFocus
                onClick={seguirEditando}
              >
                Seguir editando
              </button>
              <button
                type="button"
                className="tareas-grupo-boton tareas-grupo-boton--descartar tareas-grupo-boton--pequeno"
                onClick={onCerrar}
              >
                Sí, descartar
              </button>
            </div>
          </div>
        )}

        <fieldset className="tareas-grupo-fieldset" disabled={enviando}>
          <FormularioNuevaTarea
            formId={FORM_ID}
            modo="grupal"
            idGrupo={idGrupo}
            integrantes={integrantes}
            usuarioActualId={usuarioActualId}
            embebidoEnModal
            onDescartar={onCerrar}
            onTareaCreada={onCreada}
            onHayCambiosChange={setHayCambios}
            onEstadoEnvioChange={setEnviando}
            onEnvioPermitidoChange={setEnvioPermitido}
          />
        </fieldset>

        <div className="tareas-grupo-modal-pie">
          <p className="tareas-grupo-nota">La prioridad se calcula automáticamente.</p>
          <button
            type="submit"
            form={FORM_ID}
            className="tareas-grupo-boton tareas-grupo-boton--primario tareas-grupo-boton--display"
            disabled={!envioPermitido}
          >
            {enviando ? "Creando…" : "Crear tarea →"}
          </button>
        </div>
      </div>
    </ModalOverlay>
  );
}
