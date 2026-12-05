import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

export function TendenciaTiempo({ minutos }: { minutos: number[] }) {
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!lienzo.current) return;
    const grafica = new Chart(lienzo.current, {
      type: "line",
      data: {
        labels: minutos.map((_, indice) => `Tarea ${indice + 1}`),
        datasets: [{
          data: minutos,
          borderColor: getComputedStyle(lienzo.current).getPropertyValue("--pixel-accent").trim(),
          borderWidth: 2,
          pointRadius: 2,
        }],
      },
      options: {
        responsive: false,
        animation: false,
        scales: { x: { display: false }, y: { display: false } },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
      },
    });
    return () => grafica.destroy();
  }, [minutos]);

  return (
    <canvas
      ref={lienzo}
      width={92}
      height={26}
      role="img"
      aria-label={`Tiempo por tarea, de la más antigua a la más reciente (${minutos.join(", ")} minutos)`}
    />
  );
}
