import React, { useEffect, useState } from "react";
import { listarMisGrupos, obtenerIntegrantes } from "../../services/grupos";
import { obtenerProgresoGrupo } from "../../services/estadisticasService";
import type { GrupoConRol, Integrante } from "../../types/grupo";
import type { ProgresoGrupo } from "../../types/estadisticas";
import { ProgresoGrupoTira } from "./ProgresoGrupoTira";

export const EstadisticasGrupal: React.FC = () => {
    const [grupos, setGrupos] = useState<GrupoConRol[]>([]);
    const [idGrupo, setIdGrupo] = useState<number | null>(null);
    const [progreso, setProgreso] = useState<ProgresoGrupo | null>(null);
    const [integrantes, setIntegrantes] = useState<Integrante[]>([]);
    const [cargandoGrupos, setCargandoGrupos] = useState(true);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState<string | null>(null);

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
        setCargando(true);
        setError(null);
        setProgreso(null);
        Promise.all([obtenerProgresoGrupo(idGrupo), obtenerIntegrantes(idGrupo)])
        .then(([p, i]) => {
        if (!activo) return;
        setProgreso(p);
        setIntegrantes(i);
        })
        .catch(() => {
        if (activo) setError("No se pudo cargar el progreso del grupo.");
        })
        .finally(() => {
        if (activo) setCargando(false);
        });
    return () => {
        activo = false;
    };
    }, [idGrupo]);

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

        {error && <p className="stats-error-text">{error}</p>}
        {cargando && <p className="stats-vacio">Cargando progreso...</p>}
        {progreso && grupo && (
        <ProgresoGrupoTira nombreGrupo={grupo.nombre_grupo} progreso={progreso} integrantes={integrantes} />
        )}
    </>
    );
};