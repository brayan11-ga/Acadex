import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { Estadisticas } from '../src/pages/Estadisticas';
import { obtenerEstadisticas, obtenerProgresoGrupo } from '../src/services/estadisticasService';
import { listarMisGrupos, obtenerIntegrantes } from '../src/services/grupos';
import type { RendimientoCategoria } from '../src/types/estadisticas';
import type { GrupoConRol } from '../src/types/grupo';

vi.mock('../src/services/estadisticasService', () => ({
  obtenerEstadisticas: vi.fn(),
  obtenerProgresoGrupo: vi.fn(),
}));

vi.mock('../src/services/grupos', () => ({
  listarMisGrupos: vi.fn(),
  obtenerIntegrantes: vi.fn(),
}));

const grupo: GrupoConRol = {
  id_grupo: 7,
  nombre_grupo: 'Lectura',
  descripcion: null,
  codigo_acceso: null,
  fecha_expiracion_codigo: null,
  segundos_restantes_codigo: null,
  fecha_creacion: '2026-12-01',
  rol: 'miembro',
};
const categoria: RendimientoCategoria = {
  id_categoria: 2,
  categoria: 'Matemáticas',
  total_tareas: 2,
  tiempo_estimado_prom: 27,
  tiempo_real_prom: 13,
  dificultad_estimada_prom: 3,
  dificultad_real_prom: null,
  estado: 'insuficiente',
  mejora_tiempo: null,
  variacion_tiempo_pct: null,
  recomendacion: 'sin_datos',
  vencidas_sin_completar: 0,
};
const meta = { porcentaje: 0, completadas: 0, total: 0, tendencia: 'estable' };

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(obtenerEstadisticas).mockResolvedValue({ meta_semanal: meta, categorias: [] });
  vi.mocked(obtenerIntegrantes).mockResolvedValue([]);
  vi.mocked(obtenerProgresoGrupo).mockImplementation(async (id_grupo) => ({
    id_grupo, total_tareas: 0, tareas_completadas: 0, tareas_vencidas: 0, tareas: [],
  }));
});

afterEach(cleanup);

function abrirEstadisticas() {
  render(<MemoryRouter><Estadisticas /></MemoryRouter>);
}

test('mantiene la vista individual y deshabilita la grupal al confirmar cero grupos', async () => {
  let resolverGrupos!: (grupos: GrupoConRol[]) => void;
  vi.mocked(listarMisGrupos).mockReturnValue(new Promise((resolve) => { resolverGrupos = resolve; }));
  abrirEstadisticas();

  const grupal = await screen.findByRole('tab', { name: 'Grupal' });
  expect(grupal).toBeDisabled();
  expect(screen.queryByText(/Aún no perteneces/)).not.toBeInTheDocument();
  await act(async () => resolverGrupos([]));

  expect(grupal).toBeDisabled();
  expect(screen.getByRole('tab', { name: 'Individual' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('status')).toHaveTextContent('Aún no perteneces a ningún grupo');
  expect(screen.getByText(/Completa tareas con el cronómetro activo/)).toBeInTheDocument();
  expect(obtenerProgresoGrupo).not.toHaveBeenCalled();
});

test('distingue un fallo de grupos de una lista vacía y conserva las estadísticas individuales', async () => {
  vi.mocked(listarMisGrupos).mockRejectedValue(new Error('Sin conexión'));
  abrirEstadisticas();

  expect(await screen.findByText('No se pudieron cargar tus grupos.')).toHaveAttribute('role', 'status');
  expect(screen.queryByText(/Aún no perteneces/)).not.toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Grupal' })).toBeDisabled();
  expect(screen.getByRole('tab', { name: 'Individual' })).toHaveAttribute('aria-selected', 'true');
});

test('abre el único grupo sin selector y conserva su estado sin tareas', async () => {
  vi.mocked(listarMisGrupos).mockResolvedValue([grupo]);
  abrirEstadisticas();
  fireEvent.click(await screen.findByRole('tab', { name: 'Grupal' }));

  expect(await screen.findByRole('heading', { name: 'Progreso de Lectura' })).toBeInTheDocument();
  expect(screen.getByText('Este grupo aún no tiene tareas.')).toBeInTheDocument();
  expect(screen.queryByRole('combobox', { name: 'Grupo' })).not.toBeInTheDocument();
  expect(obtenerProgresoGrupo).toHaveBeenCalledExactlyOnceWith(7);
});

test('permite cambiar de grupo y volver a la vista individual', async () => {
  vi.mocked(listarMisGrupos).mockResolvedValue([grupo, { ...grupo, id_grupo: 8, nombre_grupo: 'Física' }]);
  abrirEstadisticas();
  fireEvent.click(await screen.findByRole('tab', { name: 'Grupal' }));
  const selector = await screen.findByRole('combobox', { name: 'Grupo' });
  expect(selector).toHaveValue('7');

  fireEvent.change(selector, { target: { value: '8' } });
  expect(await screen.findByRole('heading', { name: 'Progreso de Física' })).toBeInTheDocument();
  expect(obtenerProgresoGrupo).toHaveBeenLastCalledWith(8);
  fireEvent.click(screen.getByRole('tab', { name: 'Individual' }));

  expect(screen.getByRole('heading', { name: 'Rendimiento por categoría' })).toBeInTheDocument();
  expect(listarMisGrupos).toHaveBeenCalledTimes(1);
});

test('muestra guiones para historial insuficiente y conserva los valores de categorías con historial', async () => {
  vi.mocked(listarMisGrupos).mockResolvedValue([]);
  vi.mocked(obtenerEstadisticas).mockResolvedValue({
    meta_semanal: meta,
    categorias: [
      categoria,
      { ...categoria, id_categoria: 3, categoria: 'Física', estado: 'eficiente', total_tareas: 3, recomendacion: 'mantener' },
    ],
  });
  abrirEstadisticas();
  const sinHistorial = await screen.findByRole('row', { name: /Matemáticas/ });
  expect(within(sinHistorial).getAllByText('—')).toHaveLength(4);
  expect(within(sinHistorial).getByText(/Faltan 1 tarea completada/)).toBeInTheDocument();

  const conHistorial = screen.getByRole('row', { name: /Física/ });
  expect(within(conHistorial).getByText('13 min')).toBeInTheDocument();
  expect(within(conHistorial).getByText(/0 vencidas/)).toBeInTheDocument();
});
