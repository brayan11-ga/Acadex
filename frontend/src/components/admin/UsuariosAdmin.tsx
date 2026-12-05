import { useState } from 'react';
import { AdminTableLoadingSkeleton } from '../skeletons/LoadingSkeletons';
import { EmptyState } from '../ui/EmptyState';
import { usuariosConfig } from '../../services/entidadesConfig';
import type { Usuarios } from '../../services/entidadesConfig';
import { formatearFecha } from '../../utils/formatoFecha';

interface Props {
    filas: Usuarios[];
    totalSinFiltro: number;
    cargando: boolean;
    onEliminar: (fila: Usuarios) => void;
    onRestablecer: (fila: Usuarios) => void;
}

export const UsuariosAdmin = ({ filas, totalSinFiltro, cargando, onEliminar, onRestablecer }: Props) => {
    const [seleccionId, setSeleccionId] = useState<number | null>(null);

    if (cargando) {
        return <AdminTableLoadingSkeleton columns={usuariosConfig.columnas.map((c) => c.label)} hasActions={false} />;
    }
    if (filas.length === 0) {
        const sinUsuarios = totalSinFiltro === 0;
        return (
            <EmptyState
                className="empty-state--compact"
                title={sinUsuarios ? usuariosConfig.emptyState!.title : 'Ningún usuario coincide'}
                description={sinUsuarios ? usuariosConfig.emptyState!.description : 'Prueba con otro correo.'}
            />
        );
    }

    const u = filas.find((f) => f.id_usuario === seleccionId) ?? null;

    return (
        <div className="usuarios-admin stats-cat-detalle">
            <section aria-label="Usuarios">
                <h2 className="stats-seccion-titulo">Usuarios ({filas.length})</h2>
                <ul className="stats-cat-lista">
                    {filas.map((f) => (
                        <li key={f.id_usuario}>
                            <button
                                type="button"
                                className="stats-cat-item"
                                aria-pressed={f.id_usuario === seleccionId}
                                onClick={() => setSeleccionId((a) => (a === f.id_usuario ? null : f.id_usuario))}
                            >
                                <span className="stats-nombre">{f.correo_electronico}</span>
                                <span className={`stats-chip ${f.es_admin ? 'stats-chip--ok' : ''}`}>
                                    {f.es_admin ? 'Admin' : 'Usuario'}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <div className="stats-cat-lateral">
                {u && (
                    <article className="stats-cat-tarea" aria-label="Detalle del usuario">
                        <h3>{u.correo_electronico}</h3>
                        <dl className="stats-detalle-lista">
                            <div><dt>ID</dt><dd>{u.id_usuario}</dd></div>
                            <div><dt>Rol</dt><dd>{u.es_admin ? 'Administrador' : 'Usuario'}</dd></div>
                            <div><dt>Cuenta creada</dt><dd>{formatearFecha(u.fecha_registro)}</dd></div>
                        </dl>
                        <div className="usuarios-acciones">
                            <button type="button" className="btn btn-secundario" onClick={() => onRestablecer(u)}>
                                Restablecer contraseña
                            </button>
                            <button type="button" className="btn btn-peligro" onClick={() => onEliminar(u)}>
                                Eliminar
                            </button>
                        </div>
                    </article>
                )}
            </div>
        </div>
    );
};

export default UsuariosAdmin;