// pageAdmin
import { useState, useRef } from "react";
import { adminApi } from "../services/adminapi";
import { GenericTable } from "../components/admin/GenericTable";
import { Resumen } from "../components/admin/Resumen";
import { Sidebar } from "../components/admin/Sidebar";
import { TABS_ADMIN } from "../services/entidadesConfig";
import { usePerfilActual } from "../hooks/usePerfilActual";
import { ModalConfirmacion } from "../components/layout/ModalConfirmacion";
import BarraBusqueda from '../components/ui/BarraBusqueda';
import { UsuariosAdmin } from "../components/admin/UsuariosAdmin";
import "../styles/pixel-theme.css";
import { GruposAdmin } from "../components/admin/GruposAdmin";
import "../styles/admin.css";

const TAB_RESUMEN = { clave: "resumen", titulo: "Resumen" };
const TODAS_LAS_TABS = [TAB_RESUMEN, ...TABS_ADMIN];

export const Admin = () => {
    const [tabActivo, setTabActivo] = useState(TAB_RESUMEN.clave);
    const [filas, setFilas] = useState<any[]>([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [errorCarga, setErrorCarga] = useState<string | null>(null);
    const [busqueda, setBusqueda] = useState('');
    const esTabResumen = tabActivo === TAB_RESUMEN.clave;
    const configActual = esTabResumen ? null : TABS_ADMIN.find((t) => t.clave === tabActivo)!;
    const termino = busqueda.trim().toLowerCase();
    const filasVisibles = configActual?.clave === 'usuarios' && termino
    ? filas.filter((f) => String(f.correo_electronico ?? '').toLowerCase().includes(termino))
    : filas;
    const solicitudActual = useRef(0);
    const { perfil } = usePerfilActual();

    const cargarDatos = async (clave: string) => {
    const solicitud = ++solicitudActual.current;
    setCargando(true);
    setErrorCarga(null);
    setError(null);
    const datos = await adminApi.listar<any>(clave);
    if (solicitudActual.current !== solicitud) return;
    if (datos === null) {
        setErrorCarga("No se pudo cargar la información.");
        setFilas([]);
    } else {
        setFilas(datos);
    }
    setCargando(false);
    };

    const cambiarTab = (clave: string) => {
        if (clave === tabActivo) return;
        setTabActivo(clave);
        setBusqueda('');
        if (clave === TAB_RESUMEN.clave) {
        solicitudActual.current++;
        setErrorCarga(null);
        setCargando(false);
    } else {
        void cargarDatos(clave);
    }
    };

  //  generar contraseña haseada aleatoria
    const [pendiente, setPendiente] = useState<{
    tipo: "eliminar" | "restablecer";
    fila: any;
    } | null>(null);
    const [token, setToken] = useState<{ valor: string; vence: string } | null>(
    null,
    );

    const confirmar = async () => {
        if (!pendiente) return;
        const { tipo, fila } = pendiente;
        const idField = Object.keys(fila).find((k) => k.startsWith("id_"))!;
        const clave = configActual!.clave;
        const solicitud = solicitudActual.current;
        setPendiente(null);
        if (tipo === "eliminar") {
            await adminApi.eliminar(clave, fila[idField]);
        if (solicitudActual.current === solicitud) void cargarDatos(clave);
    } else {
        const r = await adminApi.restablecerPassword<{
        valor_token: string;
        fecha_expiracion: string;
        }>(fila[idField]);
        if (r === null) setError("No se pudo restablecer la contraseña.");
        else
        setToken({
            valor: r.valor_token,
            vence: new Date(r.fecha_expiracion).toLocaleString(),
        });
    }
    };

    return (
    <div className="admin-page">
        <Sidebar
        tabs={TODAS_LAS_TABS}
        tabActivo={tabActivo}
        onCambiarTab={cambiarTab}
        />

        <main className="admin-content">
        {!esTabResumen && (
            <>
            <h1>Panel de Administración — Acadex</h1>
            <p className="admin-welcome">
                {"¡Te damos la bienvenida a Acadex" +
                (perfil?.nombre_usuario.trim()
                    ? ", " + perfil.nombre_usuario.trim()
                    : "") +
                "!"}
            </p>
            </>
        )}
        {error && <p className="error-msg">{error}</p>}

        {esTabResumen ? (
            <Resumen onIrA={cambiarTab} />
        ) : configActual!.clave === "grupos" ? (
            <GruposAdmin />
        ) : (
            <>
                {errorCarga ? (
                    <div className="error-msg" role="alert">
                        <p>{errorCarga}</p>
                        <button
                            type="button"
                            className="btn btn-secundario"
                            onClick={() => void cargarDatos(configActual!.clave)}
                        >
                            Reintentar
                        </button>
                    </div>
                ) : (
                    <>
                        {configActual!.clave === "usuarios" && (
                            <BarraBusqueda
                                valor={busqueda}
                                onCambiar={setBusqueda}
                                placeholder="Buscar usuario por correo"
                                visibles={filasVisibles.length}
                                total={filas.length}
                                unidad="usuarios"
                            />
                        )}
                        {configActual!.clave === "usuarios" ? (
                        <UsuariosAdmin
                            filas={filasVisibles}
                            totalSinFiltro={filas.length}
                            cargando={cargando}
                            onEliminar={(fila) => setPendiente({ tipo: "eliminar", fila })}
                            onRestablecer={(fila) => setPendiente({ tipo: "restablecer", fila })}
                        />
                    ) : (
                        <GenericTable
                            key={configActual!.clave}
                            titulo={configActual!.titulo}
                            columnas={configActual!.columnas}
                            filas={filasVisibles}
                            cargando={cargando}
                            soloLectura={configActual!.soloLectura}
                            emptyState={configActual!.emptyState}
                        />
                    )}
                    </>
                )}
            </>
        )}
        </main>
        <ModalConfirmacion
        isOpen={pendiente !== null}
        title={
            pendiente?.tipo === "eliminar"
            ? "¿Eliminar usuario?"
            : "¿Restablecer contraseña?"
        }
        message={
            pendiente?.tipo === "eliminar"
            ? `Se eliminará ${pendiente.fila.correo_electronico ?? "este usuario"}. Esta acción no se puede deshacer.`
            : `Se generará un token temporal para ${pendiente?.fila.correo_electronico ?? "este usuario"}. El anterior dejará de servir.`
        }
        confirmText={
            pendiente?.tipo === "eliminar" ? "Eliminar" : "Restablecer"
        }
        onConfirm={() => void confirmar()}
        onCancel={() => setPendiente(null)}
        />
    <ModalConfirmacion
        isOpen={token !== null}
        title="Token temporal"
        message={`${token?.valor ?? ""}\n\nVence: ${token?.vence ?? ""}. Envíalo solo al usuario por un canal seguro.`}
        confirmText="Copiar y cerrar"
        onConfirm={() => {
            if (token)
            void navigator.clipboard
                .writeText(token.valor)
                .catch(() => undefined);
            setToken(null);
        }}
        onCancel={() => setToken(null)}
        />
    </div>
    );
};

export default Admin;
