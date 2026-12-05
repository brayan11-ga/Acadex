import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import GrupoIntegrantesPage from '../src/pages/GrupoIntegrantesPage';
import Lider from '../src/pages/Lider';
import { eliminarGrupo, listarMisGrupos, obtenerIntegrantes } from '../src/services/grupos';
import type { GrupoConRol } from '../src/types/grupo';

vi.mock('../src/services/grupos', () => ({
  eliminarGrupo: vi.fn(),
  expulsarIntegrante: vi.fn(),
  listarMisGrupos: vi.fn(),
  obtenerIntegrantes: vi.fn(),
  regenerarCodigoAcceso: vi.fn(),
  salirDeGrupo: vi.fn(),
}));

const grupo: GrupoConRol = {
  id_grupo: 7,
  nombre_grupo: 'Grupo de prueba',
  descripcion: null,
  codigo_acceso: 'REAL1234',
  fecha_expiracion_codigo: null,
  segundos_restantes_codigo: null,
  fecha_creacion: '2026-12-01',
  rol: 'lider',
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(listarMisGrupos).mockResolvedValue([grupo]);
  vi.mocked(obtenerIntegrantes).mockResolvedValue([]);
  vi.mocked(eliminarGrupo).mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function abrirGrupo(ruta = '/grupos/7') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/grupos/:idGrupo" element={<GrupoIntegrantesPage />} />
        <Route path="/grupos/:idGrupo/lider" element={<Lider />} />
        <Route path="/grupos" element={<h1>Mis grupos</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

test('el líder ve ambas acciones en el detalle y abre el panel de ese grupo', async () => {
  const { container } = abrirGrupo();
  await screen.findByRole('heading', { name: 'Grupo de prueba' });
  const header = within(container.querySelector('header')!);
  expect(header.getByRole('button', { name: 'Eliminar grupo' })).toBeInTheDocument();
  fireEvent.click(header.getByRole('button', { name: 'Panel de líder' }));
  expect(await screen.findByRole('heading', { name: 'Panel de Líder — Grupo de prueba' })).toBeInTheDocument();
});

test('el líder debe confirmar el borrado y puede reintentar si falla', async () => {
  vi.mocked(eliminarGrupo).mockRejectedValueOnce(new Error('Error de API'));
  const confirmar = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true);
  abrirGrupo();
  const eliminar = await screen.findByRole('button', { name: 'Eliminar grupo' });

  fireEvent.click(eliminar);
  expect(confirmar).toHaveBeenCalledWith('¿Eliminar este grupo? Esta acción no se puede deshacer.');
  expect(eliminarGrupo).not.toHaveBeenCalled();

  fireEvent.click(eliminar);
  expect(await screen.findByRole('alert')).toHaveTextContent('No se logró eliminar el grupo.');
  expect(eliminar).toBeEnabled();

  fireEvent.click(eliminar);
  expect(await screen.findByRole('heading', { name: 'Mis grupos' })).toBeInTheDocument();
  expect(vi.mocked(eliminarGrupo).mock.calls).toEqual([[7], [7]]);
});

test('un miembro no ve acciones de líder y el acceso directo al panel se rechaza', async () => {
  vi.mocked(listarMisGrupos).mockResolvedValue([{ ...grupo, rol: 'miembro', codigo_acceso: null }]);
  const detalle = abrirGrupo();
  expect(await screen.findByRole('button', { name: 'Salir del grupo' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Panel de líder' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Eliminar grupo' })).not.toBeInTheDocument();
  detalle.unmount();

  abrirGrupo('/grupos/7/lider');
  expect(await screen.findByRole('heading', { name: 'Mis grupos' })).toBeInTheDocument();
  expect(eliminarGrupo).not.toHaveBeenCalled();
});
