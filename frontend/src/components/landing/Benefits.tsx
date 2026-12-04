import { BenefitsScene } from './benefits/BenefitsScene';
import '../../styles/landing-benefits.css';

export const Benefits = () => (
  <section id="beneficios" className="landing-benefits" tabIndex={-1} aria-labelledby="benefits-title">
    <div className="landing-benefits__approach">
      <svg className="landing-benefits__inlet" viewBox="0 0 1000 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path className="landing-benefits__inlet-wide" d="M500 0v6l19 5h358l26 7v66l-30 9H531l-31 6v1" vectorEffect="non-scaling-stroke" />
        <path className="landing-benefits__inlet-compact" d="M500 0v6l21 5h425l28 6v69l-21 7H530l-30 6v1" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="landing-benefits__intro">
        <p className="landing-benefits__chapter">05 / LA TRANSFORMACIÓN</p>
        <h2 id="benefits-title">Todo conectado. <span>Todo avanza</span></h2>
        <p className="landing-benefits__description">Menos dispersión. Más claridad para avanzar</p>
      </div>
    </div>

    <BenefitsScene />

    <svg className="landing-benefits__outlet" width="82" height="54" viewBox="0 0 82 54" fill="none" aria-hidden="true">
      <path d="M41 0v15L30 21v12l11 6v15M31 48h-9v6M51 48h9v6" />
    </svg>
  </section>
);

export default Benefits;
