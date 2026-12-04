import { benefitAreas } from './benefitAreas';
import { BenefitsCircuit } from './BenefitsCircuit';
import { BenefitsDistrict } from './BenefitsDistrict';
import { useBenefitsMotion } from './useBenefitsMotion';

export const BenefitsScene = () => {
  const sceneRef = useBenefitsMotion();

  return (
    <div className="benefits-network" ref={sceneRef}>
      <p className="benefits-network__project">
        <span>Proyecto de ejemplo</span>
        <strong>Proyecto de clase</strong>
      </p>

      <div className="benefits-network__layout">
        <svg className="benefits-map" viewBox="0 0 880 524" fill="none" aria-hidden="true" focusable="false">
          <path className="benefits-map__terrain" d="M0 272v-42h38v-29h40v-26h47v-25h38v18h39v26h46v25h48v23h43v42H0zM880 278v-49h-32v-29h-42v-24h-45v-28h-37v19h-42v27h-46v29h-41v23h-52v38z" />
          <path className="benefits-map__grid" d="M23 315h834M15 357h850M30 413h820M76 481h728M440 177L38 481M440 177L173 481M440 177L308 481M440 177v304M440 177L572 481M440 177L707 481M440 177L842 481" />
          <path className="benefits-map__pixels" d="M85 173h5v5h-5zM118 138h4v4h-4zM360 127h4v4h-4zM513 124h5v5h-5zM766 145h5v5h-5zM812 185h5v5h-5zM87 386h5v5h-5zM790 409h5v5h-5zM340 468h5v5h-5zM535 462h5v5h-5z" />

          <path className="benefits-map__base" d="M26 258L440 79 854 258v48L440 485 26 306z" />
          <path className="benefits-map__side" d="M440 437l414-179v48L440 485z" />
          <path className="benefits-map__deck" d="M26 258L440 79 854 258 440 437z" />
          <path className="benefits-map__rim" d="M26 258L440 437 854 258M45 289l395 171 395-171M128 326v23m96 19v23m98 19v25m236-25v25m98-67v23m96-65v23" />
          <path className="benefits-map__deck-grid" d="M75 257L440 101l365 156-365 158zm65 28l366-158m-300 187l366-158m-300 187l366-158m-300 187l366-158M140 229l366 158M206 200l366 158M272 171l366 158M338 142l366 158" />
          <path className="benefits-map__edge-lamps" d="M65 291l34 15m47 20l21 9m580-9l-20 9m95-44l-34 15" />

          <BenefitsCircuit id="in" path="M440 0v44l-23 10v32l23 11v131" />
          {benefitAreas.map(({ id, circuit }) => <BenefitsCircuit key={id} id={id} path={circuit} />)}
          <BenefitsCircuit id="out" path="M440 329v58l-23 10v42l23 11v74" />

          {benefitAreas.map(({ id, position }) => <BenefitsDistrict key={id} id={id} position={position} />)}

          <g className="benefits-map__core">
            <path className="benefits-map__rim" d="M311 274l129-55 129 55-129 55z" />
            <path className="benefits-map__base" d="M331 263l109-46 109 46v23l-109 47-109-47z" />
            <path className="benefits-map__deck" d="M331 263l109-46 109 46-109 47z" />
            <path className="benefits-map__core-side" d="M365 236l75-32 75 32v24l-75 32-75-32z" />
            <path className="benefits-map__core-top" d="M365 236l75-32 75 32-75 32z" />
            <path className="benefits-map__core-ring" d="M393 236l47-20 47 20-47 20zM385 255l55 24 55-24" />
            <path className="benefits-map__core-light" d="M410 236l30-13 30 13-30 13zM429 272l11 5 11-5v7l-11 5-11-5z" data-benefits-light="core" />
          </g>
        </svg>

        <ul className="benefits-network__notes" aria-label="Beneficios del espacio conectado">
          {benefitAreas.map(({ id, title, description }) => (
            <li key={id} className={`benefits-network__note benefits-network__note--${id}`}>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
