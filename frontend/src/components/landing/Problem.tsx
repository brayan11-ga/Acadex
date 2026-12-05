import { ProblemScene } from './problem/ProblemScene';
import '../../styles/landing-problem.css';

export const Problem = () => (
  <section id="problema" className="landing-problem" aria-labelledby="problem-title" tabIndex={-1}>
    <div className="landing-problem__grid">
      <div className="landing-problem__copy">
        <p className="landing-problem__chapter">02 / EL DESAFÍO</p>
        <h2 id="problem-title">Demasiadas tareas. <span>Demasiados lugares.</span></h2>
        <p className="landing-problem__description">
          Entregas en el calendario, documentos en diferentes carpetas, responsabilidades en conversaciones y pendientes que siguen acumulándose
        </p>
      </div>
      <ProblemScene />
    </div>

    <a className="landing-problem__outro" href="#funcionalidades">
      ¿Y si todo pudiera estar conectado?
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
        <path d="M8 2v10M3 8h2v2h2v2h2v-2h2V8h2" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </a>
  </section>
);
