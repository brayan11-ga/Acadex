export type WorkflowStage = 'create' | 'organize' | 'collaborate' | 'advance';

type WorkflowStep = {
  id: WorkflowStage;
  x: number;
  title: string;
  description: string;
  example: string;
};

export const workflowSteps = [
  { id: 'create', x: 29, title: 'Crea', description: 'Registra tus tareas y objetivos.', example: 'Nueva tarea · Buscar fuentes' },
  { id: 'organize', x: 67, title: 'Organiza', description: 'Establece prioridades y fechas de entrega.', example: 'Redactar el informe · Prioridad alta · 15 nov.' },
  { id: 'collaborate', x: 36, title: 'Colabora', description: 'Distribuye responsabilidades dentro de tu equipo.', example: 'Redactar el informe · Luis Cruz' },
  { id: 'advance', x: 72, title: 'Avanza', description: 'Completa actividades y consulta tu progreso.', example: 'Meta semanal · 6 de 8 tareas completadas' },
] as const satisfies readonly WorkflowStep[];

export type WorkflowCheckpointData = (typeof workflowSteps)[number];
