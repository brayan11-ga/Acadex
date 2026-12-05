import React from 'react';
import type { ProgresoGrupo } from '../../types/estadisticas';
import type { Integrante } from '../../types/grupo';

const PALETA=["#2f6fde", "#e07b00", "#1f9d6b", "#c2398b", "#7a4dd8", "#0e9aa7", "#b98f00", "#d64545"];
const COLOR_DESCONOCIDO="#6b7280";

export interface Props {
    nombreGrupo: string;
    progreso: ProgresoGrupo;
    integrantes: Integrante[];
}

const nombreCorto=(correo:string)=>correo.split("@")[0];
const colorDe =(color:string)=>({ "--c": color} as React.CSSProperties);

export const ProgresoGrupoTira:React.FC<Props>=({nombreGrupo, progreso, integrantes})=>{
    const ordenados=[...integrantes].sort((a,b)=>a.id_integrante - b.id_integrante);

    const info =(idUsuario:number)=>{
        const i =ordenados.findIndex((m)=>m.id_usuario===idUsuario);
        if (i<0) return{nombre:"Ex integrante", color: COLOR_DESCONOCIDO};
        return {nombre:nombreCorto(ordenados[i].correo_electronico), color:PALETA[i% PALETA.length]};
    };
    
    const leyenda=ordenados.map((m)=>{
    let asignadas=0, completado=0, vencidas=0;
    for (const t of progreso.tareas){
        for (const p of t.integrantes){
            if(p.id_usuario !==m.id_usuario)continue;
            asignadas +=1;
            if (p.completado) completado +=1;
            else if (t.vencida) vencidas +=1;
        }
    }
    return {id: m.id_usuario, ...info(m.id_usuario), asignadas, completado, vencidas, correo:m.correo_electronico};
});

    const {total_tareas: total, tareas_completadas:completas}=progreso;
    const porcentaje=total>0? Math.round((completas / total)* 100):0;
    const vencidas = progreso.tareas_vencidas;

    return (
    <section className="stats-meta" aria-labelledby="stats-grupo-titulo">
        <h2 id="stats-grupo-titulo" className="stats-meta-titulo">Progreso de {nombreGrupo}</h2>

        {total === 0 ? (
        <p className="stats-vacio">Este grupo aún no tiene tareas.</p>
        ) : (
        <>
            <ul className="stats-grupo-tira">
            {progreso.tareas.map((t) => {
                const hechas = t.integrantes.filter((p) => p.completado);
                const quienes = hechas.map((p) => info(p.id_usuario).nombre).join(", ");
                const base = t.integrantes.length === 0
                    ? `${t.nombre}: sin integrantes asignados`
                    : `${t.nombre}: ${hechas.length} de ${t.integrantes.length} partes completadas${quienes ? ` (${quienes})` : ""}`;
                const titulo = t.vencida ? `${base} · VENCIDA` : base;
                return (
                <li key={t.id_tarea}
                    className={`stats-grupo-bloque${t.vencida ? " stats-grupo-bloque--vencida" : ""}`}
                    title={titulo} aria-label={titulo}>
                    {t.integrantes.length === 0 ? (
                    <span className="stats-grupo-franja stats-grupo-franja--pendiente" style={colorDe(COLOR_DESCONOCIDO)} />
                    ) : (
                    t.integrantes.map((p) => (
                        <span
                        key={p.id_usuario}
                        className={`stats-grupo-franja${p.completado ? "" : " stats-grupo-franja--pendiente"}`}
                        style={colorDe(info(p.id_usuario).color)}
                        />
                    ))
                    )}
                </li>
                );
            })}
            </ul>

            <p className="stats-meta-texto">
            <strong>{completas} de {total}</strong> tareas completadas por todos sus asignados ({porcentaje} %).
            </p>
            {vencidas > 0 && (
                <p className="stats-vencidas">
                <strong>{vencidas}</strong> {vencidas === 1 ? "tarea vencida" : "tareas vencidas"} sin completar.
                </p>
            )}

            <ul className="stats-grupo-leyenda">
            {leyenda.map((l) => (
                <li key={l.id} title={l.correo}>
                <span className="stats-grupo-chip" style={colorDe(l.color)} />
                {l.nombre}
                <span className="stats-grupo-conteo">
                    {l.asignadas === 0 ? "sin tareas" : `${l.completado}/${l.asignadas}`}
                </span>
                {l.vencidas > 0 && (
                    <span className="stats-vencidas">{l.vencidas} vencida{l.vencidas > 1 ? "s" : ""}</span>
                )}
                </li>
            ))}
            </ul>
            <p className="stats-grupo-nota">Sólido: parte completada. Rayado: parte pendiente.</p>
            {(() => {
                const filas = progreso.tareas
                    .map((t) => {
                        const completa = t.integrantes.length > 0 && t.integrantes.every((p) => p.completado);
                        return { t, completa, vencida: t.vencida };
                    })
                    .sort((a, b) => Number(b.vencida) - Number(a.vencida));
                const pendientes = total - completas - vencidas;
    
                return (
                    <div className="stats-cat-detalle estadisticas-grupal">
                        <div>
                            <h3 className="stats-seccion-titulo">Tareas del grupo ({filas.length})</h3>
                            <ul className="stats-cat-lista">
                                {filas.map(({ t, completa, vencida }) => (
                                    <li key={t.id_tarea} className="stats-cat-item">
                                        <span className="stats-cat-nombre">{t.nombre}</span>
                                        {completa ? (
                                            <span className="stats-chip stats-chip--ok">Completada</span>
                                        ) : vencida ? (
                                            <span className="stats-chip stats-chip--vencida">Vencida</span>
                                        ) : (
                                            <span className="stats-chip stats-chip--neutro">Pendiente</span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <aside className="stats-cat-lateral">
                            <div className="stats-cat-resumen">
                                <dl className="stats-detalle-lista">
                                    <div><dt>Tareas</dt><dd>{total}</dd></div>
                                    <div><dt>Completadas</dt><dd>{completas}</dd></div>
                                    <div><dt>Vencidas</dt><dd>{vencidas}</dd></div>
                                    <div><dt>Pendientes</dt><dd>{pendientes}</dd></div>
                                </dl>
                            </div>
                        </aside>
                    </div>
                );
            })()}
        </>
        )}
    </section>
    );
};
