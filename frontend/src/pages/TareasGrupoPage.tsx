// Ruta: frontend/src/pages/TareasGrupoPage.tsx
import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import ModalNuevaTareaGrupal from "../components/tareas-grupo/ModalNuevaTareaGrupal";
import { listarCategorias, type Categoria } from "../services/categorias";
import { listarMisGrupos, obtenerIntegrantes } from "../services/grupos";
import {
  listarAsignadosTarea,
  listarTareasAsignadasMias,
  listarTareasDeGrupo,
  type IntegranteAsignadoBackend,
  type TareaBackend,
} from "../services/tareas";
import "../styles/estadisticas.css";
import type { GrupoConRol, Integrante } from "../types/grupo";
import type { IntegranteAsignable } from "../types/tareaGrupo";
import { obtenerIdUsuarioActual } from "../utils/jwt";
import { TarjetaTarea } from "../components/tareas/TarjetaTarea";
import { ToggleVista } from "../components/ui/ToggleVista";
import { useModoVista } from "../hooks/useModoVista";
import { formatearEntrega as formatearFecha } from "../utils/fechaEntrega";
import "../styles/tareas-grupo.css";
import "../styles/difuminado.css";

type EstadoPantalla = "cargando" | "lista" | "vacio" | "error" | "sin-permisos";

const formateadorFecha = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

function formatearFecha(fechaIso: string): string {
  const fecha = new Date(fechaIso);
  return Number.isNaN(fecha.getTime())
    ? "Sin fecha"
    : formateadorFecha.format(fecha);
}

function normalizarEstado(estado: string): string {
  return estado.trim().toLowerCase().replace(/\s+/g, "-");
}

function estaVencida(tarea: TareaBackend, ahora: Date): boolean {
  return (
    normalizarEstado(tarea.estado) !== "completada" &&
    new Date(tarea.fecha_entrega).getTime() < ahora.getTime()
  );
}

function textoCantidadTareas(cantidad: number): string {
  return cantidad === 1 ? "1 tarea" : `${cantidad} tareas`;
}

function aIntegranteAsignable(integrante: Integrante): IntegranteAsignable {
  return {
    id_usuario: integrante.id_usuario,
    correo_electronico: integrante.correo_electronico,
    rol: integrante.rol,
  };
}

function obtenerInicial(correo: string): string {
  return correo.charAt(0).toUpperCase() || "?";
}

function TareasGrupoPage() {
  const { idGrupo } = useParams();
  const id = Number(idGrupo);
  if (Number.isNaN(id)) return <Navigate to="/grupos" replace />;
  return <TareasDelGrupo key={id} id={id} />;
}

function TareasDelGrupo({ id }: { id: number }) {
  const navigate = useNavigate();
  const idUsuarioActual = obtenerIdUsuarioActual();
  const [ahora] = useState(() => new Date());
  const [modoVista, setModoVista] = useModoVista(
    "acadex:vista-tareas-grupo",
    "lista",
  );
  const [grupo, setGrupo] = useState<GrupoConRol | null>(null);
  const [tareas, setTareas] = useState<TareaBackend[]>([]);
  const [integrantes, setIntegrantes] = useState<IntegranteAsignable[]>([]);
  const [idsTareasMias, setIdsTareasMias] = useState<Set<number>>(new Set());
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [estado, setEstado] = useState<EstadoPantalla>("cargando");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [avisoVisible, setAvisoVisible] = useState(false);
  const [asignadosAbiertos, setAsignadosAbiertos] = useState<number[]>([]);
  const [cacheAsignados, setCacheAsignados] = useState<
    Record<number, IntegranteAsignadoBackend[]>
  >({});
  const [cargandoAsignados, setCargandoAsignados] = useState<
    Record<number, boolean>
  >({});
  const [errorAsignados, setErrorAsignados] = useState<Record<number, string>>(
    {},
  );

  const esLider = grupo?.rol === "lider";

  const nombreCategoria = useCallback(
    (idCategoria: number) =>
      categorias.find((c) => c.id_categoria === idCategoria)
        ?.nombre_categoria ?? "Sin categoría",
    [categorias],
  );

  const cargar = useCallback(
    () =>
      listarMisGrupos()
        .then(async (misGrupos) => {
          const encontrado = misGrupos.find((g) => g.id_grupo === id) ?? null;
          if (!encontrado) {
            setGrupo(null);
            setEstado("sin-permisos");
            return;
          }
          setGrupo(encontrado);

          const [listaTareas, miembros, categoriasDatos, asignadasMias] =
            await Promise.all([
              listarTareasDeGrupo(id),
              obtenerIntegrantes(id),
              listarCategorias(),
              listarTareasAsignadasMias().catch(() => [] as TareaBackend[]),
            ]);

          setTareas(listaTareas);
          setIntegrantes(miembros.map(aIntegranteAsignable));
          setCategorias(categoriasDatos);
          setIdsTareasMias(new Set(asignadasMias.map((t) => t.id_tarea)));
          setEstado(listaTareas.length === 0 ? "vacio" : "lista");
        })
        .catch((err: unknown) => {
          const mensaje = (
            err instanceof Error ? err.message : ""
          ).toLowerCase();
          if (
            mensaje.includes("permiso") ||
            mensaje.includes("403") ||
            mensaje.includes("forbidden")
          ) {
            setEstado("sin-permisos");
          } else {
            setEstado("error");
          }
        }),
    [id],
  );

  useEffect(() => {
    void cargar();
  }, [cargar]);

  function recargar() {
    setEstado("cargando");
    void cargar();
  }

  async function alternarAsignados(idTarea: number) {
    const yaAbierto = asignadosAbiertos.includes(idTarea);
    if (yaAbierto) {
      setAsignadosAbiertos((abiertos) =>
        abiertos.filter((actual) => actual !== idTarea),
      );
      return;
    }

    setAsignadosAbiertos((abiertos) => [...abiertos, idTarea]);

    if (cacheAsignados[idTarea] || cargandoAsignados[idTarea]) return;

    setCargandoAsignados((prev) => ({ ...prev, [idTarea]: true }));
    setErrorAsignados((prev) => {
      const siguiente = { ...prev };
      delete siguiente[idTarea];
      return siguiente;
    });

    try {
      const asignados = await listarAsignadosTarea(idTarea);
      setCacheAsignados((prev) => ({ ...prev, [idTarea]: asignados }));
    } catch (err) {
      const mensaje =
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los asignados.";
      setErrorAsignados((prev) => ({
        ...prev,
        [idTarea]:
          mensaje.includes("403") || mensaje.toLowerCase().includes("permiso")
            ? "No tienes permiso para ver los asignados de esta tarea."
            : "No se pudieron cargar los asignados.",
      }));
    } finally {
      setCargandoAsignados((prev) => ({ ...prev, [idTarea]: false }));
    }
  }

  function manejarTareaCreada() {
    setModalAbierto(false);
    setAvisoVisible(true);
    recargar();
  }

  if (estado === "sin-permisos") {
    return (
      <div className="tareas-grupo-pagina">
        <div className="tareas-grupo-contenido">
          <section
            className="tareas-grupo-estado"
            aria-labelledby="tareas-grupo-sin-permisos"
          >
            <span className="tareas-grupo-estado-icono" aria-hidden="true">
              !
            </span>
            <h1
              id="tareas-grupo-sin-permisos"
              className="tareas-grupo-estado-titulo"
            >
              No perteneces a este grupo
            </h1>
            <p className="tareas-grupo-estado-texto">
              Pide al líder un código de acceso para unirte y ver sus tareas.
            </p>
            <Link to="/grupos" className="tareas-grupo-volver">
              ← Volver a Mis Grupos
            </Link>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="tareas-grupo-pagina">
      <div className="tareas-grupo-contenido">
        {grupo && (
          <header className="tareas-grupo-encabezado">
            <div className="tareas-grupo-encabezado-info">
              <Link to="/grupos" className="tareas-grupo-volver">
                ← Volver a Mis Grupos
              </Link>
              <h1 className="tareas-grupo-titulo">{grupo.nombre_grupo}</h1>
              <p className="tareas-grupo-descripcion">
                {grupo.descripcion?.trim() || "Sin descripción."}
              </p>
              {(estado === "lista" || estado === "vacio") && (
                <span className="tareas-grupo-contador">
                  {textoCantidadTareas(tareas.length)}
                </span>
              )}
            </div>

            <div className="tareas-grupo-acciones">
              <nav className="stats-tabs" aria-label="Secciones del grupo">
                <button
                  type="button"
                  className="stats-tab"
                  onClick={() => navigate(`/grupos/${id}`)}
                >
                  Integrantes
                </button>
                {esLider && (
                  <button
                    type="button"
                    className="stats-tab"
                    onClick={() => navigate(`/grupos/${id}/lider`)}
                  >
                    Panel de líder
                  </button>
                )}
              </nav>

              {esLider && (
                <button
                  type="button"
                  className="tareas-grupo-boton tareas-grupo-boton--primario tareas-grupo-boton--display"
                  onClick={() => {
                    setAvisoVisible(false);
                    setModalAbierto(true);
                  }}
                >
                  + Nueva tarea
                </button>
              )}
            </div>
          </header>
        )}

        {avisoVisible && (
          <div className="tareas-grupo-aviso" role="status">
            <span className="tareas-grupo-aviso-icono" aria-hidden="true">
              ✓
            </span>
            <p>Tarea creada y asignada</p>
            <button
              type="button"
              className="tareas-grupo-boton-icono"
              onClick={() => setAvisoVisible(false)}
              aria-label="Cerrar aviso"
            >
              ✕
            </button>
          </div>
        )}

        {estado === "cargando" && (
          <div>
            <p className="tareas-grupo-sr-only" role="status">
              Cargando tareas…
            </p>
            <ul className="tareas-grupo-lista" aria-hidden="true">
              {[0, 1, 2].map((indice) => (
                <li
                  key={indice}
                  className="tareas-grupo-tarjeta tareas-grupo-skeleton-tarjeta"
                >
                  <div className="tareas-grupo-tarjeta-principal">
                    <span className="tareas-grupo-skeleton tareas-grupo-skeleton--titulo" />
                    <span className="tareas-grupo-skeleton tareas-grupo-skeleton--linea" />
                  </div>
                  <div className="tareas-grupo-tarjeta-lado">
                    <span className="tareas-grupo-skeleton tareas-grupo-skeleton--chip" />
                    <span className="tareas-grupo-skeleton tareas-grupo-skeleton--chip" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {estado === "error" && (
          <section
            className="tareas-grupo-estado tareas-grupo-estado--error"
            role="alert"
          >
            <span className="tareas-grupo-estado-icono" aria-hidden="true">
              ✕
            </span>
            <h2 className="tareas-grupo-estado-titulo">
              No pudimos cargar las tareas
            </h2>
            <p className="tareas-grupo-estado-texto">
              Revisa tu conexión e inténtalo de nuevo.
            </p>
            <button
              type="button"
              className="tareas-grupo-boton tareas-grupo-boton--primario"
              onClick={recargar}
            >
              Reintentar
            </button>
          </section>
        )}

        {estado === "vacio" && (
          <section
            className="tareas-grupo-estado"
            aria-labelledby="tareas-grupo-estado-vacio"
          >
            <span className="tareas-grupo-estado-icono" aria-hidden="true">
              +
            </span>
            <h2
              id="tareas-grupo-estado-vacio"
              className="tareas-grupo-estado-titulo"
            >
              Aún no hay tareas en este grupo
            </h2>
            <p className="tareas-grupo-estado-texto">
              {esLider
                ? "Crea la primera tarea para que tu equipo pueda empezar a trabajar."
                : "Cuando el líder cree una tarea, aparecerá aquí para que puedas verla."}
            </p>
          </section>
        )}

        {estado === "lista" && grupo && (
          <>
            <div className="tarjetas-toolbar">
              <ToggleVista valor={modoVista} onCambiar={setModoVista} />
            </div>
            <ul
              className={`tareas-lista ${modoVista === "cuadricula" ? "vista-cuadricula" : ""}`}
              aria-label={`Tareas de ${grupo.nombre_grupo}`}
            >
              {tareas.map((tarea) => {
                const abierto = asignadosAbiertos.includes(tarea.id_tarea);
                const asignados = cacheAsignados[tarea.id_tarea] ?? [];
                const idPanel = `tareas-grupo-asignados-${tarea.id_tarea}`;

                return (
                  <li key={tarea.id_tarea}>
                    <TarjetaTarea
                      tarea={tarea}
                      nombreCategoria={nombreCategoria}
                      formatearFecha={formatearFecha}
                      onVerDetalles={(idTarea) =>
                        navigate(`/grupos/${id}/tareas/${idTarea}`)
                      }
                      esTuya={idsTareasMias.has(tarea.id_tarea)}
                      vencida={estaVencida(tarea, ahora)}
                      accionesExtra={
                        <button
                          type="button"
                          className="tareas-grupo-boton tareas-grupo-boton--secundario tareas-grupo-boton--pequeno"
                          aria-expanded={abierto}
                          aria-controls={idPanel}
                          onClick={() => void alternarAsignados(tarea.id_tarea)}
                        >
                          {abierto ? "Ocultar asignados" : "Ver asignados"}
                          {cacheAsignados[tarea.id_tarea] && (
                            <span
                              className="tareas-grupo-boton-contador"
                              aria-label={`${asignados.length} asignados`}
                            >
                              {asignados.length}
                            </span>
                          )}
                        </button>
                      }
                    >
                      {abierto && (
                        <div id={idPanel} className="tareas-grupo-asignados">
                          {cargandoAsignados[tarea.id_tarea] && (
                            <p
                              className="tareas-grupo-asignados-vacio"
                              role="status"
                            >
                              Cargando asignados…
                            </p>
                          )}
                          {errorAsignados[tarea.id_tarea] && (
                            <p
                              className="tareas-grupo-error-campo"
                              role="alert"
                            >
                              <span aria-hidden="true">✕</span>{" "}
                              {errorAsignados[tarea.id_tarea]}
                            </p>
                          )}
                          {!cargandoAsignados[tarea.id_tarea] &&
                            !errorAsignados[tarea.id_tarea] &&
                            (asignados.length === 0 ? (
                              <p className="tareas-grupo-asignados-vacio">
                                Sin asignados
                              </p>
                            ) : (
                              <ul className="tareas-grupo-asignados-lista">
                                {asignados.map((persona) => (
                                  <li
                                    key={persona.id_usuario}
                                    className="tareas-grupo-asignado"
                                  >
                                    <span
                                      className="tareas-grupo-avatar"
                                      aria-hidden="true"
                                    >
                                      {obtenerInicial(
                                        persona.correo_electronico,
                                      )}
                                    </span>
                                    <span className="tareas-grupo-truncar">
                                      {persona.correo_electronico}
                                    </span>
                                    {persona.id_usuario === idUsuarioActual && (
                                      <span className="tareas-grupo-etiqueta-tu">
                                        TÚ
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            ))}
                        </div>
                      )}
                    </TarjetaTarea>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      {modalAbierto && esLider && grupo && (
        <ModalNuevaTareaGrupal
          idGrupo={id}
          integrantes={integrantes}
          usuarioActualId={idUsuarioActual}
          onCerrar={() => setModalAbierto(false)}
          onCreada={manejarTareaCreada}
        />
      )}
    </div>
  );
}

export default TareasGrupoPage;
