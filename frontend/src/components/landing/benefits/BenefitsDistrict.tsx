import type { ReactNode } from 'react';
import type { BenefitId } from './benefitAreas';

const artwork: Record<BenefitId, ReactNode> = {
  organization: (
    <>
      <path className="benefits-district__shade" d="M-57-14v-48h55l10 10h48v38L5 17Z" />
      <path className="benefits-district__body" d="M-55-12v-43h30l11 11h62v35L0 15Z" />
      <path className="benefits-district__body" d="M-29-22v-54h45l14 14v40z" />
      <path className="benefits-district__line" d="M16-76v14h14M-18-56H6M-18-46H9" />
      <path className="benefits-district__accent" d="M-55-34h109v27L0 20l-55-27z" />
      <path className="benefits-district__inset" d="M-44-24h87M-34-13h22" />
    </>
  ),
  collaboration: (
    <>
      <path className="benefits-district__line" d="M0-42V-28L-43-10M0-28L43-10M-43 3h86" />
      <path className="benefits-district__shade" d="M4-82l27 14v25L4-28l-27-15v-25zM-41-42l19 11v19L-41-1l-19-11v-19zM48-42l19 11v19L48-1 29-12v-19z" />
      <path className="benefits-district__body" d="M0-85l25 14v24L0-33l-25-14v-24zM-45-45l18 10v18L-45-7l-18-10v-18zM44-45l18 10v18L44-7 26-17v-18z" />
      <path className="benefits-district__accent" d="M-6-65H6v12H-6zM-50-31h10v10h-10zM39-31h10v10H39z" />
    </>
  ),
  time: (
    <>
      <path className="benefits-district__shade" d="M-32-65h48v10h13v13h9v38H28V6h-61v-9h-12v-39h9v-13h4z" />
      <path className="benefits-district__body" d="M-37-69h47v10h13v13h9v36h-9V1h-61v-10h-12v-37h9v-13h4z" />
      <path className="benefits-district__accent" d="M-23-81H2v7h-8v12h-8v-12h-9zM-13-53h7v20h20v7h-27z" />
      <path className="benefits-district__line" d="M-32-34h5M-13-18h6M45-31h16v17H45zM45-5h16" />
    </>
  ),
  progress: (
    <>
      <path className="benefits-district__shade" d="M-59-5v-24l17-8 17 8v24L-42 3zM-18-19v-32l17-8 17 8v32L-1-11zM23-34v-43l17-8 17 8v43L40-26z" />
      <path className="benefits-district__accent" d="M-59-29l17-8 17 8-17 8zM-18-51l17-8 17 8-17 8zM23-77l17-8 17 8-17 8z" />
      <path className="benefits-district__line" d="M-42-21V3M-1-43v32M40-69v43M-59 11l17 8L61-28" />
    </>
  ),
};

export const BenefitsDistrict = ({ id, position: [x, y] }: { id: BenefitId; position: readonly [number, number] }) => (
  <g className={`benefits-district benefits-district--${id}`} transform={`translate(${x} ${y})`}>
    <path className="benefits-district__shadow" d="M-92 19L0-23l92 42L0 61z" />
    <path className="benefits-district__base" d="M-92 7L0-35 92 7v12L0 61l-92-42z" />
    <path className="benefits-district__deck" d="M-92 7L0-35 92 7 0 49z" />
    <path className="benefits-district__rim" d="M-92 7L0 49 92 7M0 49v12" />
    <path className="benefits-district__rail" d="M-75 7L0 41 75 7M-54 31l21 9m89-9l-21 9" data-benefits-light={id} />
    {artwork[id]}
  </g>
);
