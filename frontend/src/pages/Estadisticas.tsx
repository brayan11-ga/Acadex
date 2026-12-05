// src/pages/Estadisticas.tsx
import React, { useEffect, useState } from 'react';
import { obtenerEstadisticas } from '../services/estadisticasService';
import { listarMisGrupos } from '../services/grupos';
import type { GrupoConRol } from '../types/grupo';
import type { ResumenEstadisticas } from '../types/estadisticas';
import {EstadisticasGrupal} from '../components/estadisticas/EstadisticasGrupal';
import { MetaSemanalTira } from '../components/estadisticas/MetaSemanalTira'; 
import { TablaCategorias } from '../components/estadisticas/TablaCategorias' 
import { StatisticsPageLoadingSkeleton } from '../components/skeletons/LoadingSkeletons';

// Importamos los estilos independientes
import '../styles/estadisticas.css';

type Vista= 'individual' | 'grupal'

export const Estadisticas: React.FC = () => {
  const [data, setData] = useState<ResumenEstadisticas | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [vista, setVista]=useState<Vista>('individual');
  const [grupos, setGrupos] = useState<GrupoConRol[] | null>(null);
  const [errorGrupos, setErrorGrupos] = useState(false);

  useEffect(() => {
    obtenerEstadisticas()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError('No se pudieron cargar las estadísticas.');
        setLoading(false);
        console.error(err);
      });
  }, []);

  useEffect(() => {
    let activo = true;
    listarMisGrupos()
      .then((resultado) => {
        if (activo) setGrupos(resultado);
      })
      .catch(() => {
        if (activo) setErrorGrupos(true);
      });
    return () => { activo = false; };
  }, []);

  if (loading) {
    return <StatisticsPageLoadingSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="stats-page stats-state-container stats-error-text">
        {error || 'Error al cargar datos'}
      </div>
    );
  }

  return (
    <div className="stats-page">
      <header className="stats-header">
        <h1>Estadísticas</h1>
        <div className="stats-tabs" role="tablist" aria-label="Tipo de estadísticas">
          {(['individual', 'grupal'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={vista === v}
              disabled={v === 'grupal' && !grupos?.length}
              className={`stats-tab${vista === v ? ' stats-tab--activa' : ''}`}
              onClick={() => setVista(v)}
            >
              {v === 'individual' ? 'Individual' : 'Grupal'}
            </button>
          ))}
        </div>
      </header>

      {errorGrupos && <p className="stats-error-text" role="status">No se pudieron cargar tus grupos.</p>}
      {grupos?.length === 0 && (
        <p className="stats-vacio" role="status">Aún no perteneces a ningún grupo. Únete o crea uno en Mis Grupos.</p>
      )}
      {vista === 'grupal' && grupos?.length ? (
        <EstadisticasGrupal grupos={grupos} />
      ) : (
        <>
          <MetaSemanalTira data={data.meta_semanal} />
          <TablaCategorias categorias={data.categorias} />
        </>
      )}
    </div>
  );
};
