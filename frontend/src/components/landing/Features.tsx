import { useState } from 'react';
import { FeatureStation } from './solution/FeatureStation';
import type { FeatureId } from './solution/featureModules';
import { useSolutionMotion } from './solution/useSolutionMotion';
import '../../styles/landing-solution.css';
import '../../styles/landing-solution-demos.css';

export const Features = () => {
  const [activeId, setActiveId] = useState<FeatureId>('tasks');
  const sectionRef = useSolutionMotion(activeId);

  return (
    <section id="funcionalidades" className="landing-solution" aria-labelledby="solution-title" tabIndex={-1} ref={sectionRef}>
      <div className="landing-solution__approach">
        <svg className="landing-solution__feed" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path className="landing-solution__feed-wide" d="M0 0V16L16 23H89L99 30V100" vectorEffect="non-scaling-stroke" />
          <path className="landing-solution__feed-compact" d="M0 0V15L8 20H92L99 25V90L91 97H88V100" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="landing-solution__intro">
          <p className="landing-solution__chapter">03 / LA SOLUCIÓN</p>
          <h2 id="solution-title">Un espacio. <span>Todas tus herramientas</span></h2>
          <p>Descubre cómo Acadex transforma tu manera de trabajar</p>
        </div>
      </div>

      <FeatureStation activeId={activeId} onSelect={setActiveId} />

      <a className="landing-solution__exit" href="#como-funciona">
        Ver cómo funciona <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
};

export default Features;
