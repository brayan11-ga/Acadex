import { Link } from 'react-router-dom';
import { CtaScene } from './cta/CtaScene';
import '../../styles/landing-cta.css';

export const CtaSection = () => (
  <section className="landing-cta" aria-labelledby="landing-cta-title">
    <CtaScene />

    <div className="landing-cta__content">
      <p className="landing-cta__chapter">06 / EL COMIENZO</p>
      <h2 id="landing-cta-title">Tu próximo proyecto <span>comienza aquí</span></h2>
      <p className="landing-cta__description">Construye tu propio espacio, organiza tus ideas y empieza a avanzar</p>

      <div className="landing-cta__actions">
        <Link to="/registrarse" className="landing-button landing-button--primary">
          Crear mi espacio
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
            <path d="M3 10h13M10 4h3v3h3v6h-3v3h-3" stroke="currentColor" strokeWidth="2" />
          </svg>
        </Link>
        <Link to="/iniciarSesion" className="landing-button landing-button--secondary">
          Iniciar sesión
        </Link>
      </div>
    </div>
  </section>
);

export default CtaSection;
