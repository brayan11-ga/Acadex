import React from "react";
import type { MetaSemanal } from "../../types/estadisticas";

const MAX_BLOQUES=20;

interface Props{
    data: MetaSemanal;
}

export const MetaSemanalTira:React.FC<Props>=({data})=>{
    const {completadas, total, porcentaje, tendencia}=data;
    const bloques=Math.min(total, MAX_BLOQUES);
    const llenos= total>MAX_BLOQUES ? Math.round((completadas /total)* MAX_BLOQUES):completadas;

    return (
    <section className="stats-meta" aria-labelledby="stats-meta-titulo">
        <h2 id="stats-meta-titulo" className="stats-meta-titulo">Esta semana</h2>
        {total === 0 || porcentaje === null ? (
        <p className="stats-vacio">— · No tienes tareas con entrega esta semana.</p>
        ) : (
        <>
            <div
            className="stats-tira"
            role="img"
            aria-label={`${completadas} de ${total} tareas completadas`}
            >
            {Array.from({ length: bloques }, (_, i) => (
                <span
                key={i}
                className={`stats-bloque${i < llenos ? ' stats-bloque--lleno' : ''}`}
                style={{ '--i': i } as React.CSSProperties}
                />
            ))}
            </div>
            <p className="stats-meta-texto">
            <strong>{completadas} de {total}</strong> tareas completadas ({porcentaje} %).
            {tendencia ? ` ${tendencia}` : <span aria-label="Sin datos de la semana anterior"> —</span>}
            </p>
        </>
        )}
    </section>
    );
};