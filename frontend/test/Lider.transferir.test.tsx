// Ruta: frontend/test/Lider.transferir.test.tsx
// Pruebas de C11 Parte 2: transferir liderazgo desde el Panel de líder (RF-050).
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const servicios = vi.hoisted(() => ({
  listarMisGrupos: vi.fn(),
  obtenerIntegrantes: vi.fn(),
  expulsarIntegrante: vi.fn(),
  eliminarGrupo: vi.fn(),
  regenerarCodigoAcceso: vi.fn(),
  transferirLiderazgo: vi.fn(),
}));

vi.mock("../src/services/grupos", () => ({
  listarMisGrupos: servicios.listarMisGrupos,
  obtenerIntegrantes: servicios.obtenerIntegrantes,
  expulsarIntegrante: servicios.expulsarIntegrante,
  eliminarGrupo: servicios.eliminarGrupo,
  regenerarCodigoAcceso: servicios.regenerarCodigoAcceso,
  transferirLiderazgo: servicios.transferirLiderazgo,
}));

vi.mock("../src/utils/jwt", () => ({
  obtenerIdUsuarioActual: () => 12,
}));

import Lider from "../src/pages/Lider";

const grupoLider = {
  id_grupo: 7,
  nombre_grupo: "Grupo 7",
  descripcion: null,
  codigo_acceso: "ABC12345",
  fecha_expiracion_codigo: "2026-12-31T12:00:00",
  segundos_restantes_codigo: 1200,
  fecha_creacion: "2026-01-01T00:00:00",
  rol: "lider",
};

const integrantes = [
  {
    id_integrante: 1,
    id_usuario: 12,
    correo_electronico: "lider@correo.com",
    rol: "lider",
    fecha_ingreso: "2026-01-01T00:00:00",
  },
  {
    id_integrante: 2,
    id_usuario: 13,
    correo_electronico: "ana@correo.com",
    rol: "miembro",
    fecha_ingreso: "2026-01-02T00:00:00",
  },
  {
    id_integrante: 3,
    id_usuario: 14,
    correo_electronico: "carlos@correo.com",
    rol: "miembro",
    fecha_ingreso: "2026-01-03T00:00:00",
  },
];

beforeEach(() => {
  vi.resetAllMocks();
  servicios.listarMisGrupos.mockResolvedValue([grupoLider]);
  servicios.obtenerIntegrantes.mockResolvedValue(integrantes);
});

function renderizar() {
  return render(
    <MemoryRouter initialEntries={["/grupos/7/lider"]}>
      <Routes>
        <Route path="/grupos/:idGrupo/lider" element={<Lider />} />
        <Route path="/grupos/:idGrupo" element={<div>Detalle del grupo</div>} />
        <Route path="/grupos" element={<div>Mis grupos</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function abrirSelector() {
  fireEvent.click(
    await screen.findByRole("button", { name: /transferir liderazgo/i }),
  );
  return screen.findByLabelText("Nuevo líder");
}

describe("Transferir liderazgo desde el Panel de líder", () => {
  it("muestra el botón solo en la fila del líder", async () => {
    renderizar();

    const boton = await screen.findByRole("button", {
      name: /transferir liderazgo/i,
    });
    const filaLider = screen.getByText("lider@correo.com").closest("li");
    expect(filaLider).toContainElement(boton);

    const filaAna = screen.getByText("ana@correo.com").closest("li");
    expect(filaAna).not.toBeNull();
    expect(
      within(filaAna as HTMLElement).queryByRole("button", {
        name: /transferir liderazgo/i,
      }),
    ).toBeNull();
    expect(
      within(filaAna as HTMLElement).getByRole("button", { name: "Expulsar" }),
    ).toBeInTheDocument();
  });

  it("no muestra el botón si quien ve no es líder", async () => {
    servicios.listarMisGrupos.mockResolvedValue([
      { ...grupoLider, rol: "miembro" },
    ]);

    renderizar();

    await screen.findByText("Mis grupos");
    expect(
      screen.queryByRole("button", { name: /transferir liderazgo/i }),
    ).toBeNull();
  });

  it("deshabilita el botón y explica cuando no hay otros integrantes", async () => {
    servicios.obtenerIntegrantes.mockResolvedValue([integrantes[0]]);

    renderizar();

    const boton = await screen.findByRole("button", {
      name: /transferir liderazgo/i,
    });
    expect(boton).toBeDisabled();
    expect(
      screen.getByText(/no hay a quién transferir el liderazgo/i),
    ).toBeInTheDocument();
  });

  it("el selector no incluye al líder actual", async () => {
    renderizar();

    const selector = await abrirSelector();

    expect(within(selector).queryByText("lider@correo.com")).toBeNull();
    expect(within(selector).getByText("ana@correo.com")).toBeInTheDocument();
    expect(within(selector).getByText("carlos@correo.com")).toBeInTheDocument();
  });

  it("muestra la confirmación con el texto acordado", async () => {
    renderizar();

    const selector = await abrirSelector();
    fireEvent.change(selector, { target: { value: "13" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    expect(await screen.findByText(/pasas a ser integrante/i)).toBeInTheDocument();
    expect(
      screen.getByText(/el nuevo líder podrá expulsarte o eliminar el grupo/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/no puedes deshacerlo/i)).toBeInTheDocument();
  });

  it("redirige al detalle del grupo al terminar", async () => {
    servicios.transferirLiderazgo.mockResolvedValue({
      ...grupoLider,
      rol: "miembro",
      codigo_acceso: null,
    });

    renderizar();

    const selector = await abrirSelector();
    fireEvent.change(selector, { target: { value: "13" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    fireEvent.click(await screen.findByRole("button", { name: "Confirmar" }));

    await waitFor(() =>
      expect(screen.getByText("Detalle del grupo")).toBeInTheDocument(),
    );
    expect(servicios.transferirLiderazgo).toHaveBeenCalledWith(7, 13);
  });

  it("muestra el error del backend dentro del selector", async () => {
    servicios.transferirLiderazgo.mockRejectedValue(
      new Error("No tiene permisos de líder sobre este grupo"),
    );

    renderizar();

    const selector = await abrirSelector();
    fireEvent.change(selector, { target: { value: "13" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    fireEvent.click(await screen.findByRole("button", { name: "Confirmar" }));

    expect(
      await screen.findByText(
        "No tienes permiso para transferir el liderazgo.",
      ),
    ).toBeInTheDocument();
  });
});
