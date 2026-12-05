import '../../../styles/landing-hero-station.css';

export const HeroStation = () => (
  <div className="landing-hero__station" data-hero-depth="station">
    <span className="landing-hero__station-aura" />
    <div className="landing-hero__station-bar">
      <span className="landing-hero__station-brand"><span /> ACADEX</span>
      <span className="landing-hero__station-port" />
    </div>

    <div className="landing-hero__station-body">
      <div className="landing-hero__station-title">
        <strong>Proyecto de clase</strong>
        <span>En progreso</span>
      </div>

      <div className="landing-hero__station-tasks">
        <span><i /> Buscar fuentes</span>
        <span><i /> Preparar entrega</span>
      </div>

      <div className="landing-hero__station-summary">
        <div>
          <span>Equipo</span>
          <span className="landing-hero__station-team">
            <i>AM</i><i>LC</i><i>JR</i>
          </span>
        </div>
        <div>
          <span>Progreso <strong>1/2</strong></span>
          <span className="landing-hero__task-pixels"><i /><i /></span>
        </div>
      </div>
    </div>
  </div>
);
