import { Link } from "react-router-dom";
import React, {Fragment, useId, useMemo, useState} from "react";
import type { MejoraTiempo, RecomendacionDificultad, RendimientoCategoria } from "../../types/estadisticas";
import { formatearDuracion } from "../../utils/formatearDuracion";
import { TendenciaTiempo } from "./TendenciaTiempo";

const MIN_TAREAS=3
const BLOQUES=10;

const TEXTO_TENDENCIA: Record<MejoraTiempo, string>={
    mejora:'Más rápido',
    estable:'Estable',
    empeora:'Más lento',
};

const TEXTO_RECOMENDACION:Record<RecomendacionDificultad, string>={
    subir:'Subir dificultad',
    mantener:'Mantener dificultad',
    bajar:'Bajar dificultad',
    sin_datos:'Sin datos',
};

export const BarraBloques:React.FC<{valor:number; maximo:number; clase?:string}>= ({valor, maximo, clase='',})=>{
    const llenos = maximo >0 ? Math.round((valor/maximo)*BLOQUES):0;
    return(
        <span className={`stats-barra ${clase}`} aria-hidden="true">
            {Array.from({length:BLOQUES},(_,i)=>(
                <span key={i} className={`stats-barra-bloque ${i<llenos ? 'stats-barra-bloque--lleno':''}`}
                />
            ))}
        </span>
    );
};

function ConteosCategoria({ categoria }: { categoria: RendimientoCategoria }) {
    const { completadas_con_retraso: retrasos, vencidas_sin_completar: vencidas } = categoria;
    if (retrasos === undefined && vencidas === undefined) {
        return <td data-label="Retrasos">—</td>;
    }
    return (
        <td data-label="Retrasos">
            {retrasos ?? '—'} con retraso
            <span className={vencidas ? 'stats-vencidas' : 'stats-sub'}>
                {' · '}{vencidas ?? '—'} {vencidas === 1 ? 'vencida' : 'vencidas'}
            </span>
        </td>
    );
}

const FilaCategoria: React.FC<{c: RendimientoCategoria}>=({ c })=>{
    const [abierta, setAbierta]=useState(false);
    const idDetalle=useId();
    const insuficiente=c.estado === 'insuficiente';
    const nivel= Math.min(5, Math.max(1, Math.round(c.dificultad_estimada_prom || 1)));
    const maximo = Math.max(c.tiempo_estimado_prom, c.tiempo_real_prom);
    const faltan = Math.max(0, MIN_TAREAS - c.total_tareas);
    const estiloTono = {'--tono':`var(--pixel-nivel-${nivel})`} as React.CSSProperties;

    if (insuficiente){
        return(
            <tr className="stats-fila stats-fila--insuficiente" style={estiloTono}>
                <th scope="row" className="stats-celda-nombre">
                    <span className="stats-nombre">{c.categoria}</span>
                    <span className="stats-sub">
                        Faltan {faltan} {faltan === 1 ? 'tarea completada' : 'tareas completadas'} con tiempo registrado.
                    </span>
                </th>
                <td data-label="Tiempo">—</td>
                <td data-label="Tendencia">—</td>
                <td data-label="Dificultad">—</td>
                <ConteosCategoria categoria={c} />
            </tr>
        );
    }
    const eficiente= c.estado==='eficiente';
    const serie = c.serie_tiempos_min;

    return(
        <Fragment>
            <tr className="stast-fila" style={estiloTono}>
                <th scope="row" className="stats-celda-nombre">
                    <button
                    type="button"
                    className="stats-fila-boton"
                    aria-expanded={abierta}
                    aria-controls={idDetalle}
                    onClick={()=>setAbierta((v)=>!v)}
                    >
                        <span className="stats-nombre">{c.categoria}</span>
                        <span className={`stats-chip ${eficiente ?'stats-chip--ok':'stats-chip--deficiente'}`}>
                            {eficiente ? 'Eficiente':'Deficiente'}
                        </span>
                    </button>
                </th>
                <td data-label="Tiempo">
                    
                    <span className="stats-barra-fila">
                    <span className="stats-barra-etiqueta">Estimado</span>
                    <BarraBloques valor={c.tiempo_estimado_prom} maximo={maximo} />
                    <span className="stats-barra-valor">{formatearDuracion(c.tiempo_estimado_prom)}</span>
                    </span>
                    <span className="stats-barra-fila">
                    <span className="stats-barra-etiqueta">Real</span>
                    <BarraBloques
                        valor={c.tiempo_real_prom}
                        maximo={maximo}
                        clase={eficiente ? 'stats-barra--ok' : 'stats-barra--neutra'}
                    />
                    <span className="stats-barra-valor">{formatearDuracion(c.tiempo_real_prom)}</span>
                    </span>
                </td>

                <td data-label="Tendencia">
                    {c.mejora_tiempo ? (
                    <>
                        {TEXTO_TENDENCIA[c.mejora_tiempo]}
                        {c.variacion_tiempo_pct !== null && c.variacion_tiempo_pct !== 0 && (
                        <span className="stats-sub"> {Math.abs(c.variacion_tiempo_pct).toLocaleString('es-CO')} %</span>
                        )}
                        {serie && serie.length > 1 && (
                            <div><TendenciaTiempo minutos={serie} /></div>
                        )}
                    </>
                    ) : (
                    <span className="stats-sub">—</span>
                    )}
                </td>
                <td data-label="Dificultad">
                    <span
                    className={`stats-chip ${
                        c.recomendacion === 'subir' || c.recomendacion === 'bajar'
                        ? 'stats-chip--accion'
                        : 'stats-chip--neutro'
                    }`}
                    >
                    {TEXTO_RECOMENDACION[c.recomendacion]}
                    </span>
                </td>
                
                <ConteosCategoria categoria={c} />
                </tr>
                {abierta && (
                <tr className="stats-detalle" id={idDetalle} style={estiloTono}>
                  <td colSpan={5}>
                    <dl className="stats-detalle-lista">
                      <div><dt>Tareas analizadas</dt><dd>{c.total_tareas}</dd></div>
                      <div><dt>Dificultad estimada</dt><dd>{c.dificultad_estimada_prom.toFixed(1)}</dd></div>
                      <div>
                        <dt>Dificultad real</dt>
                        <dd>{c.dificultad_real_prom !== null ? c.dificultad_real_prom.toFixed(1) : '—'}</dd>
                        </div>
                    </dl>
                    <Link className="stats-chip stats-chip--accion" to={`/estadisticas/categoria/${c.id_categoria}`}>
                      Ver tareas
                    </Link>
                    </td>
                </tr>
                )}
            </Fragment>
            );
        };

interface Props {
  categorias: RendimientoCategoria[];
}

export const TablaCategorias: React.FC<Props> = ({ categorias }) => {
  const [filtro, setFiltro] = useState('todas');
  const idFiltro = useId();

  const visibles = useMemo(
    () => (filtro === 'todas' ? categorias : categorias.filter((c) => c.categoria === filtro)),
    [categorias, filtro],
  );

  return (
    <section className="stats-seccion" aria-labelledby="stats-cat-titulo">
      <div className="stats-seccion-cabecera">
        <h2 id="stats-cat-titulo">Rendimiento por categoría</h2>
        <label htmlFor={idFiltro} className="stats-filtro">
          Categoría
          <select id={idFiltro} value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="todas">Todas</option>
            {categorias.map((c) => (
              <option key={c.categoria} value={c.categoria}>{c.categoria}</option>
            ))}
          </select>
        </label>
      </div>

      {visibles.length === 0 ? (
        <p className="stats-vacio">
          Completa tareas con el cronómetro activo para ver tu rendimiento por categoría.
        </p>
      ) : (
        <div className="stats-tabla-marco">
          <table className="stats-tabla">
            <thead>
              <tr>
                <th scope="col">Categoría</th>
                <th scope="col">Tiempo</th>
                <th scope="col">Tendencia</th>
                <th scope="col">Dificultad</th>
                <th scope="col">Retrasos</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((c) => (
                <FilaCategoria key={c.id_categoria} c={c} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};