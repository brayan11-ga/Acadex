import type { BenefitCircuitId } from './benefitAreas';

export const BenefitsCircuit = ({ id, path }: { id: BenefitCircuitId; path: string }) => (
  <g>
    <path className="benefits-map__track" d={path} />
    <path className="benefits-map__signal" d={path} pathLength="1" data-benefits-circuit={id} />
  </g>
);
