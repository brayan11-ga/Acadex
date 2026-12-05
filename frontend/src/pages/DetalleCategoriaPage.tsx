import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { obtenerTareasCategoria } from "../services/estadisticasService";
import type { TareasCategoria } from "../types/estadisticas";
import { BarraBloques } from "../components/estadisticas/TablaCategorias";
import { formatearDuracion } from "../utils/formatearDuracion";

const fecha = (iso: string) =>
    new Date(iso).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });

export const DetalleCategoriaPage = () => {
    const { idCategoria } = useParams();
    const [data, setData] = useState<TareasCategoria | null>(null);
    const [error, setError] = useState(false);
    const [sel, setSel] = useState<number | null>(null);

    useEffect(() => {
    let activo = true;
    obtenerTareasCategoria(Number(idCategoria))
        .then((d) => {
        if (!activo) return;
        setData(d);
        setSel(null);
        })
        .catch(() => activo && setError(true));
    return () => { activo = false; };
    }, [idCategoria]);

    if (error) return <p className="stats-error-text">No se pudieron cargar las tareas de esta categoría.</p>;
    if (!data) return <p className="stats-vacio">Cargando…</p>;

    const { tareas } = data;
    const t = tareas.find((x) => x.id_tarea === sel) ?? null;
    const eficientes = tareas.filter((x) => x.estado === "eficiente").length;
    const conRetraso = tareas.filter((x) => x.con_retraso).length;
    const maximo = t ? Math.max(t.tiempo_estimado, t.tiempo_real) : 0;

    return (
    <div className="stats-page">
        <Link to="/estadisticas" className="tareas-grupo-volver">← Volver a Estadísticas</Link>
        <h1>{data.categoria}</h1>

        {tareas.length === 0 ? (
        <p className="stats-vacio">Aún no hay tareas completadas con tiempo registrado en esta categoría.</p>
        ) : (
        <div className="stats-cat-detalle">
            <section aria-label="Tareas analizadas">
                <h2 className="stats-seccion-titulo">Tareas analizadas (últimas {tareas.length})</h2>
                <ul className="stats-cat-lista">
                    {tareas.map((x) => (
                    <li key={x.id_tarea}>
                        <button
                        type="button"
                        className="stats-cat-item"
                        aria-pressed={x.id_tarea === sel}
                        onClick={() => setSel((actual) => (actual === x.id_tarea ? null : x.id_tarea))}
                        >
                        <span className="stats-nombre">{x.nombre}</span>
                        <span className={`stats-chip ${x.estado === "eficiente" ? "stats-chip--ok" : "stats-chip--deficiente"}`}>
                            {x.estado === "eficiente" ? "Eficiente" : "Deficiente"}
                        </span>
                        </button>
                    </li>
                    ))}
                </ul>
            </section>

            <div className="stats-cat-lateral">
                <aside className="stats-cat-resumen" aria-label="Resumen de la categoría">
                    <dl className="stats-detalle-lista">
                        <div><dt>Tareas analizadas</dt><dd>{tareas.length}</dd></div>
                        <div><dt>Eficientes</dt><dd>{eficientes}</dd></div>
                        <div><dt>Con retraso</dt><dd>{conRetraso}</dd></div>
                    </dl>
                </aside>

                {t && (
                <article className="stats-cat-tarea" aria-label={`Estadísticas de ${t.nombre}`}>
                    <h3>{t.nombre}</h3>
                    <span className="stats-barra-fila">
                        <span className="stats-barra-etiqueta">Estimado</span>
                        <BarraBloques valor={t.tiempo_estimado} maximo={maximo} />
                        <span className="stats-barra-valor">{formatearDuracion(t.tiempo_estimado)}</span>
                    </span>
                    <span className="stats-barra-fila">
                        <span className="stats-barra-etiqueta">Real</span>
                        <BarraBloques
                            valor={t.tiempo_real}
                            maximo={maximo}
                            clase={t.estado === "eficiente" ? "stats-barra--ok" : "stats-barra--neutra"}
                        />
                        <span className="stats-barra-valor">{formatearDuracion(t.tiempo_real)}</span>
                    </span>
                    <dl className="stats-detalle-lista">
                        <div><dt>Dificultad estimada</dt><dd>{t.dificultad_estimada}</dd></div>
                        <div><dt>Dificultad real</dt><dd>{t.dificultad_real ?? "—"}</dd></div>
                        <div><dt>Entrega</dt><dd>{fecha(t.fecha_entrega)}</dd></div>
                        <div>
                            <dt>Completada</dt>
                            <dd>{fecha(t.fecha_completado)}{t.con_retraso && <span className="stats-vencidas"> · con retraso</span>}</dd>
                        </div>
                    </dl>

                    <h4 className="stats-seccion-titulo">Sesiones del cronómetro ({t.sesiones.length})</h4>
                    {t.sesiones.length === 0 ? (
                    <p className="stats-vacio">Sin sesiones registradas.</p>
                    ) : (
                    <ul className="stats-cat-sesiones">
                        {t.sesiones.map((s, i) => (
                        <li key={i}>
                            <span>{fecha(s.inicio)}{s.fin && ` → ${fecha(s.fin)}`}</span>
                            <strong>{formatearDuracion(s.duracion_min)}</strong>
                        </li>
                        ))}
                    </ul>
                    )}
                </article>
                )}
            </div>
        </div>
        )}
    </div>
    );
};