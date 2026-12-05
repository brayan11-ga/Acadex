// Ruta: frontend/src/pages/DetalleTareaGrupoPage.tsx
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import FormularioNuevaTarea from "../components/tareas/FormularioNuevaTarea";
import AsignarIntegrantes from "../components/tareas-grupo/AsignarIntegrantes";
import { listarCategorias, type Categoria } from "../services/categorias";
import { listarMisGrupos, obtenerIntegrantes } from "../services/grupos";
import {
  completarParteTarea,
  descargarArchivoTarea,
  eliminarArchivoTarea,
  eliminarTarea,
  listarArchivosTarea,
  listarAsignadosTarea,
  obtenerTarea,
  reabrirTarea,
  reasignarAsignadosTarea,
  subirArchivoTarea,
  type ArchivoTarea,
  type IntegranteAsignadoBackend,
  type TareaBackend,
} from "../services/tareas";
import {
  finalizarSesionCronometro,
  iniciarSesionCronometro,
  listarSesionesUsuario,
  reiniciarSesionesCronometro,
  type SesionCronometroBackend,
} from "../services/sesionesCronometro";
import { PixelHourglass } from "../components/Cronometro/PixelHourglass";
import type { GrupoConRol } from "../types/grupo";
import type { IntegranteAsignable } from "../types/tareaGrupo";
import { obtenerIdUsuarioActual } from "../utils/jwt";
import "../styles/detalle-tarea-grupo.css";

type EstadoPantalla =
  | "cargando"
  | "lista"
  | "error"
  | "sin-permisos"
  | "no-encontrada";
type PrioridadChip = "baja" | "media" | "alta";

const NIVELES = [
  "Muy fácil",
  "Fácil",
  "Moderada",
  "Difícil",
  "Muy difícil",
] as const;

const FORM_EDITAR_ID = "formulario-editar-tarea-grupal";

const formateadorFecha = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

const FORMA_CARITA = [
  "..oooooo..",
  ".oooooooo.",
  "oooooooooo",
  "oooooooooo",
  "oooooooooo",
  "oooooooooo",
  "oooooooooo",
  "oooooooooo",
  ".oooooooo.",
  "..oooooo..",
];

const OJOS: [number, number][] = [
  [3, 3],
  [6, 3],
];
const RASGOS: Record<number, [number, number][]> = {
  1: [
    ...OJOS,
    [2, 5],
    [7, 5],
    [3, 6],
    [4, 6],
    [5, 6],
    [6, 6],
    [4, 7],
    [5, 7],
  ],
  2: [
    ...OJOS,
    [2, 5],
    [7, 5],
    [3, 6],
    [4, 6],
    [5, 6],
    [6, 6],
  ],
  3: [
    ...OJOS,
    [3, 6],
    [4, 6],
    [5, 6],
    [6, 6],
  ],
  4: [
    ...OJOS,
    [3, 6],
    [4, 6],
    [5, 6],
    [6, 6],
    [2, 7],
    [7, 7],
  ],
  5: [
    ...OJOS,
    [2, 2],
    [7, 2],
    [3, 6],
    [4, 6],
    [5, 6],
    [6, 6],
    [2, 7],
    [7, 7],
  ],
};

function formatearFecha(fechaIso: string): string {
  const fecha = new Date(fechaIso);
  return Number.isNaN(fecha.getTime())
    ? "Sin fecha"
    : formateadorFecha.format(fecha);
}

function formatearDuracion(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const mins = Math.round(minutos % 60);
  if (horas === 0) return `${mins} min`;
  return mins === 0 ? `${horas} h` : `${horas} h ${mins} min`;
}

function formatearCronometro(totalSegundos: number): string {
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;
  return [horas, minutos, segundos]
    .map((numero) => String(numero).padStart(2, "0"))
    .join(":");
}

// El backend guarda las fechas sin zona horaria, en UTC. Si el ISO no trae
// zona, le agregamos "Z" para que el navegador no lo interprete como hora local.
function parseFechaSesion(fechaIso: string): number {
  const tieneZona = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(fechaIso);
  return new Date(tieneZona ? fechaIso : `${fechaIso}Z`).getTime();
}

function segundosTranscurridos(
  sesion: SesionCronometroBackend | null,
): number {
  if (!sesion) return 0;
  const inicio = parseFechaSesion(sesion.fecha_inicio);
  if (Number.isNaN(inicio)) return 0;
  return Math.max(0, Math.floor((Date.now() - inicio) / 1000));
}

function formatearTamano(bytes: number | null): string {
  if (bytes == null) return "Tamaño desconocido";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function normalizarEstado(estado: string): string {
  return estado.trim().toLowerCase().replace(/\s+/g, "-");
}

function mapearPrioridad(prioridad: number | null): PrioridadChip | null {
  if (prioridad == null) return null;
  if (prioridad <= 1) return "alta";
  if (prioridad === 2) return "media";
  return "baja";
}

function nivelValido(nivel: number): number {
  return Math.min(Math.max(nivel, 1), 5);
}

function estaVencida(tarea: TareaBackend): boolean {
  return (
    normalizarEstado(tarea.estado) !== "completada" &&
    new Date(tarea.fecha_entrega).getTime() < Date.now()
  );
}

function obtenerInicial(correo: string): string {
  return correo.charAt(0).toUpperCase() || "?";
}

function esErrorDePermiso(error: unknown): boolean {
  const mensaje = (error instanceof Error ? error.message : "").toLowerCase();
  return (
    mensaje.includes("permiso") ||
    mensaje.includes("403") ||
    mensaje.includes("forbidden")
  );
}

function mensajeDeError(error: unknown, respaldo: string): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : respaldo;
}

function CaritaPixel({ nivel }: { nivel: number }) {
  return (
    <svg
      className="detalle-tarea-carita"
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {FORMA_CARITA.flatMap((fila, y) =>
        fila
          .split("")
          .map((caracter, x) =>
            caracter === "o" ? (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width="1"
                height="1"
                className="detalle-tarea-carita-piel"
              />
            ) : null,
          ),
      )}
      {RASGOS[nivel].map(([x, y]) => (
        <rect
          key={`r-${x}-${y}`}
          x={x}
          y={y}
          width="1"
          height="1"
          className="detalle-tarea-carita-rasgo"
        />
      ))}
    </svg>
  );
}

function InsigniaNivel({ nivel }: { nivel: number }) {
  return (
    <span
      className={`detalle-tarea-insignia detalle-tarea-insignia-nivel detalle-tarea-nivel-${nivel}`}
    >
      NIVEL {nivel}
    </span>
  );
}

function PildoraEstado({ estado }: { estado: string }) {
  const normalizado = normalizarEstado(estado);
  const etiqueta = normalizado === "en-progreso" ? "en progreso" : normalizado;
  return (
    <span
      className={`detalle-tarea-pildora detalle-tarea-pildora-${normalizado}`}
    >
      {etiqueta}
    </span>
  );
}

function Avatar({ correo }: { correo: string }) {
  return (
    <span className="detalle-tarea-avatar" aria-hidden="true">
      {obtenerInicial(correo)}
    </span>
  );
}

function Tarjeta({
  titulo,
  extra,
  children,
  className = "",
}: {
  titulo: string;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`detalle-tarea-tarjeta ${className}`} aria-label={titulo}>
      <header className="detalle-tarea-tarjeta-cabecera">
        <h2 className="detalle-tarea-tarjeta-titulo">{titulo}</h2>
        {extra}
      </header>
      {children}
    </section>
  );
}

function Modal({
  abierto,
  onCerrar,
  titulo,
  children,
  pequeno = false,
}: {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  children: ReactNode;
  pequeno?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      className={`detalle-tarea-modal ${pequeno ? "detalle-tarea-modal-pequeno" : ""}`}
      aria-label={titulo}
      onClose={onCerrar}
      onClick={(evento) => {
        if (evento.target === ref.current) onCerrar();
      }}
    >
      {abierto && (
        <div className="detalle-tarea-modal-contenido">
          <h2 className="detalle-tarea-modal-titulo">{titulo}</h2>
          {children}
        </div>
      )}
    </dialog>
  );
}

function DialogoConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar,
  peligro = false,
  deshabilitado = false,
  cargando = false,
  onConfirmar,
  onCancelar,
}: {
  abierto: boolean;
  titulo: string;
  mensaje: ReactNode;
  textoConfirmar: string;
  peligro?: boolean;
  deshabilitado?: boolean;
  cargando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  return (
    <Modal abierto={abierto} onCerrar={onCancelar} titulo={titulo} pequeno>
      <div className="detalle-tarea-modal-texto">{mensaje}</div>
      <div className="detalle-tarea-modal-acciones">
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-secundario"
          onClick={onCancelar}
          disabled={cargando}
        >
          Cancelar
        </button>
        <button
          type="button"
          className={`detalle-tarea-boton ${peligro ? "detalle-tarea-boton-peligro" : "detalle-tarea-boton-primario"}`}
          onClick={onConfirmar}
          disabled={deshabilitado || cargando}
          title={deshabilitado ? "Próximamente" : undefined}
        >
          {cargando ? "Procesando…" : textoConfirmar}
        </button>
      </div>
    </Modal>
  );
}

function Encabezado({
  tarea,
  esTuya,
  sinArchivos,
}: {
  tarea: TareaBackend;
  esTuya: boolean;
  sinArchivos: boolean;
}) {
  const vencida = estaVencida(tarea);
  const nivel = nivelValido(tarea.dificultad_estimada);
  return (
    <header
      className={`detalle-tarea-encabezado ${vencida ? "detalle-tarea-vencida" : ""}`}
    >
      <div className="detalle-tarea-encabezado-fila">
        <div className="detalle-tarea-encabezado-nombre">
          <h1 className="detalle-tarea-titulo">{tarea.nombre}</h1>
          {sinArchivos && (
            <>
              {/* ÍCONO PENDIENTE: sin archivos */}
              <span className="detalle-tarea-icono-pendiente" aria-hidden="true" />
            </>
          )}
        </div>
        <PildoraEstado estado={tarea.estado} />
      </div>
      <div className="detalle-tarea-insignias">
        <InsigniaNivel nivel={nivel} />
        {esTuya && (
          <span className="detalle-tarea-insignia detalle-tarea-insignia-tuya">
            TUYA
          </span>
        )}
        {vencida && (
          <span className="detalle-tarea-insignia detalle-tarea-insignia-vencida">
            VENCIDA
          </span>
        )}
      </div>
    </header>
  );
}

function InfoTarea({
  tarea,
  categoria,
  prioridad,
}: {
  tarea: TareaBackend;
  categoria: string;
  prioridad: PrioridadChip | null;
}) {
  const vencida = estaVencida(tarea);
  const nivel = nivelValido(tarea.dificultad_estimada);
  return (
    <Tarjeta titulo="Información">
      <p className="detalle-tarea-descripcion">
        {tarea.descripcion?.trim() || "Sin descripción."}
      </p>
      <dl className="detalle-tarea-datos">
        <div className="detalle-tarea-dato">
          <dt>Categoría</dt>
          <dd>{categoria}</dd>
        </div>
        <div className="detalle-tarea-dato">
          <dt>Entrega</dt>
          <dd className={vencida ? "detalle-tarea-texto-peligro" : ""}>
            <time dateTime={tarea.fecha_entrega}>
              {formatearFecha(tarea.fecha_entrega)}
            </time>
          </dd>
        </div>
        <div className="detalle-tarea-dato">
          <dt>Tiempo estimado</dt>
          <dd>{tarea.tiempo_estimado} min</dd>
        </div>
        <div className="detalle-tarea-dato">
          <dt>Dificultad estimada</dt>
          <dd className="detalle-tarea-dato-dificultad">
            <span className={`detalle-tarea-mini-carita detalle-tarea-nivel-${nivel}`}>
              <CaritaPixel nivel={nivel} />
            </span>
            {nivel}/5 · {NIVELES[nivel - 1]}
          </dd>
        </div>
        <div className="detalle-tarea-dato">
          <dt>Prioridad</dt>
          <dd>
            {prioridad ? (
              <span
                className={`detalle-tarea-prioridad detalle-tarea-prioridad-${prioridad}`}
              >
                {prioridad}
              </span>
            ) : (
              <span className="detalle-tarea-prioridad detalle-tarea-prioridad-sin">
                Sin prioridad
              </span>
            )}
          </dd>
        </div>
      </dl>
    </Tarjeta>
  );
}

function Progreso({ asignados }: { asignados: IntegranteAsignadoBackend[] }) {
  const completados = asignados.filter((asignado) => asignado.completado).length;
  const total = asignados.length;
  const porcentaje = total === 0 ? 0 : Math.round((completados / total) * 100);
  return (
    <Tarjeta titulo="Progreso">
      <p className="detalle-tarea-progreso-texto">
        <strong>{completados}</strong> de <strong>{total}</strong> asignados
        completaron su parte
      </p>
      <div
        className="detalle-tarea-barra"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completados}
        aria-label="Progreso de la tarea"
      >
        <div
          className="detalle-tarea-barra-relleno"
          style={{ width: `${porcentaje}%` }}
        />
      </div>
    </Tarjeta>
  );
}

function ListaAsignados({
  asignados,
  idUsuarioActual,
}: {
  asignados: IntegranteAsignadoBackend[];
  idUsuarioActual: number | null;
}) {
  return (
    <Tarjeta
      titulo="Asignados"
      extra={<span className="detalle-tarea-contador">{asignados.length}</span>}
    >
      {asignados.length === 0 ? (
        <p className="detalle-tarea-vacio">Sin asignados.</p>
      ) : (
        <ul className="detalle-tarea-lista">
          {asignados.map((asignado) => (
            <li key={asignado.id_usuario} className="detalle-tarea-fila">
              <Avatar correo={asignado.correo_electronico} />
              <span className="detalle-tarea-correo">
                {asignado.correo_electronico}
              </span>
              {asignado.id_usuario === idUsuarioActual && (
                <span className="detalle-tarea-etiqueta-tu">Tú</span>
              )}
              <span
                className={`detalle-tarea-insignia-estado ${
                  asignado.completado
                    ? "detalle-tarea-insignia-completo"
                    : "detalle-tarea-insignia-pendiente"
                }`}
              >
                {asignado.completado ? "Completó" : "Pendiente"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Tarjeta>
  );
}

function TiemposIntegrantes({
  asignados,
  idUsuarioActual,
  tiempoPropioSegundos,
}: {
  asignados: IntegranteAsignadoBackend[];
  idUsuarioActual: number | null;
  tiempoPropioSegundos: number | null;
}) {
  const hayOtrosIntegrantes = asignados.some(
    (asignado) => asignado.id_usuario !== idUsuarioActual,
  );

  return (
    <Tarjeta titulo="Tiempo por integrante">
      {asignados.length === 0 ? (
        <p className="detalle-tarea-vacio">Sin asignados.</p>
      ) : (
        <ul className="detalle-tarea-lista">
          {asignados.map((asignado) => {
            const esUnoMismo = asignado.id_usuario === idUsuarioActual;
            const registrado =
              asignado.completado &&
              esUnoMismo &&
              tiempoPropioSegundos !== null;
            return (
              <li key={asignado.id_usuario} className="detalle-tarea-fila">
                <Avatar correo={asignado.correo_electronico} />
                <span className="detalle-tarea-correo">
                  {asignado.correo_electronico}
                </span>
                {esUnoMismo && (
                  <span className="detalle-tarea-etiqueta-tu">Tú</span>
                )}
                <span
                  className={
                    registrado
                      ? "detalle-tarea-tiempo"
                      : "detalle-tarea-tiempo-vacio"
                  }
                >
                  {registrado
                    ? formatearDuracion(
                        Math.round((tiempoPropioSegundos ?? 0) / 60),
                      )
                    : "Aún sin registrar"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {hayOtrosIntegrantes && (
        <p className="detalle-tarea-nota">
          El tiempo de los demás integrantes estará disponible próximamente.
        </p>
      )}
    </Tarjeta>
  );
}

function MiCronometro({
  segundosGuardados,
  sesionActiva,
  iniciando,
  pausando,
  reiniciando,
  error,
  onIniciar,
  onPausar,
  onReiniciar,
}: {
  segundosGuardados: number;
  sesionActiva: SesionCronometroBackend | null;
  iniciando: boolean;
  pausando: boolean;
  reiniciando: boolean;
  error: string | null;
  onIniciar: () => void;
  onPausar: () => void;
  onReiniciar: () => void;
}) {
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (!sesionActiva) return;
    const intervalo = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(intervalo);
  }, [sesionActiva]);

  const enCurso = sesionActiva !== null;
  const transcurrido = enCurso
    ? Math.max(
        0,
        Math.floor((ahora - parseFechaSesion(sesionActiva.fecha_inicio)) / 1000),
      )
    : 0;
  // El reloj muestra el total real: sesiones cerradas + la que corre.
  const total = Math.max(0, Math.floor(segundosGuardados)) + transcurrido;
  const ocupado = iniciando || pausando || reiniciando;

  return (
    <Tarjeta
      titulo="Mi cronómetro"
      className="detalle-tarea-cronometro"
      extra={
        <span className="detalle-tarea-etiqueta-personal">Personal</span>
      }
    >
      {enCurso && <PixelHourglass />}
      <p className="detalle-tarea-crono-tiempo" aria-live="off">
        {formatearCronometro(total)}
      </p>
      <p
        className={`detalle-tarea-crono-estado ${enCurso ? "detalle-tarea-crono-activo" : ""}`}
        role="status"
      >
        <span className="detalle-tarea-crono-punto" aria-hidden="true" />
        {enCurso ? "Cronómetro corriendo" : "Cronómetro detenido"}
      </p>
      <div className="detalle-tarea-crono-botones">
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-primario"
          disabled={enCurso || ocupado}
          onClick={onIniciar}
        >
          {iniciando ? "Iniciando…" : "Iniciar"}
        </button>
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-secundario"
          disabled={!enCurso || ocupado}
          onClick={onPausar}
        >
          {pausando ? "Guardando…" : "Pausar"}
        </button>
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-secundario"
          disabled={(!enCurso && segundosGuardados <= 0) || ocupado}
          onClick={onReiniciar}
        >
          {reiniciando ? "Reiniciando…" : "Reiniciar"}
        </button>
      </div>
      {error && (
        <p className="detalle-tarea-error" role="alert">
          {error}
        </p>
      )}
      <p className="detalle-tarea-nota">Solo tú ves y manejas este cronómetro.</p>
    </Tarjeta>
  );
}

function Archivos({
  archivos,
  maximo,
  puedeSubir,
  descargandoId,
  eliminandoId,
  subiendo,
  errorArchivos,
  onSubir,
  onEliminar,
  onDescargar,
}: {
  archivos: ArchivoTarea[];
  maximo: number;
  puedeSubir: boolean;
  descargandoId: number | null;
  eliminandoId: number | null;
  subiendo: boolean;
  errorArchivos: string | null;
  onSubir: (archivo: File) => void;
  onEliminar: (archivo: ArchivoTarea) => void;
  onDescargar: (archivo: ArchivoTarea) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const limite = archivos.length >= maximo;

  return (
    <Tarjeta
      titulo="Archivos"
      extra={
        <span className="detalle-tarea-contador">
          {archivos.length} de {maximo} archivos
        </span>
      }
    >
      {archivos.length === 0 ? (
        <p className="detalle-tarea-vacio">
          Todavía no hay archivos en esta tarea.
        </p>
      ) : (
        <ul className="detalle-tarea-lista">
          {archivos.map((archivo) => (
            <li key={archivo.id_archivo} className="detalle-tarea-archivo">
              <span
                className={`detalle-tarea-tipo detalle-tarea-tipo-${archivo.tipo.toLowerCase()}`}
              >
                {archivo.tipo}
              </span>
              <div className="detalle-tarea-archivo-info">
                <span className="detalle-tarea-archivo-nombre">
                  {archivo.nombre}
                </span>
                <span className="detalle-tarea-archivo-meta">
                  {formatearTamano(archivo.tamano)} ·{" "}
                  {formatearFecha(archivo.fecha_adjuncion)} ·{" "}
                  {archivo.puede_eliminar ? "Subido por ti" : "Autor desconocido"}
                </span>
              </div>
              <div className="detalle-tarea-archivo-acciones">
                <button
                  type="button"
                  className="detalle-tarea-boton detalle-tarea-boton-secundario detalle-tarea-boton-chico"
                  onClick={() => onDescargar(archivo)}
                  disabled={descargandoId === archivo.id_archivo}
                >
                  {descargandoId === archivo.id_archivo
                    ? "Descargando…"
                    : "Descargar"}
                </button>
                {archivo.puede_eliminar && (
                  <button
                    type="button"
                    className="detalle-tarea-boton detalle-tarea-boton-peligro-borde detalle-tarea-boton-chico"
                    onClick={() => onEliminar(archivo)}
                    disabled={eliminandoId === archivo.id_archivo}
                  >
                    {eliminandoId === archivo.id_archivo
                      ? "Eliminando…"
                      : "Eliminar"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {errorArchivos && (
        <p className="detalle-tarea-error" role="alert">
          {errorArchivos}
        </p>
      )}

      {puedeSubir && (
        <div
          className={`detalle-tarea-subida ${limite ? "detalle-tarea-subida-deshabilitada" : ""}`}
        >
          <input
            ref={inputRef}
            type="file"
            className="detalle-tarea-oculto"
            accept=".pdf,.docx,.jpg,.jpeg,.png"
            onChange={(evento) => {
              const archivo = evento.target.files?.[0];
              evento.target.value = "";
              if (archivo) onSubir(archivo);
            }}
            disabled={limite || subiendo}
            tabIndex={-1}
            aria-hidden="true"
          />
          <button
            type="button"
            className="detalle-tarea-boton detalle-tarea-boton-primario"
            onClick={() => inputRef.current?.click()}
            disabled={limite || subiendo}
            aria-describedby="detalle-tarea-aviso-subida"
          >
            {subiendo ? "Subiendo…" : "Subir archivo"}
          </button>
          <p id="detalle-tarea-aviso-subida" className="detalle-tarea-nota">
            {limite
              ? `Esta tarea ya alcanzó el máximo de ${maximo} archivos.`
              : "PDF, DOCX, JPG o PNG, máximo 5 MB"}
          </p>
        </div>
      )}
    </Tarjeta>
  );
}

function SelectorDificultad({
  valor,
  onCambiar,
}: {
  valor: number;
  onCambiar: (nivel: number) => void;
}) {
  return (
    <fieldset className="detalle-tarea-selector">
      <legend className="detalle-tarea-etiqueta">Dificultad real</legend>
      <div className="detalle-tarea-selector-opciones">
        {NIVELES.map((nombre, indice) => {
          const nivel = indice + 1;
          return (
            <label
              key={nombre}
              className={`detalle-tarea-opcion detalle-tarea-nivel-${nivel} ${
                valor === nivel ? "detalle-tarea-opcion-activa" : ""
              }`}
            >
              <input
                type="radio"
                name="dificultad-real"
                value={nivel}
                checked={valor === nivel}
                onChange={() => onCambiar(nivel)}
                className="detalle-tarea-oculto-visual"
              />
              <CaritaPixel nivel={nivel} />
              <span className="detalle-tarea-oculto-visual">{nombre}</span>
            </label>
          );
        })}
        <span
          className={`detalle-tarea-selector-nombre detalle-tarea-nivel-${valor}`}
          aria-hidden="true"
        >
          {NIVELES[valor - 1]}
        </span>
      </div>
    </fieldset>
  );
}

function ModalCompletar({
  abierto,
  segundos,
  enCurso,
  sinArchivos,
  enviando = false,
  error = null,
  onEntregar,
  onCerrar,
}: {
  abierto: boolean;
  segundos: number;
  enCurso: boolean;
  sinArchivos: boolean;
  enviando?: boolean;
  error?: string | null;
  onEntregar: (dificultad: number) => void;
  onCerrar: () => void;
}) {
  const [dificultad, setDificultad] = useState(3);
  const minutos = Math.floor(segundos / 60);
  const sinTiempo = segundos === 0;

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Completar mi parte">
      <p className="detalle-tarea-modal-subtitulo">
        Cuéntanos cómo te fue antes de entregar.
      </p>

      <div className="detalle-tarea-tiempo-registrado">
        <span className="detalle-tarea-etiqueta">Tiempo registrado</span>
        <output>{sinTiempo ? "0 min" : formatearDuracion(minutos || 1)}</output>
      </div>

      <SelectorDificultad valor={dificultad} onCambiar={setDificultad} />

      {enCurso && (
        <p className="detalle-tarea-error" role="alert">
          Pausa tu cronómetro antes de completar tu parte.
        </p>
      )}
      {!enCurso && sinTiempo && (
        <p className="detalle-tarea-aviso">
          No registraste tiempo en el cronómetro. ¿Completar de todos modos?
        </p>
      )}
      {sinArchivos && (
        <p className="detalle-tarea-aviso">
          Aún no has subido ningún archivo a esta tarea. ¿Quieres entregarla de
          todos modos?
        </p>
      )}

      {error && (
        <p className="detalle-tarea-error" role="alert">
          {error}
        </p>
      )}

      <div className="detalle-tarea-modal-acciones">
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-secundario"
          onClick={onCerrar}
          disabled={enviando}
        >
          Volver
        </button>
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-primario"
          disabled={enviando}
          onClick={() => onEntregar(dificultad)}
        >
          {enviando
            ? "Entregando…"
            : sinArchivos
              ? "Entregar sin archivos"
              : "Entregar"}
        </button>
      </div>
    </Modal>
  );
}

function AccionesLider({
  completada,
  onEditar,
  onReasignar,
  onEliminar,
  onReabrir,
}: {
  completada: boolean;
  onEditar: () => void;
  onReasignar: () => void;
  onEliminar: () => void;
  onReabrir: () => void;
}) {
  return (
    <Tarjeta
      titulo="Acciones del líder"
      extra={<span className="detalle-tarea-etiqueta-personal">Líder</span>}
    >
      <div className="detalle-tarea-acciones-lider">
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-secundario"
          disabled={completada}
          onClick={onEditar}
          aria-describedby={
            completada ? "detalle-tarea-nota-editar" : undefined
          }
        >
          Editar tarea
        </button>
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-secundario"
          disabled={completada}
          onClick={onReasignar}
          aria-describedby={
            completada ? "detalle-tarea-nota-editar" : undefined
          }
        >
          Reasignar integrantes
        </button>
        {completada && (
          <button
            type="button"
            className="detalle-tarea-boton detalle-tarea-boton-primario"
            onClick={onReabrir}
          >
            Reabrir tarea
          </button>
        )}
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-peligro"
          onClick={onEliminar}
        >
          Eliminar tarea
        </button>
      </div>
      {completada && (
        <p id="detalle-tarea-nota-editar" className="detalle-tarea-nota">
          Esta tarea está completada. Reábrela para editarla.
        </p>
      )}
    </Tarjeta>
  );
}

function ModalEditarTarea({
  abierto,
  tarea,
  idGrupo,
  usuarioActualId,
  onCerrar,
  onGuardada,
}: {
  abierto: boolean;
  tarea: TareaBackend;
  idGrupo: number;
  usuarioActualId: number | null;
  onCerrar: () => void;
  onGuardada: () => void;
}) {
  const [enviando, setEnviando] = useState(false);
  const cerrar = () => {
    if (!enviando) onCerrar();
  };

  return (
    <Modal abierto={abierto} onCerrar={cerrar} titulo="Editar tarea">
      <fieldset className="detalle-tarea-fieldset">
        <FormularioNuevaTarea
          formId={FORM_EDITAR_ID}
          modo="grupal"
          idGrupo={idGrupo}
          integrantes={[]}
          usuarioActualId={usuarioActualId}
          tareaAEditar={tarea}
          embebidoEnModal
          onDescartar={cerrar}
          onTareaCreada={onGuardada}
          onEstadoEnvioChange={setEnviando}
        />
      </fieldset>
      <div className="detalle-tarea-modal-acciones">
        <button
          type="button"
          className="detalle-tarea-boton detalle-tarea-boton-secundario"
          onClick={cerrar}
          disabled={enviando}
        >
          Cancelar
        </button>
        <button
          type="submit"
          form={FORM_EDITAR_ID}
          className="detalle-tarea-boton detalle-tarea-boton-primario"
          disabled={enviando}
        >
          {enviando ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </Modal>
  );
}

function ModalReasignar({
  idGrupo,
  idTarea,
  asignados,
  usuarioActualId,
  onCerrar,
  onGuardada,
}: {
  idGrupo: number;
  idTarea: number;
  asignados: IntegranteAsignadoBackend[];
  usuarioActualId: number | null;
  onCerrar: () => void;
  onGuardada: () => void;
}) {
  const [integrantes, setIntegrantes] = useState<IntegranteAsignable[]>([]);
  const idsActuales = useMemo(
    () => asignados.map((asignado) => asignado.id_usuario),
    [asignados],
  );
  const [asignadosAnteriores, setAsignadosAnteriores] = useState(asignados);
  const [seleccionados, setSeleccionados] = useState(idsActuales);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmarQuitar, setConfirmarQuitar] = useState(false);

  if (asignadosAnteriores !== asignados) {
    setAsignadosAnteriores(asignados);
    setSeleccionados(idsActuales);
    setCargando(true);
    setErrorCarga(null);
    setErrorAccion(null);
    setConfirmarQuitar(false);
  }

  // Al abrir, carga los integrantes del grupo y deja marcados los asignados actuales.
  useEffect(() => {
    let activo = true;

    obtenerIntegrantes(idGrupo)
      .then((datos) => {
        if (!activo) return;
        const completados = new Set(
          asignados.filter((asignado) => asignado.completado).map((asignado) => asignado.id_usuario),
        );
        setIntegrantes(datos.map((integrante) => ({
          id_usuario: integrante.id_usuario,
          correo_electronico: integrante.correo_electronico,
          rol: integrante.rol,
          completado: completados.has(integrante.id_usuario),
        })));
      })
      .catch((err) => {
        if (!activo) return;
        setErrorCarga(
          esErrorDePermiso(err)
            ? "No tienes permiso para ver los integrantes de este grupo."
            : mensajeDeError(
                err,
                "No se pudieron cargar los integrantes del grupo.",
              ),
        );
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [idGrupo, asignados]);

  const quitados = idsActuales.filter((id) => !seleccionados.includes(id));
  const agregados = seleccionados.filter((id) => !idsActuales.includes(id));
  const hayCambios = quitados.length > 0 || agregados.length > 0;
  const sinAsignados = seleccionados.length === 0;

  function nombreDe(id: number): string {
    const integrante = integrantes.find((item) => item.id_usuario === id);
    return (
      integrante?.nombre ||
      integrante?.correo_electronico ||
      asignados.find((item) => item.id_usuario === id)?.correo_electronico ||
      `Usuario ${id}`
    );
  }

  const completadosQuitados = asignados.filter(
    (asignado) =>
      asignado.completado && quitados.includes(asignado.id_usuario),
  );

  async function aplicar() {
    setEnviando(true);
    setErrorAccion(null);
    try {
      await reasignarAsignadosTarea(idTarea, seleccionados);
      setConfirmarQuitar(false);
      onGuardada();
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "";
      const normalizado = mensaje.toLowerCase();
      if (esErrorDePermiso(err)) {
        setErrorAccion("No tienes permiso para reasignar esta tarea.");
      } else if (
        normalizado.includes("reábrela") ||
        mensaje.includes("409")
      ) {
        setErrorAccion("La tarea está completada. Reábrela para editarla.");
      } else if (
        normalizado.includes("no encontrada") ||
        mensaje.includes("404")
      ) {
        setErrorAccion("La tarea no existe o fue eliminada.");
      } else {
        setErrorAccion(
          mensajeDeError(err, "No se pudieron guardar los cambios."),
        );
      }
      setConfirmarQuitar(false);
    } finally {
      setEnviando(false);
    }
  }

  function confirmar() {
    if (sinAsignados) return;
    if (quitados.length > 0) {
      setConfirmarQuitar(true);
      return;
    }
    void aplicar();
  }

  const cerrar = () => {
    if (!enviando) onCerrar();
  };

  return (
    <>
      <Modal abierto onCerrar={cerrar} titulo="Reasignar integrantes">
        <fieldset className="detalle-tarea-fieldset" disabled={enviando}>
          {cargando ? (
            <p className="detalle-tarea-nota">Cargando integrantes…</p>
          ) : errorCarga ? (
            <p className="detalle-tarea-error" role="alert">
              {errorCarga}
            </p>
          ) : (
            <>
              <p className="detalle-tarea-nota">
                Marca quiénes trabajan en esta tarea. El líder también puede
                quitarse o quedarse.
              </p>
              <AsignarIntegrantes
                integrantes={integrantes}
                seleccionados={seleccionados}
                onChange={setSeleccionados}
                usuarioActualId={usuarioActualId}
                etiqueta="Integrantes del grupo"
              />
              {sinAsignados && (
                <p className="detalle-tarea-nota" role="alert">
                  La tarea necesita al menos un asignado.
                </p>
              )}
              {errorAccion && (
                <p className="detalle-tarea-error" role="alert">
                  {errorAccion}
                </p>
              )}
            </>
          )}
        </fieldset>

        <div className="detalle-tarea-modal-acciones">
          <button
            type="button"
            className="detalle-tarea-boton detalle-tarea-boton-secundario"
            onClick={cerrar}
            disabled={enviando}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="detalle-tarea-boton detalle-tarea-boton-primario"
            onClick={confirmar}
            disabled={
              !hayCambios || sinAsignados || cargando || enviando || !!errorCarga
            }
          >
            {enviando ? "Guardando…" : "Confirmar"}
          </button>
        </div>
      </Modal>

      <DialogoConfirmacion
        abierto={confirmarQuitar}
        titulo="Quitar integrantes"
        peligro
        textoConfirmar="Quitar y guardar"
        cargando={enviando}
        mensaje={
          <>
            <p>
              Vas a quitar de esta tarea a{" "}
              <strong>{quitados.map(nombreDe).join(", ")}</strong>.
            </p>
            <p>
              Se borrarán sus archivos subidos, sus sesiones de cronómetro, su
              historial y su asignación. No se puede deshacer.
            </p>
            {completadosQuitados.length > 0 && (
              <p>
                Ojo:{" "}
                <strong>{completadosQuitados.map((a) => nombreDe(a.id_usuario)).join(", ")}</strong>{" "}
                {completadosQuitados.length === 1
                  ? "ya había completado su parte."
                  : "ya habían completado su parte."}
              </p>
            )}
            {errorAccion && (
              <p className="detalle-tarea-error" role="alert">
                {errorAccion}
              </p>
            )}
          </>
        }
        onConfirmar={() => void aplicar()}
        onCancelar={() => {
          if (!enviando) setConfirmarQuitar(false);
        }}
      />
    </>
  );
}

function Esqueleto() {
  return (
    <div
      className="detalle-tarea-esqueleto"
      aria-busy="true"
      aria-label="Cargando tarea"
    >
      <div className="detalle-tarea-esq-bloque detalle-tarea-esq-titulo" />
      <div className="detalle-tarea-esq-fila">
        <div className="detalle-tarea-esq-bloque detalle-tarea-esq-chip" />
        <div className="detalle-tarea-esq-bloque detalle-tarea-esq-chip" />
      </div>
      <div className="detalle-tarea-cuadricula">
        <div className="detalle-tarea-columna">
          <div className="detalle-tarea-esq-bloque detalle-tarea-esq-tarjeta" />
          <div className="detalle-tarea-esq-bloque detalle-tarea-esq-tarjeta-baja" />
          <div className="detalle-tarea-esq-bloque detalle-tarea-esq-tarjeta" />
        </div>
        <div className="detalle-tarea-columna">
          <div className="detalle-tarea-esq-bloque detalle-tarea-esq-tarjeta" />
        </div>
      </div>
    </div>
  );
}

function MensajeCentral({
  titulo,
  texto,
  accion,
}: {
  titulo: string;
  texto: string;
  accion?: ReactNode;
}) {
  return (
    <div className="detalle-tarea-mensaje-central" role="alert">
      <h1 className="detalle-tarea-mensaje-titulo">{titulo}</h1>
      <p>{texto}</p>
      {accion}
    </div>
  );
}

function DetalleTareaGrupoPage() {
  const { idGrupo, idTarea } = useParams();
  const idG = Number(idGrupo);
  const idT = Number(idTarea);
  if (Number.isNaN(idG) || Number.isNaN(idT)) return <Navigate to="/grupos" replace />;
  const idUsuarioActual = obtenerIdUsuarioActual();
  return (
    <DetalleTareaGrupo
      key={`${idG}:${idT}:${idUsuarioActual}`}
      idG={idG}
      idT={idT}
      idUsuarioActual={idUsuarioActual}
    />
  );
}

function DetalleTareaGrupo({ idG, idT, idUsuarioActual }: {
  idG: number;
  idT: number;
  idUsuarioActual: number | null;
}) {
  const navigate = useNavigate();

  const [grupo, setGrupo] = useState<GrupoConRol | null>(null);
  const [tarea, setTarea] = useState<TareaBackend | null>(null);
  const [asignados, setAsignados] = useState<IntegranteAsignadoBackend[]>([]);
  const [archivos, setArchivos] = useState<ArchivoTarea[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [tiempoPropioSegundos, setTiempoPropioSegundos] = useState<
    number | null
  >(null);
  const [estado, setEstado] = useState<EstadoPantalla>("cargando");
  const [descargandoId, setDescargandoId] = useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [subiendoArchivo, setSubiendoArchivo] = useState(false);
  const [errorArchivos, setErrorArchivos] = useState<string | null>(null);
  const [completando, setCompletando] = useState(false);
  const [errorCompletar, setErrorCompletar] = useState<string | null>(null);
  const [modalCompletar, setModalCompletar] = useState(false);
  const [confirmarEliminarTarea, setConfirmarEliminarTarea] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  const [modalReasignar, setModalReasignar] = useState(false);
  const [eliminandoTarea, setEliminandoTarea] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);
  const [confirmarReabrir, setConfirmarReabrir] = useState(false);
  const [reabriendo, setReabriendo] = useState(false);
  const [errorReabrir, setErrorReabrir] = useState<string | null>(null);
  const [archivoPorEliminar, setArchivoPorEliminar] =
    useState<ArchivoTarea | null>(null);
  const [sesionActiva, setSesionActiva] =
    useState<SesionCronometroBackend | null>(null);
  const [iniciandoCrono, setIniciandoCrono] = useState(false);
  const [pausandoCrono, setPausandoCrono] = useState(false);
  const [reiniciandoCrono, setReiniciandoCrono] = useState(false);
  const [errorCrono, setErrorCrono] = useState<string | null>(null);
  const [confirmarReiniciarCrono, setConfirmarReiniciarCrono] = useState(false);
  const [segundosDescartar, setSegundosDescartar] = useState(0);

  const esLider = grupo?.rol === "lider";
  const yo = asignados.find((asignado) => asignado.id_usuario === idUsuarioActual) ?? null;
  const esAsignado = yo !== null;
  const completada = tarea ? normalizarEstado(tarea.estado) === "completada" : false;
  const puedeTrabajar = esAsignado && !yo?.completado && !completada;
  const sinArchivosPropios = archivos.filter((archivo) => archivo.puede_eliminar).length === 0;

  const nombreCategoria = useMemo(() => {
    if (!tarea) return "Sin categoría";
    return (
      categorias.find((categoria) => categoria.id_categoria === tarea.id_categoria)
        ?.nombre_categoria ?? "Sin categoría"
    );
  }, [categorias, tarea]);

  const cargar = useCallback(() => listarMisGrupos()
    .then(async (misGrupos) => {
      const grupoEncontrado =
        misGrupos.find((grupoActual) => grupoActual.id_grupo === idG) ?? null;
      if (!grupoEncontrado) {
        setGrupo(null);
        setEstado("sin-permisos");
        return;
      }
      setGrupo(grupoEncontrado);

      const [tareaDatos, asignadosDatos, archivosDatos, categoriasDatos, sesiones] =
        await Promise.all([
          obtenerTarea(idT),
          listarAsignadosTarea(idT),
          listarArchivosTarea(idT),
          listarCategorias().catch(() => [] as Categoria[]),
          idUsuarioActual != null
            ? listarSesionesUsuario(idUsuarioActual).catch(() => null)
            : Promise.resolve(null as SesionCronometroBackend[] | null),
        ]);

      if (tareaDatos.id_grupo !== idG) {
        setEstado("no-encontrada");
        return;
      }

      const sesionesDeLaTarea =
        sesiones?.filter((sesion) => sesion.id_tarea === idT) ?? [];

      setTarea(tareaDatos);
      setAsignados(asignadosDatos);
      setArchivos(archivosDatos);
      setCategorias(categoriasDatos);
      setSesionActiva(
        sesiones
          ? (sesionesDeLaTarea.find(
              (sesion) =>
                sesion.id_usuario === idUsuarioActual &&
                sesion.fecha_fin == null,
            ) ?? null)
          : null,
      );
      setTiempoPropioSegundos(
        sesiones
          ? sesionesDeLaTarea
              .filter((sesion) => sesion.duracion != null)
              .reduce(
                (total, sesion) => total + (sesion.duracion ?? 0),
                0,
              )
          : null,
      );
      setEstado("lista");
    })
    .catch((err: unknown) => {
      if (esErrorDePermiso(err)) {
        setEstado("sin-permisos");
      } else {
        const mensaje = (err instanceof Error ? err.message : "").toLowerCase();
        if (
          mensaje.includes("no encontrada") ||
          mensaje.includes("404")
        ) {
          setEstado("no-encontrada");
        } else {
          setEstado("error");
        }
      }
    }), [idG, idT, idUsuarioActual]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  async function descargar(archivo: ArchivoTarea) {
    setErrorArchivos(null);
    setDescargandoId(archivo.id_archivo);
    try {
      const blob = await descargarArchivoTarea(idT, archivo.id_archivo);
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = archivo.nombre;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (err) {
      setErrorArchivos(
        esErrorDePermiso(err)
          ? "No tienes permiso para descargar este archivo."
          : "No se pudo descargar el archivo.",
      );
    } finally {
      setDescargandoId(null);
    }
  }

  async function subirArchivo(archivo: File) {
    setErrorArchivos(null);
    setSubiendoArchivo(true);
    try {
      await subirArchivoTarea(idT, archivo);
      await cargar();
    } catch (err) {
      if (esErrorDePermiso(err)) {
        setEstado("sin-permisos");
      } else {
        setErrorArchivos(mensajeDeError(err, "No se pudo subir el archivo."));
      }
    } finally {
      setSubiendoArchivo(false);
    }
  }

  async function eliminarArchivo(archivo: ArchivoTarea) {
    setArchivoPorEliminar(null);
    setErrorArchivos(null);
    setEliminandoId(archivo.id_archivo);
    try {
      await eliminarArchivoTarea(idT, archivo.id_archivo);
      await cargar();
    } catch (err) {
      if (esErrorDePermiso(err)) {
        setEstado("sin-permisos");
      } else {
        setErrorArchivos(
          mensajeDeError(err, "No se pudo eliminar el archivo."),
        );
      }
    } finally {
      setEliminandoId(null);
    }
  }

  async function completarParte(dificultad: number) {
    setErrorCompletar(null);
    setCompletando(true);
    try {
      await completarParteTarea(idT, dificultad);
      setModalCompletar(false);
      await cargar();
    } catch (err) {
      if (esErrorDePermiso(err)) {
        setModalCompletar(false);
        setEstado("sin-permisos");
      } else {
        setErrorCompletar(
          mensajeDeError(err, "No se pudo completar tu parte."),
        );
      }
    } finally {
      setCompletando(false);
    }
  }

  async function iniciarCronometro() {
    if (idUsuarioActual == null || sesionActiva) return;
    setErrorCrono(null);
    setIniciandoCrono(true);
    try {
      const sesion = await iniciarSesionCronometro(idUsuarioActual, idT);
      setSesionActiva(sesion);
    } catch (err) {
      if (esErrorDePermiso(err)) {
        setEstado("sin-permisos");
      } else {
        setErrorCrono(
          mensajeDeError(err, "No se pudo iniciar el cronómetro."),
        );
      }
    } finally {
      setIniciandoCrono(false);
    }
  }

  async function pausarCronometro() {
    if (!sesionActiva) return;
    setErrorCrono(null);
    setPausandoCrono(true);
    try {
      const finalizada = await finalizarSesionCronometro(
        sesionActiva.id_sesion,
      );
      setSesionActiva(null);
      setTiempoPropioSegundos(
        (total) => (total ?? 0) + (finalizada.duracion ?? 0),
      );
      await cargar();
    } catch (err) {
      if (esErrorDePermiso(err)) {
        setEstado("sin-permisos");
      } else {
        setErrorCrono(
          mensajeDeError(err, "No se pudo guardar el tiempo del cronómetro."),
        );
      }
    } finally {
      setPausandoCrono(false);
    }
  }

  async function reiniciarCronometro() {
    setErrorCrono(null);
    setReiniciandoCrono(true);
    try {
      await reiniciarSesionesCronometro(idT);
      setSesionActiva(null);
      setTiempoPropioSegundos(0);
      setConfirmarReiniciarCrono(false);
      await cargar();
    } catch (err) {
      if (esErrorDePermiso(err)) {
        setConfirmarReiniciarCrono(false);
        setEstado("sin-permisos");
      } else {
        setErrorCrono(
          mensajeDeError(err, "No se pudo reiniciar el cronómetro."),
        );
      }
    } finally {
      setReiniciandoCrono(false);
    }
  }

  async function reabrir() {
    setErrorReabrir(null);
    setReabriendo(true);
    try {
      await reabrirTarea(idT);
      setConfirmarReabrir(false);
      await cargar();
    } catch (err) {
      if (esErrorDePermiso(err)) {
        setConfirmarReabrir(false);
        setEstado("sin-permisos");
      } else {
        setErrorReabrir(
          mensajeDeError(err, "No se pudo reabrir la tarea."),
        );
      }
    } finally {
      setReabriendo(false);
    }
  }

  async function eliminarTareaConfirmada() {
    setErrorEliminar(null);
    setEliminandoTarea(true);
    try {
      await eliminarTarea(idT);
      setConfirmarEliminarTarea(false);
      navigate(`/grupos/${idG}/tareas`, { replace: true });
    } catch (err) {
      if (esErrorDePermiso(err)) {
        setConfirmarEliminarTarea(false);
        setEstado("sin-permisos");
      } else {
        const mensaje = (err instanceof Error ? err.message : "").toLowerCase();
        if (mensaje.includes("no encontrada") || mensaje.includes("404")) {
          setConfirmarEliminarTarea(false);
          setEstado("no-encontrada");
        } else {
          setErrorEliminar(
            mensajeDeError(err, "No se pudo eliminar la tarea."),
          );
        }
      }
    } finally {
      setEliminandoTarea(false);
    }
  }

  if (estado === "cargando") {
    return (
      <div className="detalle-tarea-pagina">
        <div className="detalle-tarea-contenedor">
          <Esqueleto />
        </div>
      </div>
    );
  }

  if (estado === "sin-permisos") {
    return (
      <div className="detalle-tarea-pagina">
        <div className="detalle-tarea-contenedor">
          <MensajeCentral
            titulo="Sin acceso"
            texto="No perteneces a este grupo."
            accion={
              <Link to="/grupos" className="detalle-tarea-volver">
                ← Volver a Mis Grupos
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (estado === "no-encontrada") {
    return (
      <div className="detalle-tarea-pagina">
        <div className="detalle-tarea-contenedor">
          <MensajeCentral
            titulo="Tarea no encontrada"
            texto="La tarea que buscas no existe o fue eliminada."
            accion={
              <Link
                to={`/grupos/${idG}/tareas`}
                className="detalle-tarea-volver"
              >
                ← Volver a las tareas del grupo
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (estado === "error" || !tarea || !grupo) {
    return (
      <div className="detalle-tarea-pagina">
        <div className="detalle-tarea-contenedor">
          <MensajeCentral
            titulo="No pudimos cargar la tarea"
            texto="Revisa tu conexión e inténtalo otra vez."
            accion={
              <button
                type="button"
                className="detalle-tarea-boton detalle-tarea-boton-primario"
                onClick={() => {
                  setEstado("cargando");
                  void cargar();
                }}
              >
                Reintentar
              </button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="detalle-tarea-pagina">
      <div className="detalle-tarea-contenedor">
        <Link to={`/grupos/${idG}/tareas`} className="detalle-tarea-volver">
          <span aria-hidden="true">←</span> Volver a las tareas del grupo
        </Link>

        {completada && (
          <div className="detalle-tarea-banner" role="status">
            <span className="detalle-tarea-banner-marca" aria-hidden="true" />
            Esta tarea está completada
          </div>
        )}

        <Encabezado
          tarea={tarea}
          esTuya={esAsignado}
          sinArchivos={archivos.length === 0}
        />

        {!esAsignado && (
          <p className="detalle-tarea-solo-lectura">
            No estás asignado a esta tarea. Solo puedes consultarla.
          </p>
        )}

        <div className="detalle-tarea-cuadricula">
          <div className="detalle-tarea-columna">
            <InfoTarea
              tarea={tarea}
              categoria={nombreCategoria}
              prioridad={mapearPrioridad(tarea.prioridad)}
            />
            <Progreso asignados={asignados} />
            <ListaAsignados
              asignados={asignados}
              idUsuarioActual={idUsuarioActual}
            />
            <TiemposIntegrantes
              asignados={asignados}
              idUsuarioActual={idUsuarioActual}
              tiempoPropioSegundos={tiempoPropioSegundos}
            />
          </div>

          <aside className="detalle-tarea-columna" aria-label="Acciones">
            {puedeTrabajar && (
              <MiCronometro
                segundosGuardados={tiempoPropioSegundos ?? 0}
                sesionActiva={sesionActiva}
                iniciando={iniciandoCrono}
                pausando={pausandoCrono}
                reiniciando={reiniciandoCrono}
                error={errorCrono}
                onIniciar={() => void iniciarCronometro()}
                onPausar={() => void pausarCronometro()}
                onReiniciar={() => {
                  setErrorCrono(null);
                  setSegundosDescartar(
                    Math.max(0, Math.floor(tiempoPropioSegundos ?? 0)) +
                      segundosTranscurridos(sesionActiva),
                  );
                  setConfirmarReiniciarCrono(true);
                }}
              />
            )}

            {esAsignado && !completada && (
              <div className="detalle-tarea-completar">
                {yo?.completado ? (
                  <p className="detalle-tarea-completado-ok" role="status">
                    <span
                      className="detalle-tarea-check"
                      aria-hidden="true"
                    />
                    Tu parte está completada
                  </p>
                ) : (
                  <>
                    <button
                      type="button"
                      className="detalle-tarea-boton detalle-tarea-boton-primario detalle-tarea-boton-grande"
                      disabled={sesionActiva !== null}
                      title={
                        sesionActiva !== null
                          ? "Pausa tu cronómetro antes de completar tu parte."
                          : undefined
                      }
                      onClick={() => {
                        setErrorCompletar(null);
                        setModalCompletar(true);
                      }}
                    >
                      Completar mi parte
                    </button>
                    {sesionActiva !== null && (
                      <p className="detalle-tarea-nota">
                        Pausa tu cronómetro antes de completar tu parte.
                      </p>
                    )}
                  </>
                )}
              </div>
            )}

            <Archivos
              archivos={archivos}
              maximo={tarea.max_archivos}
              puedeSubir={puedeTrabajar}
              descargandoId={descargandoId}
              eliminandoId={eliminandoId}
              subiendo={subiendoArchivo}
              errorArchivos={errorArchivos}
              onSubir={(archivo) => void subirArchivo(archivo)}
              onEliminar={(archivo) => setArchivoPorEliminar(archivo)}
              onDescargar={(archivo) => void descargar(archivo)}
            />

            {esLider && (
              <AccionesLider
                completada={completada}
                onEditar={() => setModalEditar(true)}
                onReasignar={() => setModalReasignar(true)}
                onEliminar={() => {
                  setErrorEliminar(null);
                  setConfirmarEliminarTarea(true);
                }}
                onReabrir={() => {
                  setErrorReabrir(null);
                  setConfirmarReabrir(true);
                }}
              />
            )}
          </aside>
        </div>

        <ModalCompletar
          abierto={modalCompletar && puedeTrabajar}
          segundos={tiempoPropioSegundos ?? 0}
          enCurso={sesionActiva !== null}
          sinArchivos={sinArchivosPropios}
          enviando={completando}
          error={errorCompletar}
          onEntregar={(dificultad) => void completarParte(dificultad)}
          onCerrar={() => {
            setModalCompletar(false);
            setErrorCompletar(null);
          }}
        />

        <ModalEditarTarea
          abierto={modalEditar}
          tarea={tarea}
          idGrupo={idG}
          usuarioActualId={idUsuarioActual}
          onCerrar={() => setModalEditar(false)}
          onGuardada={() => {
            setModalEditar(false);
            void cargar();
          }}
        />

        {modalReasignar && (
          <ModalReasignar
            idGrupo={idG}
            idTarea={idT}
            asignados={asignados}
            usuarioActualId={idUsuarioActual}
            onCerrar={() => setModalReasignar(false)}
            onGuardada={() => {
              setModalReasignar(false);
              void cargar();
            }}
          />
        )}

        <DialogoConfirmacion
          abierto={confirmarEliminarTarea}
          titulo="Eliminar tarea"
          peligro
          textoConfirmar="Eliminar"
          cargando={eliminandoTarea}
          mensaje={
            <>
              <p>
                ¿Eliminar «{tarea.nombre}»? Se borrarán sus archivos, tiempos y
                asignaciones para todos. No se puede deshacer.
              </p>
              {completada && (
                <p>Como está completada, también saldrá del historial.</p>
              )}
              {errorEliminar && (
                <p className="detalle-tarea-error" role="alert">
                  {errorEliminar}
                </p>
              )}
            </>
          }
          onConfirmar={() => void eliminarTareaConfirmada()}
          onCancelar={() => {
            setConfirmarEliminarTarea(false);
            setErrorEliminar(null);
          }}
        />

        <DialogoConfirmacion
          abierto={confirmarReabrir}
          titulo="Reabrir tarea"
          textoConfirmar="Reabrir"
          cargando={reabriendo}
          mensaje={
            <>
              <p>
                ¿Reabrir esta tarea? Se borrarán las entregas de todos los
                asignados (dificultad y tiempo registrados) y tendrán que
                completar su parte otra vez. Los archivos se conservan.
              </p>
              {errorReabrir && (
                <p className="detalle-tarea-error" role="alert">
                  {errorReabrir}
                </p>
              )}
            </>
          }
          onConfirmar={() => void reabrir()}
          onCancelar={() => {
            setConfirmarReabrir(false);
            setErrorReabrir(null);
          }}
        />

        <DialogoConfirmacion
          abierto={confirmarReiniciarCrono}
          titulo="Reiniciar cronómetro"
          peligro
          textoConfirmar="Reiniciar"
          cargando={reiniciandoCrono}
          mensaje={
            <>
              <p>
                Se borrará todo el tiempo guardado en esta tarea:{" "}
                <strong>{formatearCronometro(segundosDescartar)}</strong>. El
                reloj volverá a <strong>00:00:00</strong> y quedará detenido.
              </p>
              <p>Esta acción no se puede deshacer.</p>
              {errorCrono && (
                <p className="detalle-tarea-error" role="alert">
                  {errorCrono}
                </p>
              )}
            </>
          }
          onConfirmar={() => void reiniciarCronometro()}
          onCancelar={() => {
            setConfirmarReiniciarCrono(false);
            setErrorCrono(null);
          }}
        />

        <DialogoConfirmacion
          abierto={archivoPorEliminar !== null}
          titulo="Eliminar archivo"
          peligro
          textoConfirmar="Eliminar"
          mensaje={
            <p>
              ¿Eliminar «{archivoPorEliminar?.nombre}»? No se puede deshacer.
            </p>
          }
          onConfirmar={() => {
            if (archivoPorEliminar) void eliminarArchivo(archivoPorEliminar);
          }}
          onCancelar={() => setArchivoPorEliminar(null)}
        />
      </div>
    </div>
  );
}

export default DetalleTareaGrupoPage;
