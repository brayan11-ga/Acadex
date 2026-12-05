export const landingNavigation = [
  { id: 'inicio', href: '/', label: 'Inicio' },
  { id: 'funcionalidades', href: '/#funcionalidades', label: 'Herramientas' },
  { id: 'como-funciona', href: '/#como-funciona', label: 'El recorrido' },
  { id: 'beneficios', href: '/#beneficios', label: 'Beneficios' },
] as const;

export type LandingSectionId = (typeof landingNavigation)[number]['id'];
