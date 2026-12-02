import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import "./service-status.css";

type ServiceStatus = "checking" | "operational" | "maintenance" | "unavailable";

async function readStatus(signal: AbortSignal): Promise<ServiceStatus> {
  try {
    const response = await fetch("/_service/status", {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]),
    });
    const { status } = await response.json();

    if (response.status === 200 && status === "operational") return status;
    if (response.status === 503 && status === "maintenance") return status;
  } catch {
    // A missing status response is treated as unavailability.
  }
  return "unavailable";
}

const copy = {
  checking: ["Comprobando el servicio", "Estamos verificando que Acadex esté listo."],
  maintenance: [
    "Mantenimiento programado",
    "Estamos actualizando Acadex. Podrás volver a entrar cuando termine el mantenimiento.",
  ],
  unavailable: [
    "Acadex no está disponible",
    "No pudimos confirmar que el servicio esté listo. Intenta de nuevo en unos momentos.",
  ],
};

function HostedServiceGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ServiceStatus>("checking");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    let pending = false;

    async function check() {
      if (document.hidden || pending || controller.signal.aborted) return;

      window.clearTimeout(timer);
      pending = true;
      const next = await readStatus(controller.signal);
      pending = false;
      if (controller.signal.aborted) return;

      setStatus(next);
      timer = window.setTimeout(check, 30000);
    }

    function restore(event: PageTransitionEvent) {
      if (event.persisted) setStatus("checking");
      void check();
    }

    void check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    window.addEventListener("pageshow", restore);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
      window.removeEventListener("pageshow", restore);
    };
  }, [retry]);

  if (status === "operational") return children;

  const [heading, message] = copy[status];
  return (
    <main className="service-status">
      <section className="service-status__panel" aria-labelledby="service-status-title">
        <div role="status">
          <p className="service-status__brand">Acadex</p>
          <h1 id="service-status-title">{heading}</h1>
          <p>{message}</p>
        </div>
        {status !== "checking" && (
          <button type="button" onClick={() => setRetry((attempt) => attempt + 1)}>
            Comprobar de nuevo
          </button>
        )}
      </section>
    </main>
  );
}

export default function ServiceGate({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  return enabled ? <HostedServiceGate>{children}</HostedServiceGate> : children;
}
