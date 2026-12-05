import React, { useEffect, useState } from "react";
import { obtenerIntegrantes } from "../../services/grupos";
import { obtenerProgresoGrupo } from "../../services/estadisticasService";
import type { GrupoConRol, Integrante } from "../../types/grupo";
import type { ProgresoGrupo } from "../../types/estadisticas";
import '../../styles/tarjetas.css'
import { ProgresoGrupoTira } from "./ProgresoGrupoTira";

export const EstadisticasGrupal: React.FC<{ grupos: GrupoConRol[] }> = ({ grupos }) => {
    const [idSeleccionado, setIdSeleccionado] = useState<number | null>(null);
    const idGrupo = idSeleccionado ?? grupos[0]?.id_grupo ?? null;
    const [resultado, setResultado]=useState<{
        id:number;
        progreso:ProgresoGrupo | null;
        integrantes:Integrante[];
        error:boolean;
    }| null>(null);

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


    const grupo = grupos.find((g) => g.id_grupo === idGrupo);

    return (
    <>
        {grupos.length > 1 && (
        <label className="stats-grupo-selector">
            Grupo
            <select value={idGrupo ?? ""} onChange={(e) => setIdSeleccionado(Number(e.target.value))}>
            {grupos.map((g) => (
                <option key={g.id_grupo} value={g.id_grupo}>{g.nombre_grupo}</option>
            ))}
            </select>
        </label>
        )}

        {errorProgreso && <p className="stats-error-text">{errorProgreso}</p>}
        {cargando && <p className="stats-vacio">Cargando progreso...</p>}
        {progreso && grupo && (
        <ProgresoGrupoTira nombreGrupo={grupo.nombre_grupo} progreso={progreso} integrantes={integrantes} />
        )}
    </>
    );
};