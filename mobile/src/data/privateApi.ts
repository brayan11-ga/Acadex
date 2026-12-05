import { z } from 'zod';

import { getAuthenticated } from '../auth/api';

const taskSchema = z.object({
  id: z.number().int().positive(),
  titulo: z.string(),
  descripcion: z.string().nullish(),
  fechaVencimiento: z.string(),
  etiqueta: z.string().nullish(),
});

const progressSchema = z.object({
  completadas: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  dias: z.array(z.object({
    dia: z.string(),
    cantidad: z.number().int().nonnegative(),
    actual: z.boolean().nullish(),
  })),
});

const panelSchema = z.object({
  tareaPrioritaria: taskSchema.nullable(),
  progreso: progressSchema.nullable(),
  proximasTareas: z.array(taskSchema),
});

const profileSchema = z.object({
  id_perfil: z.number().int().nonnegative(),
  id_usuario: z.number().int().positive(),
  nombre_usuario: z.string(),
  telefono: z.string().nullish(),
  descripcion: z.string().nullish(),
});

export type PanelTask = z.infer<typeof taskSchema>;
export type PanelProgress = z.infer<typeof progressSchema>;

export function getPanel(token: string, signal: AbortSignal) {
  return getAuthenticated('/api/v1/panel', token, panelSchema, signal);
}

export function getProfile(token: string, signal: AbortSignal, userId: number) {
  const currentProfile = profileSchema.refine((profile) => profile.id_usuario === userId);
  return getAuthenticated('/api/v1/perfiles/me', token, currentProfile, signal);
}
