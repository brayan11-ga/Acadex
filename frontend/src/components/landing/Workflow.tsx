import { WorkflowRoute } from './workflow/WorkflowRoute';
import '../../styles/landing-workflow.css';

export const Workflow = () => (
  <section id="como-funciona" className="landing-workflow" tabIndex={-1} aria-labelledby="workflow-title">
    <div className="landing-workflow__intro">
      <svg className="landing-workflow__inlet" viewBox="0 0 1000 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path className="landing-workflow__inlet-wide" d="M500 0V44L520 54V80L500 90V100" vectorEffect="non-scaling-stroke" />
        <path className="landing-workflow__inlet-compact" d="M500 0V5L455 11H125L95 17V100" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="landing-workflow__intro-content">
        <div>
          <p className="landing-workflow__chapter">04 / EL RECORRIDO</p>
          <h2 id="workflow-title">De la idea <span>al objetivo</span></h2>
          <p className="landing-workflow__description">Cada paso te acerca a tu próxima entrega</p>
        </div>
        <div className="landing-workflow__project">
          <svg viewBox="0 0 36 32" width="38" height="34" fill="none" aria-hidden="true">
            <path d="M2 11h10l4 4h18v12H2zM2 11V6h11l4 4h13v5M7 21h18" stroke="currentColor" strokeWidth="2" />
          </svg>
          <div><span>Proyecto de ejemplo</span><strong>Proyecto de clase</strong></div>
        </div>
      </div>
    </div>

    <WorkflowRoute />

    <div className="landing-workflow__outro">
      <svg className="landing-workflow__outlet" viewBox="0 0 1000 68" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path className="landing-workflow__inlet-wide" d="M500 0V68" vectorEffect="non-scaling-stroke" />
        <path className="landing-workflow__inlet-compact" d="M95 0V28L135 39H460L500 50V68" vectorEffect="non-scaling-stroke" />
      </svg>
      <a className="landing-workflow__exit" href="#beneficios">
        Ver los beneficios <span aria-hidden="true">↓</span>
      </a>
    </div>
  </section>
);

export default Workflow;
