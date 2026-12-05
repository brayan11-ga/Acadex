import React, { useEffect, useState } from "react";
import { listarMisGrupos, obtenerIntegrantes } from "../../services/grupos";
import { obtenerProgresoGrupo } from "../../services/estadisticasService";
import type { GrupoConRol, Integrante } from "../../types/grupo";
import type { ProgresoGrupo } from "../../types/estadisticas";
import '../../styles/tarjetas.css'
import { ProgresoGrupoTira } from "./ProgresoGrupoTira";

export const EstadisticasGrupal: React.FC = () => {
    const [grupos, setGrupos] = useState<GrupoConRol[]>([]);
    const [idGrupo, setIdGrupo] = useState<number | null>(null);
    const [cargandoGrupos, setCargandoGrupos] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [resultado, setResultado]=useState<{
        id:number;
        progreso:ProgresoGrupo | null;
        integrantes:Integrante[];
        error:boolean;
    }| null>(null);

    useEffect(() => {
    let activo = true;
    listarMisGrupos()
        .then((g) => {
        if (!activo) return;
        setGrupos(g);
        setIdGrupo(g[0]?.id_grupo ?? null);
        })
        .catch(() => {
        if (activo) setError("No se pudieron cargar tus grupos.");
        })
        .finally(() => {
        if (activo) setCargandoGrupos(false);
        });
    return () => {
        activo = false;
    };
    }, []);

    useEffect(() => {
        if (idGrupo === null) return;
        let activo = true;
        Promise.all([obtenerProgresoGrupo(idGrupo), obtenerIntegrantes(idGrupo)])
            .then(([p, i])=>{
                if (activo) setResultado({id:idGrupo,progreso:p, integrantes: i, error:false});
            })
            .catch(()=>{
                if(activo)setResultado({id: idGrupo, progreso:null, integrantes:[], error:true});
            });
        return()=>{
            activo=false;
        };
    },[idGrupo]);

    const actual = resultado?.id === idGrupo ? resultado : null;
    const cargando = idGrupo !== null && actual === null;
    const progreso = actual?.progreso ?? null;
    const integrantes = actual?.integrantes ?? [];
    const errorProgreso = actual?.error ? "No se pudo cargar el progreso del grupo." : null;


    if (cargandoGrupos) return <p className="stats-vacio">Cargando grupos...</p>;
    if (grupos.length === 0) {
    return <p className="stats-vacio">Aún no perteneces a ningún grupo. Únete o crea uno en Mis Grupos.</p>;
    }

    const grupo = grupos.find((g) => g.id_grupo === idGrupo);

    return (
    <>
        {grupos.length > 1 && (
        <label className="stats-grupo-selector">
            Grupo
            <select value={idGrupo ?? ""} onChange={(e) => setIdGrupo(Number(e.target.value))}>
            {grupos.map((g) => (
                <option key={g.id_grupo} value={g.id_grupo}>{g.nombre_grupo}</option>
            ))}
            </select>
        </label>
        )}

        {(error ?? errorProgreso) && <p className="stats-error-text">{error ?? errorProgreso}</p>}
        {cargando && <p className="stats-vacio">Cargando progreso...</p>}
        {progreso && grupo && (
        <ProgresoGrupoTira nombreGrupo={grupo.nombre_grupo} progreso={progreso} integrantes={integrantes} />
        )}
    </>
    );
};