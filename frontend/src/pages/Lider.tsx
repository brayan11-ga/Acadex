// Ruta: frontend/src/pages/Lider.tsx
import { Fragment, useEffect, useState, useCallback } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import {
    listarMisGrupos,
    obtenerIntegrantes,
    expulsarIntegrante,
    eliminarGrupo,
    regenerarCodigoAcceso,
    transferirLiderazgo,
} from '../services/grupos';
import type { GrupoConRol, Integrante } from '../types/grupo';
import { obtenerIdUsuarioActual } from '../utils/jwt';
import { GroupMembersLoadingSkeleton } from '../components/skeletons/LoadingSkeletons';
import { ModalConfirmacion } from '../components/layout/ModalConfirmacion';
import '../styles/group-detail.css';
import '../styles/create-group-modal.css';

function mensajeTransferencia(error: unknown): string {
    const mensaje = error instanceof Error ? error.message.trim() : "";
    const normalizado = mensaje.toLowerCase();
    if (normalizado.includes("permiso")) {
        return "No tienes permiso para transferir el liderazgo.";
    }
    if (normalizado.includes("no pertenece")) {
        return "Ese usuario ya no pertenece al grupo.";
    }
    if (normalizado.includes("grupo no encontrado")) {
        return "El grupo ya no existe.";
    }
    return mensaje || "No se pudo transferir el liderazgo.";
}

function formatearTiempoRestante(segundos: number): string {
    const minutos = Math.floor(segundos / 60);
    const resto = segundos % 60;
    return `${String(minutos).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

function Lider(){
    const {idGrupo}=useParams();
    const id=Number(idGrupo);
    const navigate=useNavigate();
    const idUsuarioActual=obtenerIdUsuarioActual();

    const [grupo, setGrupo]=useState<GrupoConRol | null>(null);
    const [Integrantes, setIntegrantes] =useState<Integrante[]>([]);
    const [cargando, setCargando]= useState(true);
    const [error, setError]= useState<string | null >(null);
    const [copiado, setCopiado]=useState(false);
    const [regenerando, setRegenerando]=useState(false);
    const [errorRegenerar, setErrorRegenerar]=useState<string | null>(null);
    const [segundosRestantes, setSegundosRestantes]=useState<number | null>(null);
    const [mostrarSelector, setMostrarSelector]=useState(false);
    const [idSeleccionado, setIdSeleccionado]=useState<number | null>(null);
    const [mostrarConfirmacion, setMostrarConfirmacion]=useState(false);
    const [transferiendo, setTransferiendo]=useState(false);
    const [errorTransferencia, setErrorTransferencia]=useState<string | null>(null);
    const [transferido, setTransferido]=useState(false);

    const cargar = useCallback(async()=>{
        try{
            const [grupo, miembros]= await Promise.all([
                listarMisGrupos(),
                obtenerIntegrantes(id),
            ]);
            setGrupo(grupo.find((g)=> g.id_grupo===id)?? null);
            setIntegrantes(miembros);
            setError(null);
        } catch{
            setError("No se encontro el panel");
        } finally{
            setCargando(false);
        }
    },[id]);
    useEffect(()=>{
        cargar();
    },[cargar]);

    useEffect(()=>{
        setSegundosRestantes(grupo?.segundos_restantes_codigo ?? null);
    }, [grupo?.segundos_restantes_codigo]);

    const contadorActivo = segundosRestantes !== null && segundosRestantes > 0;
    useEffect(()=>{
        if (!contadorActivo) return;
        const intervalo = setInterval(()=>{
            setSegundosRestantes((prev)=> (prev !== null && prev > 0 ? prev - 1 : 0));
        }, 1000);
        return ()=> clearInterval(intervalo);
    }, [contadorActivo]);

    const handleKick=async (idUsuario:number)=>{
        if (!window.confirm("¿expulsar a este integrante del grupo?")) return;
        try{
            await expulsarIntegrante(id, idUsuario);
            await cargar();
        }catch{
            setError("No se logro expulsar al integrante");
        }
    };
    const handleDelete = async () => {
    if (!window.confirm("¿Eliminar este grupo? Esta acción no se puede deshacer.")) return;
    try {
        await eliminarGrupo(id);
        navigate("/grupos");
    } catch {
        setError("No se logró eliminar el grupo");
    }
};
    const copiarCodigo = async()=>{
        if (!grupo || !grupo.codigo_acceso) return;
        await navigator.clipboard.writeText(grupo.codigo_acceso);
        setCopiado(true);
        setTimeout(()=>setCopiado(false),2000);
    };

    const handleRegenerar = async()=>{
        if (!grupo) return;
        const confirmado = window.confirm(
            "¿Regenerar el código de acceso? El código anterior dejará de funcionar de inmediato y no podrás volver a usarlo."
        );
        if (!confirmado) return;

        setRegenerando(true);
        setErrorRegenerar(null);
        try{
            const actualizado = await regenerarCodigoAcceso(id);
            setGrupo((prev)=> prev ? {
                ...prev,
                codigo_acceso: actualizado.codigo_acceso,
                fecha_expiracion_codigo: actualizado.fecha_expiracion_codigo,
                segundos_restantes_codigo: actualizado.segundos_restantes_codigo,
            } : prev);
            setSegundosRestantes(actualizado.segundos_restantes_codigo ?? null);
            setCopiado(false);
        }catch(error){
            setErrorRegenerar(
                error instanceof Error
                    ? error.message
                    : "No se logró regenerar el código de acceso"
            );
        }finally{
            setRegenerando(false);
        }
    };

    const idLiderActual = Integrantes.find((m) => m.rol === "lider")?.id_usuario ?? null;
    const integrantesDisponibles = Integrantes.filter((m) => m.id_usuario !== idLiderActual);
    // Hoy el Panel de líder solo se muestra al líder (la ruta redirige al resto),
    // así que esta es la misma condición de «quién puede transferir».
    const puedeTransferir = grupo?.rol === "lider";

    const abrirSelector = () => {
        setIdSeleccionado(null);
        setErrorTransferencia(null);
        setMostrarSelector(true);
    };

    const cerrarSelector = () => {
        if (transferiendo) return;
        setMostrarSelector(false);
        setMostrarConfirmacion(false);
    };

    const handleTransferir = async () => {
        if (idSeleccionado === null || transferiendo) return;
        setTransferiendo(true);
        setErrorTransferencia(null);
        try {
            const actualizado = await transferirLiderazgo(id, idSeleccionado);
            setTransferido(true);
            setGrupo((prev) =>
                prev ? { ...prev, ...actualizado, rol: "miembro" } : prev
            );
            setMostrarConfirmacion(false);
            setMostrarSelector(false);
            navigate(`/grupos/${id}`, { replace: true });
        } catch (err) {
            setMostrarConfirmacion(false);
            setErrorTransferencia(mensajeTransferencia(err));
            setTransferiendo(false);
        }
    };
    
    console.log({ idGrupo, id, cargando, error, grupo });
    if (Number.isNaN(id)) return<Navigate to="/grupos" replace/>;
    if (cargando) return <GroupMembersLoadingSkeleton label="Cargando el panel de líder" />;
    if (error) return <p>{error}</p>;
    if (!grupo || (grupo.rol !== "lider" && !transferido)) return <Navigate to="/grupos" replace/>;


    return (
    <section className="detail-view">
        <button className='detail-back' onClick={()=>navigate("/grupos")}>
        Volver a mis grupos
        </button>
        <header className='detail-header'>
        <div className='detail-header-info'>
        <h1 className='detail-title'>Panel de Líder — {grupo.nombre_grupo}</h1>
        <p className='detail.desc'>
        Codigo de acceso:<strong>{grupo.codigo_acceso ?? "—"}</strong>
        <span>
        {" · "}
        {segundosRestantes === null || segundosRestantes <= 0
            ? "Vencido"
            : `Vence en ${formatearTiempoRestante(segundosRestantes)}`}
        </span>
        <button className='detail-btn' onClick={copiarCodigo} disabled={regenerando}>
        {copiado ? "¡Copiado": "Copiar"}
        </button>
        <button className='detail-btn' onClick={handleRegenerar} disabled={regenerando}>
        {regenerando ? "Regenerando..." : "Regenerar código"}
        </button>
        </p>
        {errorRegenerar && <p className='detail-error'>{errorRegenerar}</p>}
        </div>
        <div className="detail-header-action">
        <button className="detail-btn detail-btn-danger" onClick={handleDelete}>
            Eliminar grupo
        </button>
        </div>
        </header>

        <div className='detail-members-block'>
        <h2 className='detail-section-title'>
            Integrantes<span className='detail-count'>{Integrantes.length}</span>
        </h2>
        <ul className='member-list'>
        {Integrantes.map((m)=>{
            const esYo = m.id_usuario === idUsuarioActual;
            const esLider = m.rol === "lider";
            return(
                <Fragment key={m.id_usuario}>
                <li className='member-row'>
                    <div className="member-info">
                        <span className="member-avatar" arial-hidden="true">
                        {m.correo_electronico.charAt(0).toUpperCase()}
                        </span>
                        <div className="member-text">
                            <span className="member-email">
                                {m.correo_electronico}
                                {esYo && <span className='member-you'>tu</span>}
                            </span>
                            <span className={`member-role member-role--${m.rol==="lider"?"leader":"member"}`}>
                                {m.rol === "lider"?"Lider":"Miembro"}
                            </span>
                        </div>
                    </div>
                    {esLider ? (
                        puedeTransferir && (
                            <button
                                type="button"
                                className="member-kick member-kick--transferir"
                                onClick={abrirSelector}
                                disabled={integrantesDisponibles.length === 0}
                                aria-label="Transferir liderazgo"
                            >
                                Transferir liderazgo
                            </button>
                        )
                    ) : (
                        !esYo && (
                            <button className='member-kick' onClick={()=>handleKick(m.id_usuario)}>
                                Expulsar
                            </button>
                        )
                    )}
                </li>
                {esLider && puedeTransferir && integrantesDisponibles.length === 0 && (
                    <li className="detail-error" role="status">
                        No hay a quién transferir el liderazgo. Si ya no se necesita, puede eliminarse el grupo.
                    </li>
                )}
                </Fragment>
            );
        })}
        </ul>
        </div>

        {mostrarSelector && (
            <div className="modal-overlay" role="presentation" onClick={cerrarSelector}>
                <div
                    className="modal-card"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="transferir-liderazgo-titulo"
                    onClick={(evento) => evento.stopPropagation()}
                >
                    <button
                        type="button"
                        className="modal-close"
                        onClick={cerrarSelector}
                        aria-label="Cerrar"
                        disabled={transferiendo}
                    >
                        ×
                    </button>
                    <h2 id="transferir-liderazgo-titulo" className="modal-title">
                        Transferir liderazgo
                    </h2>
                    <p className="modal-subtitle">
                        Elige al integrante que pasará a ser líder. Tú quedarás como miembro.
                    </p>
                    <div className="field">
                        <label className="field-label" htmlFor="nuevo-lider">
                            Nuevo líder
                        </label>
                        <select
                            id="nuevo-lider"
                            className="field-input"
                            value={idSeleccionado ?? ""}
                            onChange={(evento) =>
                                setIdSeleccionado(Number(evento.target.value))
                            }
                            disabled={transferiendo}
                        >
                            <option value="" disabled>
                                Selecciona un integrante
                            </option>
                            {integrantesDisponibles.map((m) => (
                                <option key={m.id_usuario} value={m.id_usuario}>
                                    {m.correo_electronico}
                                </option>
                            ))}
                        </select>
                    </div>
                    {errorTransferencia && (
                        <p className="field-error" role="alert">
                            {errorTransferencia}
                        </p>
                    )}
                    <div className="modal-actions">
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={cerrarSelector}
                            disabled={transferiendo}
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => setMostrarConfirmacion(true)}
                            disabled={idSeleccionado === null || transferiendo}
                        >
                            Continuar
                        </button>
                    </div>
                </div>
            </div>
        )}

        <ModalConfirmacion
            isOpen={mostrarConfirmacion}
            title="Transferir liderazgo"
            message="Al transferir el liderazgo pasas a ser integrante. El nuevo líder podrá expulsarte o eliminar el grupo, y no puedes deshacerlo."
            onConfirm={handleTransferir}
            onCancel={() => {
                if (!transferiendo) setMostrarConfirmacion(false);
            }}
        />
    </section>
    );
};

export default Lider;
