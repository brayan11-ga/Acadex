import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroScene } from './hero/HeroScene';
import { useHeroMotion } from './hero/useHeroMotion';
import '../../styles/landing-hero.css';

export const Hero = () => {
  const [isAmbientPaused, setAmbientPaused] = useState(false);
  const heroRef = useHeroMotion(isAmbientPaused);

  return (
    <section id="inicio" className="landing-hero" tabIndex={-1} aria-labelledby="hero-title" ref={heroRef}>
      <div className="landing-hero__grid">
        <div className="landing-hero__content">
          <span className="landing-hero__eyebrow" data-hero-enter>
            <span aria-hidden="true" />
            UN ESPACIO. TODO POR AVANZAR.
          </span>
          <h1 id="hero-title" className="landing-hero__title" data-hero-enter>
            Tu mundo,{' '}<br />
            <span>en orden.</span>
          </h1>
          <p className="landing-hero__description" data-hero-enter>
            De las tareas dispersas a un espacio donde todo avanza.
            Organiza tus entregas, coordina tu equipo y sigue tu progreso con Acadex.
          </p>
          <div className="landing-hero__actions">
            <Link to="/registrarse" className="landing-button landing-button--primary">
              Crear mi espacio
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
                <path d="M3 10h13M10 4h3v3h3v6h-3v3h-3" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </Link>
            <Link to="/iniciarSesion" className="landing-button landing-button--secondary">
              Iniciar sesión
            </Link>
          </div>
          <a className="landing-hero__explore" href="#problema">
            Explora Acadex <span aria-hidden="true">↓</span>
          </a>
        </div>

        <figure className="landing-hero__figure">
          <HeroScene />
          <figcaption className="landing-hero__caption">
            <span><i aria-hidden="true" />Vista conceptual del proyecto</span>
            <button
              type="button"
              className="landing-hero__motion-toggle"
              onClick={() => setAmbientPaused((paused) => !paused)}
            >
              <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true" focusable="false">
                <path d={isAmbientPaused ? 'M3 1v10l8-5Z' : 'M2 1h3v10H2Zm5 0h3v10H7Z'} />
              </svg>
              {isAmbientPaused ? 'Reanudar ambiente' : 'Pausar ambiente'}
            </button>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default Hero;
