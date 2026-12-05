import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { adminApi } from '../src/services/adminapi';

vi.mock('../src/services/api', () => ({
  API_BASE_URL: 'https://api.example.test/api/v1',
}));

describe('rutas canónicas de adminApi', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem('access_token', 'token-sintetico');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.removeItem('access_token');
  });

  test.each([
    ['usuarios', '/usuarios/'],
    ['grupos', '/grupos/'],
    ['categorias', '/categorias/'],
    ['tareas', '/tareas/'],
    ['integrantes', '/integrantes'],
  ])('lista %s sin requerir redirección de barra final', async (entidad, ruta) => {
    expect(await adminApi.listar(entidad)).toEqual([]);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      `https://api.example.test/api/v1${ruta}`,
      { headers: { Authorization: 'Bearer token-sintetico' } },
    );
  });
});
