import { useState } from 'react';
import { useCronometro } from '../../hooks/useCronometro';
import { PixelHourglass } from '../../components/Cronometro/PixelHourglass';
import '../../styles/detalle-tarea-grupo.css';
import '../../styles/Cronometro.css';

interface CronometroProps {
  idTarea: number;
}

const formatearTiempo = (totalSegundos: number) => {
  const horas =Math.floor(totalSegundos/3600);
  const minutos = Math.floor((totalSegundos % 3600 )/ 60);
  const segundos = totalSegundos % 60;
  const mm = String(minutos).padStart(2,'0');
  const ss = String(segundos).padStart(2,'0');
  return horas > 0 ? `${horas}:${mm}:${ss}`:`${mm}:${ss}`;
};

export const Cronometro = ({ idTarea }: CronometroProps) => {
  const {
    segundos, corriendo, cargando, error, pausadoPorLimite,
    segundosGracia, limiteSegundos, alternar, confirmar, reiniciar,
  } = useCronometro(idTarea);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const confirmarReinicio = () => {
    void reiniciar();
    setMostrarConfirmacion(false);
  };

  const hayAviso = segundosGracia !== null;

return (
  <div className="cronometro-contenedor">
    {corriendo && <PixelHourglass />}

    <p className="detalle-tarea-crono-tiempo" aria-live="off">
      {formatearTiempo(segundos)}
    </p>

    <p
      className={`detalle-tarea-crono-estado ${corriendo ? 'detalle-tarea-crono-activo' : ''}`}
      role="status"
    >
      <span className="detalle-tarea-crono-punto" aria-hidden="true" />
      {corriendo
        ? hayAviso
          ? '¿Sigues trabajando?'
          : 'Cronómetro activo'
        : pausadoPorLimite
          ? 'Pausado automáticamente por inactividad'
          : segundos > 0
            ? 'En pausa'
            : 'Cronómetro detenido'}
    </p>

    {error && <p className="detalle-tarea-error" role="alert">{error}</p>}

    {hayAviso && (
      <div className="cronometro-confirmacion" role="alert">
        <p>
          Llevas {formatearTiempo(limiteSegundos)} seguidos. Se pausará en{' '}
          {formatearTiempo(segundosGracia)}.
        </p>
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-primario"
          onClick={() => void confirmar()}
        >
          Sigo trabajando
        </button>
      </div>
    )}

    <div className="detalle-tarea-crono-botones">
      <button
        type="button"
        className="detalle-tarea-boton detalle-tarea-boton-primario"
        onClick={() => void alternar()}
        disabled={corriendo || cargando}
      >
        Iniciar
      </button>
      <button
        type="button"
        className="detalle-tarea-boton detalle-tarea-boton-secundario"
        onClick={() => void alternar()}
        disabled={!corriendo || cargando}
      >
        Pausar
      </button>
      <button
        type="button"
        className="detalle-tarea-boton detalle-tarea-boton-secundario"
        onClick={() => setMostrarConfirmacion(true)}
        disabled={(!corriendo && segundos <= 0) || cargando}
      >
        Reiniciar
      </button>
    </div>

    {mostrarConfirmacion && (
      <div className="cronometro-confirmacion">
        <p>¿Reiniciar el tiempo acumulado a cero?</p>
        <div className="cronometro-confirmacion-acciones">
          <button
            type="button"
            className="detalle-tarea-boton detalle-tarea-boton-peligro detalle-tarea-boton-chico"
            onClick={confirmarReinicio}
          >
            Sí, reiniciar
          </button>
          <button
            type="button"
            className="detalle-tarea-boton detalle-tarea-boton-secundario detalle-tarea-boton-chico"
            onClick={() => setMostrarConfirmacion(false)}
          >
            Cancelar
          </button>
        </div>
      </div>
    )}
  </div>
);
};

export default Cronometro;