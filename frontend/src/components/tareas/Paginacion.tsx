// src/components/tareas/Paginacion.tsx

interface PaginacionProps {
  paginaActual: number;
  totalPaginas: number;
  onCambiarPagina: (numeroPagina: number) => void;
}

export const Paginacion = ({ paginaActual, totalPaginas, onCambiarPagina }: PaginacionProps) => {
  if (totalPaginas <= 1) return null;

  return (
    <nav className="pixel-paginacion-container" aria-label="Paginación de tareas">
      <button
        className="pixel-btn-primario"
        type="button"
        disabled={paginaActual === 1}
        onClick={() => onCambiarPagina(paginaActual - 1)}
      >
        Anterior
      </button>
      <span className="pixel-paginacion-texto">
        Página {paginaActual} de {totalPaginas}
      </span>
      <button
        className="pixel-btn-primario"
        type="button"
        disabled={paginaActual === totalPaginas}
        onClick={() => onCambiarPagina(paginaActual + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
};