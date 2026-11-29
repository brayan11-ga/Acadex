export type BenefitId = 'organization' | 'collaboration' | 'time' | 'progress';
export type BenefitCircuitId = BenefitId | 'in' | 'out';

type BenefitArea = {
  id: BenefitId;
  title: string;
  description: string;
  position: readonly [x: number, y: number];
  circuit: string;
};

export const benefitAreas = [
  {
    id: 'organization',
    title: 'Mayor organización',
    description: 'Todo lo que necesitas para tus entregas, en un mismo lugar.',
    position: [191, 222],
    circuit: 'M331 258L307 248L293 254L267 243V231L191 204',
  },
  {
    id: 'collaboration',
    title: 'Mejor colaboración',
    description: 'Cada integrante conoce sus responsabilidades.',
    position: [689, 222],
    circuit: 'M549 258L573 248L587 254L613 243V231L689 204',
  },
  {
    id: 'time',
    title: 'Gestión del tiempo',
    description: 'Comprende cómo distribuyes tu tiempo.',
    position: [260, 350],
    circuit: 'M385 304V319L369 328H342L313 342L260 319',
  },
  {
    id: 'progress',
    title: 'Control del progreso',
    description: 'Reconoce lo que has completado y lo que falta por hacer.',
    position: [620, 350],
    circuit: 'M495 304V319L511 328H538L567 342L620 319',
  },
] as const satisfies readonly BenefitArea[];
