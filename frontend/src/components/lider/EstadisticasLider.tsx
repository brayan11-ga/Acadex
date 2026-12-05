import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { ChartSummaryLoadingSkeleton } from '../skeletons/LoadingSkeletons';
import { useTheme } from '../../contexts/useTheme';

export interface ItemResumen {
    label: string;
    valor: number;
    color?: string;
}

interface EstadisticasProps {
    titulo: string;
    items: ItemResumen[];
    cargando?: boolean;
}

// Valores oscuros de respaldo: coinciden con los tokens de pixel-theme.css.
const PALETA_DEFECTO = [
    { token: '--pixel-accent', fallback: '#7c5cff' },
    { token: '--pixel-completado', fallback: '#45e0a8' },
    { token: '--pixel-alta', fallback: '#ff6fa5' },
    { token: '--pixel-nivel-1', fallback: '#3ecbf0' },
    { token: '--pixel-nivel-4', fallback: '#f2a33e' },
];

// Chart.js necesita un color con alfa; los tokens son hex, así que los
// convertimos en tiempo de ejecución sin fijar ningún valor de tema.
const colorConAlfa = (color: string, alfa: number) => {
    const hex = color.trim().replace('#', '');
    if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex)) return color;
    const completo = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
    const numero = parseInt(completo, 16);
    const r = (numero >> 16) & 255;
    const g = (numero >> 8) & 255;
    const b = numero & 255;
    return `rgba(${r}, ${g}, ${b}, ${alfa})`;
};

export const Estadisticas = ({ titulo, items, cargando = false }: EstadisticasProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<Chart | null>(null);
    const { isDarkMode } = useTheme();

    useEffect(() => {
    if (cargando || !canvasRef.current || items.length === 0) return;

    // Esperamos un frame para que ThemeContext ya haya puesto html.light-mode
    // antes de leer las variables CSS.
    const frame = requestAnimationFrame(() => {
        if (!canvasRef.current) return;

        const estilos = getComputedStyle(document.documentElement);
        const leer = (nombre: string, respaldo: string) =>
            estilos.getPropertyValue(nombre).trim() || respaldo;
        const paleta = PALETA_DEFECTO.map(({ token, fallback }) => {
            const color = leer(token, fallback);
            return { bg: colorConAlfa(color, 0.6), border: color };
        });
        const tintaSuave = leer('--pixel-ink-soft', '#b9aee0');
        const tinta = leer('--pixel-ink', '#f1eaff');

        if (chartRef.current) {
            chartRef.current.destroy();
        }

        chartRef.current = new Chart(canvasRef.current, {
            type: 'bar',
            data: {labels: items.map((i) => i.label),
            datasets: [
                {label: titulo,data: items.map((i) => i.valor),backgroundColor: items.map((i, idx) => i.color ?? paleta[idx % paleta.length].bg),borderColor: items.map((i, idx) => i.color ?? paleta[idx % paleta.length].border),borderWidth: 1,},
                ],
            },
            options: {responsive: true,maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, ticks: { color: tintaSuave } },
                x: { ticks: { color: tintaSuave } },
                },
                plugins: {
                legend: { display: false },
                title: { display: true, text: titulo, color: tinta, font: { size: 16 } },
                },
            },
        });
    });

    return () => {
        cancelAnimationFrame(frame);
        chartRef.current?.destroy();
    };
    }, [items, titulo, cargando, isDarkMode]);

    if (cargando) return <ChartSummaryLoadingSkeleton />;

    return (
    <div className="resumen-estadisticas">
        <div className="indicator-row">
        {items.map((item) => (
            <div className="indicator-card" key={item.label}>
            <p className="indicator-title">{item.label}</p>
            <p className="indicator-value">{item.valor}</p>
            </div>
        ))}
        </div>

        <div className="chart-container">
        <canvas ref={canvasRef}></canvas>
        </div>
    </div>
    );
};

export default Estadisticas;
