// src/pages/Estadisticas.tsx
import React, { useEffect, useState } from 'react';
import { obtenerEstadisticas } from '../services/estadisticasService';
import type { ResumenEstadisticas } from '../types/estadisticas';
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
              className={`stats-tab${vista === v ? ' stats-tab--activa' : ''}`}
              onClick={() => setVista(v)}
            >
              {v === 'individual' ? 'Individual' : 'Grupal'}
            </button>
          ))}
        </div>
      </header>

      {vista === 'individual' ? (
        <>
          <MetaSemanalTira data={data.meta_semanal} />
          <TablaCategorias categorias={data.categorias} />
        </>
      ) : (
        <p className="stats-vacio">
          Las estadísticas de grupo estarán aquí cuando el backend las exponga.
        </p>
      )}
    </div>
  );
};
