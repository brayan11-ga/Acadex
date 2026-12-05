import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useCronometro } from "../src/hooks/useCronometro";
import {
  iniciarSesion,
  obtenerEstadoCronometro,
  pausarSesion,
  reiniciarCronometro,
  verificarLimite,
} from "../src/services/sesionesCronometro";

vi.mock("../src/services/sesionesCronometro", () => ({
  confirmarContinuar: vi.fn(),
  iniciarSesion: vi.fn(),
  obtenerEstadoCronometro: vi.fn(),
  pausarSesion: vi.fn(),
  reiniciarCronometro: vi.fn(),
  verificarLimite: vi.fn(),
}));
vi.mock("../src/utils/alarma", () => ({ sonarAlarma: vi.fn() }));

const estado = (segundos: number, enMarcha: boolean) => ({
  segundos_acumulados: enMarcha ? 0 : segundos,
  segundos_sesion_actual: enMarcha ? segundos : 0,
  segundos_ventana: enMarcha ? segundos : 0,
  limite_segundos: 0,
  sesion: enMarcha ? { id_sesion: 9 } : null,
});

const asentar = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  vi.mocked(verificarLimite).mockResolvedValue({ estado: "ok" } as never);
});

afterEach(() => {
  vi.useRealTimers();
});

it("recupera una sesión en marcha y avanza cada segundo", async () => {
  vi.mocked(obtenerEstadoCronometro).mockResolvedValue(estado(5, true) as never);
  const { result } = renderHook(() => useCronometro(40));
  await asentar();
  expect(result.current).toMatchObject({ segundos: 5, corriendo: true, cargando: false });

  await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
  expect(result.current.segundos).toBe(8);
});

it("alternar inicia y luego pausa, sincronizando con el backend", async () => {
  vi.mocked(obtenerEstadoCronometro)
    .mockResolvedValueOnce(estado(0, false) as never) // carga inicial
    .mockResolvedValueOnce(estado(0, true) as never) // tras iniciar
    .mockResolvedValueOnce(estado(2, false) as never); // tras pausar
  vi.mocked(iniciarSesion).mockResolvedValue({ id_sesion: 9 } as never);
  vi.mocked(pausarSesion).mockResolvedValue(undefined as never);

  const { result } = renderHook(() => useCronometro(40));
  await asentar();
  expect(result.current).toMatchObject({ segundos: 0, corriendo: false });

  await act(async () => { await result.current.alternar(); });
  expect(iniciarSesion).toHaveBeenCalledWith(40);
  expect(result.current.corriendo).toBe(true);

  await act(async () => { await result.current.alternar(); });
  expect(pausarSesion).toHaveBeenCalledWith(9);
  expect(result.current).toMatchObject({ segundos: 2, corriendo: false });
});

it("reiniciar deja el cronómetro en cero", async () => {
  vi.mocked(obtenerEstadoCronometro).mockResolvedValue(estado(30, false) as never);
  vi.mocked(reiniciarCronometro).mockResolvedValue(estado(0, false) as never);

  const { result } = renderHook(() => useCronometro(40));
  await asentar();
  expect(result.current.segundos).toBe(30);

  await act(async () => { await result.current.reiniciar(); });
  expect(reiniciarCronometro).toHaveBeenCalledWith(40);
  expect(result.current).toMatchObject({ segundos: 0, corriendo: false, pausadoPorLimite: false });
});