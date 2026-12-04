export const problemObjects = [
  { kind: 'task', label: 'Tareas', dock: [184, 235], scatter: [-105, -72, -13] },
  { kind: 'folder', label: 'Documentos', dock: [365, 145], scatter: [-98, -76, 10] },
  { kind: 'date', label: 'Entregas', dock: [568, 208], scatter: [86, -112, -10] },
  { kind: 'clock', label: 'Tiempo', dock: [591, 303], scatter: [89, 68, 13] },
  { kind: 'team', label: 'Responsabilidades', dock: [305, 318], scatter: [-120, 82, -8] },
] as const;

export type ProblemObjectKind = (typeof problemObjects)[number]['kind'];
