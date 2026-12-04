import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ServiceGate from "../src/components/service-status/ServiceGate";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("ServiceGate", () => {
  it("keeps the ordinary application unmounted until it confirms readiness", async () => {
    const fetch = vi.fn(async () => Response.json({ status: "operational" }));
    vi.stubGlobal("fetch", fetch);

    render(<ServiceGate enabled><div>Panel privado</div></ServiceGate>);

    expect(screen.getByRole("heading", { name: "Comprobando el servicio" })).toBeVisible();
    expect(screen.queryByText("Panel privado")).not.toBeInTheDocument();
    expect(await screen.findByText("Panel privado")).toBeVisible();
    expect(fetch).toHaveBeenCalledWith("/_service/status", expect.objectContaining({
      cache: "no-store", credentials: "omit",
    }));
  });

  it("blocks an already open app on the next poll and reopens it when ready", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(Response.json({ status: "operational" }))
      .mockResolvedValueOnce(Response.json({ status: "maintenance" }, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ status: "operational" })));
    await act(async () => render(<ServiceGate enabled><div>Panel privado</div></ServiceGate>));
    expect(screen.getByText("Panel privado")).toBeVisible();

    await act(() => vi.advanceTimersByTimeAsync(30000));
    expect(screen.getByRole("heading", { name: "Mantenimiento programado" })).toBeVisible();
    expect(screen.queryByText("Panel privado")).not.toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(30000));
    expect(screen.getByText("Panel privado")).toBeVisible();
  });

  it("shows an outage when the status cannot be read and supports a manual retry", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(Response.json({ status: "operational" })));

    render(<ServiceGate enabled><div>Panel privado</div></ServiceGate>);
    expect(await screen.findByRole("heading", { name: "Acadex no está disponible" })).toBeVisible();
    expect(screen.queryByText("Panel privado")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Comprobar de nuevo" }));
    expect(await screen.findByText("Panel privado")).toBeVisible();
  });

  it("lets local development mount without calling the status Function", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);

    render(<ServiceGate enabled={false}><div>Panel privado</div></ServiceGate>);
    expect(screen.getByText("Panel privado")).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  });
});
