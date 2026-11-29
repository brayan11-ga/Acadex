import { ProblemObject } from './ProblemObject';
import { problemObjects } from './problemObjects';
import { useProblemMotion } from './useProblemMotion';

const circuits = [
  'M484 0V41L523 59V93L484 113V220L445 242V291',
  'M240 307L291 330L365 298L417 321',
  'M421 218V262L445 273V290',
  'M624 282L577 276L528 299H486L468 308',
  'M647 375L603 394L519 358L496 369L461 353',
  'M361 390L391 404L430 384V351',
];

export const ProblemScene = () => {
  const sceneRef = useProblemMotion();

  return (
    <div className="landing-problem__visual" ref={sceneRef}>
      <svg
        className="landing-problem__scene"
        viewBox="0 0 880 550"
        fill="none"
        role="img"
        aria-label="En una plataforma tecnológica, tareas, documentos, fechas de entrega, tiempo y responsabilidades dispersas se conectan en un punto común."
        focusable="false"
      >
        <path className="problem-scene__ridge" d="M0 332v-29h34v-21h40v-25h32v-23h28v12h29v24h36v20h37v20h41v22h38v-13h37v-25h30v-21h29v-18h27v19h32v18h32v20h37v14h48v-23h42v-18h29v-21h31v-18h28v-20h28v22h34v23h36v22h40v19h24v69H0z" />
        <path className="problem-scene__map" d="M30 363h820M46 393h788M60 432h760M80 476h720M106 530h668M435 295L96 530M435 295L236 530M435 295L350 530M435 295v235M435 295l118 235M435 295l225 235M435 295l343 235" />
        <path className="problem-scene__sparks" d="M68 215h5v5h-5zM141 154h5v5h-5zM197 106h4v4h-4zM692 110h6v6h-6zM748 158h4v4h-4zM790 210h5v5h-5zM99 364h6v6h-6zM796 426h5v5h-5z" />
        <path className="problem-scene__base" d="M98 310L435 152L800 311V354L450 510L98 351Z" />
        <path className="problem-scene__side" d="M450 466L800 311V354L450 510Z" />
        <path className="problem-scene__deck" d="M98 310L435 152L800 311L450 466Z" />
        <path className="problem-scene__rim" d="M98 310L450 466L800 311M116 340L450 489L777 344M220 389v25m102 21v25m174 24v-25m103-19v-25m105-21v-25" />
        <path className="problem-scene__deck-grid" d="M131 310L435 174L767 312L450 449Z M190 335L489 196M253 362L552 221M320 391L620 248M386 420L685 274M178 290L498 430M238 262L555 405M301 233L620 378M371 202L685 349" />
        <path className="problem-scene__slots" d="M201 302l38-17 39 17-38 18zM383 215l38-17 39 17-38 18zM585 275l38-17 39 17-38 18zM609 369l38-17 39 17-38 18zM323 383l38-17 39 17-38 18z" />

        {circuits.map((route, index) => (
          <g key={route}>
            <path className="problem-scene__trace" d={route} />
            <path className="problem-scene__trace problem-scene__trace--lit" d={route} pathLength="1" data-problem-circuit={index > 0 ? '' : undefined} />
          </g>
        ))}

        <path className="problem-scene__hub-side" d="M401 318L445 297L493 317V338L445 360L401 339Z" />
        <path className="problem-scene__hub" d="M401 318L445 297L493 317L445 339Z" />
        <path className="problem-scene__hub-light" d="M420 318L445 306L473 318L445 331Z" data-problem-node />
        <path className="problem-scene__out" d="M445 361v14l27 13v33l-22 10v53l23 10v56" data-problem-node />
        <path className="problem-scene__sparks" d="M465 523h5v5h-5zM476 533h5v5h-5zM470 543h6v6h-6z" />

        {problemObjects.map(({ kind, label, dock: [x, y] }) => (
          <g key={kind} transform={`translate(${x} ${y})`}>
            <g data-problem-object={kind}>
              <ProblemObject kind={kind} label={label} />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
};
