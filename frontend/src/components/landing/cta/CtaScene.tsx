import logoDark from '../../../assets/logos/logo_acadex_dark.png';
import logoLight from '../../../assets/logos/logo_acadex_light.png';
import { useTheme } from '../../../contexts/ThemeContext';
import { DestinationPortal } from './DestinationPortal';
import { useCtaMotion } from './useCtaMotion';

const feeder = 'M480 0v24h-81l-18 11v12l44 23M480 24h81l18 11v12l-44 23';

export function CtaScene() {
  const sceneRef = useCtaMotion();
  const { isDarkMode } = useTheme();

  return (
    <div className="landing-cta__art" ref={sceneRef} aria-hidden="true">
      <svg viewBox="0 0 960 374" preserveAspectRatio="xMidYMid slice" fill="none" focusable="false">
        <path className="cta-art__ridge" d="M0 214h43v-25h33v-21h36v-26h28v-13h35v16h27v12h36v19h42v41H0zM960 214h-43v-25h-33v-21h-36v-26h-28v-13h-35v16h-27v12h-36v19h-42v41h280z" />
        <path className="cta-art__grid" d="M65 246h830M20 288h920M83 333h794M185 365h590M480 131 110 365M480 131 226 365M480 131 351 365M480 131l129 234M480 131l254 234M480 131l370 234" />
        <path className="cta-art__pixels" d="M203 119h5v5h-5zM236 99h4v4h-4zM271 137h5v5h-5zM752 119h5v5h-5zM720 99h4v4h-4zM684 137h5v5h-5zM229 204h4v4h-4zM717 204h4v4h-4z" />

        <path className="cta-art__base" d="M126 272 480 162l354 110v23L480 369 126 295z" />
        <path className="cta-art__deck" d="M126 272 480 162l354 110-354 74z" />
        <path className="cta-art__rim" d="M126 272 480 346l354-74M165 291l315 66 315-66M480 346v22M222 293v10M738 293v10" />
        <path className="cta-art__deck-grid" d="M185 272 480 183l295 89-295 62zM267 288l295-88m-220 104 295-83M693 288l-295-88m220 104-295-83" />
        <path className="cta-art__floor" d="M421 261h118l104 50-163 35-163-35z" />

        {[-1, 1].map((direction) => (
          <g key={direction} transform={direction === -1 ? 'translate(960) scale(-1 1)' : undefined}>
            <path className="cta-art__duct" d="M185 273h46l27-13h60l33-17h41" />
            <path className="cta-art__trace" data-cta-trace="wing" pathLength="1" d="M392 243h-41l-33 17h-60l-27 13h-46" />
            <path className="cta-art__deck" d="M209 249v-12l33-15 38 12v12l-36 15z" />
            <path className="cta-art__rim" d="m209 237 35 12 36-15M244 249v12" />
            <path className="cta-art__violet" d="m222 235 21-9 21 7-20 9z" />
            <path className="cta-art__edge-light" d="m161 279 29 6m93 20 31 7" />
          </g>
        ))}

        <path className="cta-art__feed" d={feeder} />
        <path className="cta-art__trace" data-cta-trace="feed" pathLength="1" d={feeder} />
        <DestinationPortal logo={isDarkMode ? logoDark : logoLight} />
        <path className="cta-art__floor-line" d="M397 276h166m-181 9h196m-214 10h232m-258 15h284M480 268v65" />
        <path className="cta-art__trace" data-cta-trace="threshold" pathLength="1" d="M480 269v60M403 276h154m-168 9h182m-201 10h220m-245 15h270" />
      </svg>
    </div>
  );
}
