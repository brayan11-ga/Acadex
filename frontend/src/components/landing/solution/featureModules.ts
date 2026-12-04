export type FeatureId = 'tasks' | 'groups' | 'time' | 'progress';

type FeatureModule = {
  id: FeatureId;
  title: string;
  description: string;
  icon: string;
};

export const featureModules: readonly FeatureModule[] = [
  {
    id: 'tasks',
    title: 'Gestión de tareas',
    description: 'Organiza tus entregas por fecha y prioridad. Revisa el estado de cada tarea en un solo lugar.',
    icon: 'M4 4h12v12H4zM7 8l2 2 4-4M7 13h6',
  },
  {
    id: 'groups',
    title: 'Grupos de trabajo',
    description: 'Reúne a tu equipo, consulta sus integrantes y asigna las tareas del proyecto.',
    icon: 'M7 4h6v5H7zM4 15v-3h12v3M10 9v3M2 15h4v2H2zM14 15h4v2h-4z',
  },
  {
    id: 'time',
    title: 'Seguimiento del tiempo',
    description: 'Usa el cronómetro de una tarea para llevar la cuenta del tiempo que le dedicas.',
    icon: 'M7 2h6M10 2v3M6 5h8l3 3v7l-3 3H6l-3-3V8zM10 8v4h4',
  },
  {
    id: 'progress',
    title: 'Estadísticas y progreso',
    description: 'Consulta cuántas tareas completaste y cuánto te falta para alcanzar tu meta semanal.',
    icon: 'M3 4v13h14M6 14v-3M10 14V8M14 14V5',
  },
];
