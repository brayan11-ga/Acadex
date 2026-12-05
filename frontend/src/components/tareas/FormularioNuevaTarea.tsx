// Ruta: frontend/src/components/tareas/FormularioNuevaTarea.tsx
import { useEffect, useId, useState } from "react";
import { ErrorApi } from "../../services/api";
import { fechaEntregaParaApi, fechaEntregaParaCampo, instanteEntrega } from "../../utils/fechaEntrega";
import caraNivel1 from "../../assets/icons/dificultad/1.png";
import caraNivel2 from "../../assets/icons/dificultad/2.png";
import caraNivel3 from "../../assets/icons/dificultad/3.png";
import caraNivel4 from "../../assets/icons/dificultad/4.png";
import caraNivel5 from "../../assets/icons/dificultad/5.png";
import iconoCategorias from "../../assets/icons/ui/categorias.png";
import iconoCalendario from "../../assets/icons/ui/calendario.png";
import iconoReloj from "../../assets/icons/ui/reloj.png";
import { listarCategorias, type Categoria } from "../../services/categorias";
import {
  crearTarea,
  crearTareaConPdf,
  actualizarTarea,
  analizarDocumentoIA,
  subirArchivoTarea,
  crearTareaGrupal,
  type ActualizarTareaPayload,
  type TareaBackend,
} from "../../services/tareas";
import { SeccionAdjuntosTarea } from "./SeccionAdjuntosTarea";
import { SelectorArchivosPendientes } from "./SelectorArchivosPendientes";
import { adjuntosHabilitados } from "../../config/featureFlags";
import { claveArchivo, TAMANO_MAXIMO_ADJUNTO } from "./validacionArchivosTarea";
import AsignarIntegrantes from "../tareas-grupo/AsignarIntegrantes";
import { validarAsignados } from "../tareas-grupo/validarAsignados";
import type { IntegranteAsignable } from "../../types/tareaGrupo";

const NIVELES_DIFICULTAD = [
  { nivel: 1, icono: caraNivel1, etiqueta: "Muy fácil" },
  { nivel: 2, icono: caraNivel2, etiqueta: "Fácil" },
  { nivel: 3, icono: caraNivel3, etiqueta: "Moderada" },
  { nivel: 4, icono: caraNivel4, etiqueta: "Difícil" },
  { nivel: 5, icono: caraNivel5, etiqueta: "Muy difícil" },
];

// Tope fijo del sistema, igual que MAX_ARCHIVOS_POR_TAREA en el backend.
const MAX_ARCHIVOS_SISTEMA = 10;
const MAX_MINUTOS = 2147483647;
const CAMPOS = [
  "nombre", "descripcion", "id_categoria", "fecha_entrega", "dificultad_estimada",
  "horas", "minutos", "tiempo_estimado", "max_archivos", "ids_usuarios",
] as const;
type Campo = typeof CAMPOS[number];
type Errores = Partial<Record<Campo, string>>;


interface FormularioProps {
  onDescartar: () => void;
  onTareaCreada: () => void;
  tareaAEditar?: TareaBackend | null;
  modo?: "individual" | "grupal";
  idGrupo?: number;
  integrantes?: IntegranteAsignable[];
  usuarioActualId?: number | null;
  embebidoEnModal?: boolean;
  onEstadoEnvioChange?: (enviando: boolean) => void;
  onHayCambiosChange?: (hayCambios: boolean) => void;
  formId?: string;
}

function FormularioNuevaTarea({
  onDescartar,
  onTareaCreada,
  tareaAEditar,
  modo = "individual",
  idGrupo,
  integrantes = [],
  usuarioActualId = null,
  embebidoEnModal = false,
  onEstadoEnvioChange,
  onHayCambiosChange,
  formId,
}: FormularioProps) {
  const esGrupal = modo === "grupal";
  const prefijo = useId();
  const fechaOriginal = tareaAEditar ? fechaEntregaParaCampo(tareaAEditar.fecha_entrega) : "";
  const [tareaAnterior, setTareaAnterior] = useState(tareaAEditar);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [titulo, setTitulo] = useState(tareaAEditar?.nombre ?? "");
  const [intentoEnvio, setIntentoEnvio] = useState(false);
  const [confirmandoDescarte, setConfirmandoDescarte] = useState(false);
  const [idCategoria, setIdCategoria] = useState<number | null>(
    tareaAEditar?.id_categoria ?? null,
  );
  const [fecha, setFecha] = useState(
    tareaAEditar?.fecha_entrega.slice(0, 16) ?? "",
  );
  const [dificultad, setDificultad] = useState(
    tareaAEditar?.dificultad_estimada ?? 3,
  );
  const [horasEst, setHorasEst] = useState(
    tareaAEditar ? String(Math.floor(tareaAEditar.tiempo_estimado / 60)) : "",
  );
  const [minEst, setMinEst] = useState(
    tareaAEditar ? String(tareaAEditar.tiempo_estimado % 60) : "",
  );
  const [maxArchivos, setMaxArchivos] = useState(
    tareaAEditar ? String(tareaAEditar.max_archivos) : "3",
  );
  const [descripcion, setDescripcion] = useState(
    tareaAEditar?.descripcion ?? "",
  );
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorSubidaAdjuntos, setErrorSubidaAdjuntos] = useState<string | null>(
    null,
  );
  const [progresoAdjuntos, setProgresoAdjuntos] = useState<string | null>(null);
  const [archivosAdjuntosPendientes, setArchivosAdjuntosPendientes] = useState<
    File[]
  >([]);
  const [adjuntosGuardados, setAdjuntosGuardados] = useState(false);
  const [idTareaCreada, setIdTareaCreada] = useState<number | null>(null);
  const [asignados, setAsignados] = useState<number[]>([]);
  const [erroresApi, setErroresApi] = useState<Errores>({});
  const [ahora, setAhora] = useState(Date.now);
  const [sugeridos, setSugeridos] = useState<Campo[]>([]);
  const [huboSugerencia, setHuboSugerencia] = useState(false);

  const [archivoIA, setArchivoIA] = useState<File | null>(null);
  const [analizando, setAnalizando] = useState(false);
  const [avisoIA, setAvisoIA] = useState<string | null>(null);
  const [errorIA, setErrorIA] = useState<string | null>(null);

  const archivoEsPdf = Boolean(
    archivoIA &&
    archivoIA.name.toLowerCase().endsWith(".pdf") &&
    archivoIA.type === "application/pdf",
  );
  const archivoPdfAnalizable = Boolean(
    archivoIA &&
    archivoEsPdf &&
    archivoIA.size > 0 &&
    archivoIA.size <= TAMANO_MAXIMO_ADJUNTO,
  );
  const nivelActual = NIVELES_DIFICULTAD.find((n) => n.nivel === dificultad);
  const fechaCambiada = !tareaAEditar || fechaOriginal !== fecha;
  const instante = instanteEntrega(fecha);
  const horas = Number(horasEst || 0);
  const minutos = Number(minEst || 0);
  const tiempoEstimadoNum = horas * 60 + minutos;
  const maxArchivosNum = Number(maxArchivos);
  const validar = (referencia: number): Errores => {
    const errores: Errores = {};
    if (!titulo.trim()) errores.nombre = "Escribe un título.";
    else if (Array.from(titulo.trim()).length > 100) errores.nombre = "Usa como máximo 100 caracteres.";
    if (!descripcion.trim()) errores.descripcion = "Escribe una descripción.";
    if (!categorias.some((categoria) => categoria.id_categoria === idCategoria)) {
      errores.id_categoria = "Elige una categoría.";
    }
    if (!Number.isFinite(instante)) errores.fecha_entrega = "Indica la fecha y hora de entrega.";
    else if (fechaCambiada && instante <= referencia) errores.fecha_entrega = "La entrega debe ser futura.";
    if (!nivelActual) errores.dificultad_estimada = "Elige una dificultad del 1 al 5.";
    if (!horasEst || !Number.isInteger(horas) || horas < 0) errores.horas = "Indica horas enteras no negativas.";
    if (!minEst || !Number.isInteger(minutos) || minutos < 0 || minutos > 59) {
      errores.minutos = "Indica minutos enteros entre 0 y 59.";
    }
    if (!errores.horas && !errores.minutos) {
      if (tiempoEstimadoNum <= 0) errores.tiempo_estimado = "Indica una duración mayor a cero.";
      else if (tiempoEstimadoNum > MAX_MINUTOS) errores.tiempo_estimado = "La duración supera el máximo permitido.";
    }
    if (esGrupal && tareaAEditar && (
      !Number.isInteger(maxArchivosNum) || maxArchivosNum < 1 || maxArchivosNum > MAX_ARCHIVOS_SISTEMA
    )) {
      errores.max_archivos = `El máximo de archivos debe ser un número entero entre 1 y ${MAX_ARCHIVOS_SISTEMA}.`;
    }
    if (esGrupal && !tareaAEditar) {
      const errorAsignados = validarAsignados(asignados);
      if (errorAsignados) errores.ids_usuarios = errorAsignados;
      else if (asignados.some((id) => !integrantes.some((integrante) => integrante.id_usuario === id))) {
        errores.ids_usuarios = "Elige integrantes del grupo.";
      }
    }
    return errores;
  };
  const erroresLocales = validar(ahora);
  const errores = { ...erroresLocales, ...erroresApi };
  const puedeEnviar = !enviando && !analizando && (
    idTareaCreada !== null || (Object.keys(errores).length === 0 && (!esGrupal || idGrupo != null))
  );
  const camposBloqueados = enviando || analizando || idTareaCreada !== null;

  useEffect(() => {
    if (!fechaCambiada || !Number.isFinite(instante) || instante <= ahora || idTareaCreada !== null) return;
    const espera = Math.min(Math.max(0, instante - Date.now()), MAX_MINUTOS);
    const reloj = window.setTimeout(() => setAhora(Date.now()), espera);
    return () => window.clearTimeout(reloj);
  }, [ahora, fechaCambiada, instante, idTareaCreada]);

  useEffect(() => {
    onEnvioPermitidoChange?.(puedeEnviar);
  }, [onEnvioPermitidoChange, puedeEnviar]);

  const editarCampo = (campo: Campo, actualizar: () => void) => {
    actualizar();
    setErroresApi((actuales) => {
      const nuevos = { ...actuales };
      delete nuevos[campo];
      if (campo === "horas" || campo === "minutos") delete nuevos.tiempo_estimado;
      return nuevos;
    });
    setSugeridos((actuales) => actuales.filter((valor) =>
      valor !== campo && !(valor === "tiempo_estimado" && (campo === "horas" || campo === "minutos"))
    ));
  };

  const idCampo = (campo: Campo) => `${prefijo}-${campo}`;
  const atributosCampo = (campo: Campo, extra?: string) => ({
    id: idCampo(campo),
    "aria-invalid": Boolean(errores[campo] || ((campo === "horas" || campo === "minutos") && errores.tiempo_estimado)),
    "aria-describedby": [
      errores[campo] && `${idCampo(campo)}-error`,
      sugeridos.includes(campo) && `${idCampo(campo)}-ia`,
      extra,
    ].filter(Boolean).join(" ") || undefined,
  });
  const errorCampo = (campo: Campo) => errores[campo] && (
    <p className="pixel-tarea-error-campo" id={`${idCampo(campo)}-error`} role="alert">{errores[campo]}</p>
  );
  const marcaIA = (campo: Campo) => sugeridos.includes(campo) && (
    <span className="pixel-tarea-marca-ia" id={`${idCampo(campo)}-ia`}>Sugerido por IA</span>
  );

  function mostrarError(err: unknown, mensaje: string) {
    if (err instanceof ErrorApi) {
      const campos = Object.fromEntries(CAMPOS.filter((campo) => err.campos[campo])
        .map((campo) => [campo, err.campos[campo]]));
      const primero = Object.keys(campos)[0];
      if (primero) {
        setErroresApi(campos);
        const objetivo = primero === "tiempo_estimado" ? "horas" : primero;
        const control = document.getElementById(`${prefijo}-${objetivo}`);
        const enfocable = control?.matches("fieldset")
          ? control.querySelector<HTMLElement>("button, input")
          : control;
        // El control vuelve a estar disponible al terminar el envío.
        if (enfocable) requestAnimationFrame(() => enfocable.focus());
        return;
      }
    }
    setError(err instanceof Error ? err.message : mensaje);
  }

  const limpiarNumero = (valor: string, largo: number, maximo?: number) => {
    const d = valor.replace(/\D/g, "").slice(0, largo);
    return d !== "" && maximo !== undefined && Number(d) > maximo
      ? String(maximo)
      : d;
  };

  const totalMin = Number(horasEst || 0) * 60 + Number(minEst || 0);
  const tituloInvalido = intentoEnvio && !titulo.trim();
  const categoriaInvalida = intentoEnvio && idCategoria === null;
  const fechaInvalida = intentoEnvio && !fecha;
  const tiempoInvalido = intentoEnvio && totalMin <= 0;
  const maxArchivosNum = Number(maxArchivos);
  const maxArchivosInvalido =
    intentoEnvio &&
    esGrupal &&
    !!tareaAEditar &&
    (!maxArchivos.trim() ||
      maxArchivosNum < 1 ||
      maxArchivosNum > MAX_ARCHIVOS_SISTEMA);
  const cls = (invalido: boolean) =>
    `pixel-input${invalido ? " pixel-input-error" : ""}`;

  const hayCambios =
    idTareaCreada === null &&
    (tareaAEditar
      ? titulo !== tareaAEditar.nombre ||
        idCategoria !== tareaAEditar.id_categoria ||
        fecha !== tareaAEditar.fecha_entrega.slice(0, 16) ||
        dificultad !== tareaAEditar.dificultad_estimada ||
        totalMin !== tareaAEditar.tiempo_estimado ||
        descripcion !== (tareaAEditar.descripcion ?? "") ||
        (esGrupal && maxArchivos !== String(tareaAEditar.max_archivos))
      : titulo.trim() !== "" ||
        fecha !== "" ||
        dificultad !== 3 ||
        totalMin !== 0 ||
        descripcion.trim() !== "" ||
        asignados.length > 0 ||
        archivosAdjuntosPendientes.length > 0);

  useEffect(() => {
    onHayCambiosChange?.(hayCambios);
  }, [hayCambios, onHayCambiosChange]);

  const solicitarDescarte = () => {
    if (!hayCambios) {
      manejarCierreFormulario();
      return;
    }
    setConfirmandoDescarte(true);
  };

  const marcarEnviando = (valor: boolean) => {
    setEnviando(valor);
    onEstadoEnvioChange?.(valor);
  };

  const asignarTiempoEstimado = (totalMin: number) => {
    const total = Math.round(totalMin);
    setHorasEst(String(Math.floor(total / 60)));
    setMinEst(String(total % 60));
  };

  const agregarArchivosPendientes = (nuevos: File[]) => {
    if (idTareaCreada !== null) setErrorSubidaAdjuntos(null);
    setAvisoIA(null);
    setErrorIA(null);
    setArchivosAdjuntosPendientes((actuales) => {
      const claves = new Set(actuales.map(claveArchivo));
      return [
        ...actuales,
        ...nuevos.filter((archivo) => {
          const clave = claveArchivo(archivo);
          if (claves.has(clave)) return false;
          claves.add(clave);
          return true;
        }),
      ];
    });
  };

  const quitarArchivoPendiente = (archivo: File) => {
    const clave = claveArchivo(archivo);
    if (archivoIA && claveArchivo(archivoIA) === clave) {
      const restantes = archivosAdjuntosPendientes.filter(
        (actual) => claveArchivo(actual) !== clave,
      );
      setArchivoIA(restantes[restantes.length - 1] ?? null);
      setAvisoIA(null);
      setErrorIA(null);
    }
    setArchivosAdjuntosPendientes((actuales) =>
      actuales.filter((actual) => claveArchivo(actual) !== clave),
    );
    if (idTareaCreada !== null) setErrorSubidaAdjuntos(null);
  };

  const subirAdjuntosPendientes = async (
    idTarea: number,
    archivos: File[],
  ): Promise<boolean> => {
    const fallidos: File[] = [];
    for (const [indice, archivo] of archivos.entries()) {
      setProgresoAdjuntos(
        `Subiendo archivo ${indice + 1} de ${archivos.length}: ${archivo.name}`,
      );
      try {
        await subirArchivoTarea(idTarea, archivo);
      } catch {
        fallidos.push(archivo);
      }
    }

    setProgresoAdjuntos(null);
    setArchivosAdjuntosPendientes(fallidos);
    if (fallidos.length > 0) {
      setAdjuntosGuardados(false);
      setErrorSubidaAdjuntos(
        `La tarea se guardó, pero no se pudieron subir ${fallidos.length} archivo${fallidos.length === 1 ? "" : "s"}. Puedes reintentar sin crear otra tarea.`,
      );
      return false;
    }

    if (archivos.length > 0) setAdjuntosGuardados(true);
    setErrorSubidaAdjuntos(null);
    return true;
  };

  useEffect(() => {
    let activo = true;
    listarCategorias()
      .then((datos) => {
        if (!activo) return;
        setCategorias(datos);
      })
      .catch(() => {
        if (activo) setError("No se pudieron cargar las categorías");
      });
    return () => {
      activo = false;
    };
  }, [tareaAEditar]);

  if (tareaAEditar !== tareaAnterior) {
    setTareaAnterior(tareaAEditar);
    if (tareaAEditar) {
      setTitulo(tareaAEditar.nombre);
      setIdCategoria(tareaAEditar.id_categoria);
      setFecha(fechaOriginal);
      setDificultad(tareaAEditar.dificultad_estimada);
      asignarTiempoEstimado(tareaAEditar.tiempo_estimado);
      setMaxArchivos(String(tareaAEditar.max_archivos));
      setDescripcion(tareaAEditar.descripcion ?? "");
    }
  }

  const manejarAutocompletadoIA = async () => {
    if (analizando || enviando) return;
    if (!archivoIA || !archivoIA.name.toLowerCase().endsWith(".pdf")) {
      setErrorIA(null);
      setAvisoIA(
        "Para autocompletar con IA, elige un PDF. Pronto habrá más formatos.",
      );
      return;
    }
    if (!archivoEsPdf) {
      setAvisoIA(null);
      setErrorIA("No pudimos validar el PDF. Elige otro archivo.");
      return;
    }
    if (archivoIA.size === 0) {
      setAvisoIA(null);
      setErrorIA("El PDF está vacío. Elige otro archivo.");
      return;
    }
    if (archivoIA.size > TAMANO_MAXIMO_ADJUNTO) {
      setAvisoIA(null);
      setErrorIA("El PDF supera 5 MB. Elige uno más pequeño.");
      return;
    }

    setAnalizando(true);
    setError(null);
    setErrorIA(null);
    setAvisoIA("Autocompletando con IA…");

    try {
      const propuesta = await analizarDocumentoIA(archivoIA);

      setTitulo(propuesta.titulo);
      setDescripcion(propuesta.descripcion);
      setDificultad(propuesta.dificultad_estimada);
      asignarTiempoEstimado(propuesta.tiempo_estimado);

      if (
        propuesta.id_categoria &&
        categorias.some((c) => c.id_categoria === propuesta.id_categoria)
      ) {
        setIdCategoria(propuesta.id_categoria);
        nuevos.push("id_categoria");
      } else if (sugeridos.includes("id_categoria")) setIdCategoria(null);
      setSugeridos(nuevos);
      setHuboSugerencia(true);
      setErroresApi({});

      if (nuevos.length === 0) {
        setAvisoIA("El PDF no aportó sugerencias. Puedes completar la tarea manualmente.");
      } else {
        setAvisoIA(adjuntosHabilitados()
          ? "Listo. Completé los campos con sugerencias del PDF; se adjuntará al guardar."
          : "Listo. Completé los campos con sugerencias del PDF. El documento no se guardó como adjunto.");
      }

      setAvisoIA(
        adjuntosHabilitados()
          ? "Listo. Completé los campos con sugerencias del PDF; se adjuntará al guardar."
          : "Listo. Completé los campos con sugerencias del PDF. El documento no se guardó como adjunto.",
      );
    } catch (err) {
      setAvisoIA(null);
      setErrorIA(
        err instanceof Error ? err.message : "No se pudo analizar el PDF.",
      );
    } finally {
      setAnalizando(false);
    }
  };

  const manejarCierreFormulario = () => {
    if (idTareaCreada !== null) {
      onTareaCreada();
      return;
    }
    onDescartar();
  };

  const manejarEnvio = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (analizando || enviando) return;
    setError(null);
    setErroresApi({});

    if (!esGrupal && idTareaCreada !== null) {
      if (archivosAdjuntosPendientes.length === 0) {
        onTareaCreada();
        return;
      }
      setIntentoEnvio(true);
      marcarEnviando(true);
      try {
        const subidasCorrectas = await subirAdjuntosPendientes(
          idTareaCreada,
          archivosAdjuntosPendientes,
        );
        if (subidasCorrectas) onTareaCreada();
      } finally {
        marcarEnviando(false);
      }
      return;
    }

    if (!titulo.trim() || !fecha || idCategoria === null) {
      setError("Completa título, fecha y categoría");
      return;
    }

    const horas = Number(horasEst || 0);
    const minutos = Number(minEst || 0);
    const tiempoEstimadoNum = horas * 60 + minutos;
    if (
      !Number.isInteger(horas) ||
      !Number.isInteger(minutos) ||
      horas < 0 ||
      minutos < 0 ||
      minutos > 59 ||
      tiempoEstimadoNum <= 0
    ) {
      setError("El tiempo estimado debe ser mayor a 0 (minutos entre 0 y 59).");
      return;
    }

    if (
      esGrupal &&
      tareaAEditar &&
      (!maxArchivos.trim() ||
        !Number.isInteger(maxArchivosNum) ||
        maxArchivosNum < 1 ||
        maxArchivosNum > MAX_ARCHIVOS_SISTEMA)
    ) {
      setError(
        `El máximo de archivos debe ser un número entero entre 1 y ${MAX_ARCHIVOS_SISTEMA}`,
      );
      return;
    }

    const datosTarea = {
      nombre: titulo.trim(),
      descripcion: descripcion.trim(),
      fecha_entrega: fechaEntregaParaApi(fecha),
      dificultad_estimada: dificultad,
      tiempo_estimado: tiempoEstimadoNum,
      id_categoria: idCategoria,
    };
    marcarEnviando(true);
    try {
      if (esGrupal && idGrupo != null && !tareaAEditar) {
        await crearTareaGrupal(idGrupo, { ...datosTarea, ids_usuarios: asignados });
        onTareaCreada();
      } else if (tareaAEditar) {
        const datosActualizar: ActualizarTareaPayload = { ...datosTarea };
        if (!fechaCambiada) delete datosActualizar.fecha_entrega;
        if (esGrupal) datosActualizar.max_archivos = maxArchivosNum;
        await actualizarTarea(tareaAEditar.id_tarea, datosActualizar);
        onTareaCreada();
      } else {
        const guardarPdfConTarea = Boolean(
          adjuntosHabilitados() &&
          archivoPdfAnalizable &&
          archivoIA &&
          archivosAdjuntosPendientes.some(
            (archivo) => claveArchivo(archivo) === claveArchivo(archivoIA),
          ),
        );
        let nuevaTarea: TareaBackend;
        if (guardarPdfConTarea && archivoIA) {
          try {
            nuevaTarea = await crearTareaConPdf(datosTarea, archivoIA);
          } catch (err) {
            const detalle =
              err instanceof Error ? err.message : "Error al guardar el PDF.";
            setError(
              `No se pudo confirmar el guardado conjunto de la tarea y su PDF. ${detalle}`,
            );
            return;
          }
        } else {
          nuevaTarea = await crearTarea(datosTarea);
        }
        setIdTareaCreada(nuevaTarea.id_tarea);
        const adjuntosRestantes =
          guardarPdfConTarea && archivoIA
            ? archivosAdjuntosPendientes.filter(
                (archivo) => claveArchivo(archivo) !== claveArchivo(archivoIA),
              )
            : archivosAdjuntosPendientes;
        if (guardarPdfConTarea)
          setArchivosAdjuntosPendientes(adjuntosRestantes);
        if (guardarPdfConTarea && adjuntosRestantes.length === 0) {
          setAdjuntosGuardados(true);
        }
        const subidasCorrectas = await subirAdjuntosPendientes(
          nuevaTarea.id_tarea,
          adjuntosRestantes,
        );
        if (!subidasCorrectas) return;
        onTareaCreada();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al guardar la tarea",
      );
    } finally {
      marcarEnviando(false);
    }
  };

  const clasesForm = [
    "pixel-panel",
    embebidoEnModal ? "tareas-grupo-form-embebido" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <form id={formId} className={clasesForm} onSubmit={manejarEnvio} noValidate>
      {!embebidoEnModal && (
        <div className="pixel-panel-header">
          <div>
            <h2 id="formulario-tarea-titulo" className="pixel-panel-title">
              {tareaAEditar
                ? "Editar tarea"
                : esGrupal
                  ? "Nueva tarea grupal"
                  : "Nueva tarea"}
            </h2>
            <p className="pixel-panel-subtitle">
              {esGrupal
                ? "Define el objetivo y a quién le toca."
                : "Define el objetivo de tu próxima sesión"}
            </p>
          </div>
          <button
            type="button"
            className="tareas-grupo-boton tareas-grupo-boton--descartar"
            onClick={solicitarDescarte}
            disabled={
              enviando ||
              (idTareaCreada !== null && archivosAdjuntosPendientes.length > 0)
            }
          >
            {idTareaCreada !== null ? "× Cerrar" : "× Descartar"}
          </button>
        </div>
      )}
      {confirmandoDescarte && (
        <div
          className="tareas-grupo-confirmar"
          role="alertdialog"
          aria-label="Confirmar descarte"
        >
          <span>¿Descartar los cambios?</span>
          <div className="tareas-grupo-confirmar-acciones">
            <button
              type="button"
              className="tareas-grupo-boton tareas-grupo-boton--secundario tareas-grupo-boton--pequeno"
              onClick={() => setConfirmandoDescarte(false)}
            >
              Seguir editando
            </button>
            <button
              type="button"
              className="tareas-grupo-boton tareas-grupo-boton--descartar tareas-grupo-boton--pequeno"
              onClick={onDescartar}
            >
              Sí, descartar
            </button>
          </div>
        </div>
      )}
      {error && (
        <p className="pixel-error" role="alert">
          {error}
        </p>
      )}

      {huboSugerencia && (
        <p className="pixel-tarea-nota" role="status">
          Contenido sugerido por IA. Revisa los datos y completa los campos faltantes antes de guardar.
        </p>
      )}

      <div className="pixel-field">
        <label className="pixel-field-label" htmlFor={idCampo("nombre")}>Título</label>
        {marcaIA("nombre")}
        <input
          {...atributosCampo("nombre")}
          type="text"
          className={cls(tituloInvalido)}
          aria-invalid={tituloInvalido}
          autoFocus
          required
          disabled={camposBloqueados}
          placeholder="¿Qué hay que hacer?"
          value={titulo}
          onChange={(e) => editarCampo("nombre", () => setTitulo(e.target.value))}
        />
        {errorCampo("nombre")}
      </div>

      <div className="pixel-field-row">
        <div className="pixel-field">
          <label className="pixel-field-label" htmlFor={idCampo("id_categoria")}>
            <img src={iconoCategorias} alt="" className="pixel-field-icono" />
            Categoría
          </label>
          {marcaIA("id_categoria")}
          <select
            className={cls(categoriaInvalida)}
            aria-invalid={categoriaInvalida}
            value={idCategoria ?? ""}
            required
            disabled={camposBloqueados}
            onChange={(e) => editarCampo("id_categoria", () => setIdCategoria(e.target.value ? Number(e.target.value) : null))}
          >
            <option value="">Elige una categoría</option>
            {categorias.map((cat) => (
              <option key={cat.id_categoria} value={cat.id_categoria}>
                {cat.nombre_categoria}
              </option>
            ))}
          </select>
          {errorCampo("id_categoria")}
        </div>

        <div className="pixel-field">
          <label className="pixel-field-label" htmlFor={idCampo("fecha_entrega")}>
            <img src={iconoCalendario} alt="" className="pixel-field-icono" />
            Fecha de entrega
          </label>
          <input
            {...atributosCampo("fecha_entrega", `${idCampo("fecha_entrega")}-zona`)}
            type="datetime-local"
            className={cls(fechaInvalida)}
            aria-invalid={fechaInvalida}
            value={fecha}
            required
            disabled={camposBloqueados}
            onChange={(e) => editarCampo("fecha_entrega", () => {
              setFecha(e.target.value);
              setAhora(Date.now());
            })}
          />
          <p className="pixel-tarea-nota" id={`${idCampo("fecha_entrega")}-zona`}>Hora de Colombia (UTC−05:00).</p>
          {errorCampo("fecha_entrega")}
        </div>
      </div>

      <div className="pixel-field-row">
        <fieldset className="pixel-field pixel-tarea-grupo-campos" {...atributosCampo("dificultad_estimada")}>
          <legend className="pixel-field-label">Dificultad estimada</legend>
          {marcaIA("dificultad_estimada")}
          <div className="pixel-dificultad-row">
            <div className="pixel-dificultad-group">
              {NIVELES_DIFICULTAD.map(({ nivel, icono }) => (
                <button
                  key={nivel}
                  type="button"
                  aria-label={`Dificultad ${nivel}`}
                  aria-pressed={dificultad === nivel}
                  disabled={camposBloqueados}
                  className={`pixel-dificultad-btn nivel-${nivel}${dificultad === nivel ? " active" : ""}`}
                  onClick={() => editarCampo("dificultad_estimada", () => setDificultad(nivel))}
                >
                  <img src={icono} alt="" className="pixel-dificultad-icono" />
                </button>
              ))}
            </div>
            {nivelActual && (
              <span className={`pixel-dificultad-hint nivel-${dificultad}`}>
                {nivelActual.etiqueta}
              </span>
            )}
          </div>
          {errorCampo("dificultad_estimada")}
        </fieldset>

        <fieldset className="pixel-field pixel-tarea-grupo-campos" {...atributosCampo("tiempo_estimado")}>
          <legend className="pixel-field-label">
            <img src={iconoReloj} alt="" className="pixel-field-icono" />
            Tiempo estimado
          </span>
          <div className="pixel-tiempo">
            <label className="pixel-tiempo-campo">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={3}
                className={`${cls(tiempoInvalido)} pixel-tiempo-input`}
                aria-label="Horas"
                placeholder="0"
                aria-invalid={tiempoInvalido}
                value={horasEst}
                disabled={idTareaCreada !== null}
                onChange={(e) => setHorasEst(limpiarNumero(e.target.value, 3))}
              />
              <span>h</span>
            </label>
            <label className="pixel-tiempo-campo">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={2}
                className={`${cls(tiempoInvalido)} pixel-tiempo-input`}
                aria-label="Minutos"
                placeholder="0"
                aria-invalid={tiempoInvalido}
                value={minEst}
                disabled={idTareaCreada !== null}
                onChange={(e) =>
                  setMinEst(limpiarNumero(e.target.value, 2, 59))
                }
              />
              <span>min</span>
            </label>
          </div>
          {errorCampo("tiempo_estimado")}
        </fieldset>
      </div>

      {esGrupal && tareaAEditar && (
        <div className="pixel-field">
          <label className="pixel-field-label" htmlFor={idCampo("max_archivos")}>Máximo de archivos</label>
          <input
            {...atributosCampo("max_archivos")}
            type="number"
            min="1"
            max={MAX_ARCHIVOS_SISTEMA}
            className={cls(maxArchivosInvalido)}
            aria-invalid={maxArchivosInvalido}
            value={maxArchivos}
            disabled={camposBloqueados}
            onChange={(e) => editarCampo("max_archivos", () => setMaxArchivos(e.target.value))}
          />
          {errorCampo("max_archivos")}
        </div>
      )}

      <div className="pixel-field pixel-field-grow">
        <label className="pixel-field-label" htmlFor={idCampo("descripcion")}>Descripción</label>
        {marcaIA("descripcion")}
        <textarea
          {...atributosCampo("descripcion")}
          className="pixel-input pixel-textarea"
          placeholder="Detalla los objetivos y restricciones..."
          value={descripcion}
          required
          disabled={camposBloqueados}
          onChange={(e) => editarCampo("descripcion", () => setDescripcion(e.target.value))}
        />
        {errorCampo("descripcion")}
      </div>

      {esGrupal && !tareaAEditar && (
        <AsignarIntegrantes
          integrantes={integrantes}
          seleccionados={asignados}
          onChange={(ids) => editarCampo("ids_usuarios", () => setAsignados(ids))}
          error={errores.ids_usuarios}
          usuarioActualId={usuarioActualId}
        />
      )}

      {!esGrupal && !tareaAEditar && (
        <SelectorArchivosPendientes
          archivos={archivosAdjuntosPendientes}
          adjuntosHabilitados={adjuntosHabilitados()}
          archivoAnalisisIA={archivoPdfAnalizable ? archivoIA : null}
          analisisDisponible={archivoPdfAnalizable && idTareaCreada === null}
          analizando={analizando}
          avisoIA={avisoIA}
          errorIA={errorIA}
          disabled={enviando}
          disabledIA={idTareaCreada !== null}
          onAgregar={agregarArchivosPendientes}
          onQuitar={quitarArchivoPendiente}
          onSeleccionarArchivo={(archivo) => {
            const yaAdjuntado = archivo
              ? archivosAdjuntosPendientes.find(
                  (actual) => claveArchivo(actual) === claveArchivo(archivo),
                )
              : null;
            setArchivoIA(yaAdjuntado ?? archivo);
            setAvisoIA(null);
            setErrorIA(null);
          }}
          onAnalizar={() => void manejarAutocompletadoIA()}
        />
      )}

      {!esGrupal && tareaAEditar && (
        <SeccionAdjuntosTarea
          key={tareaAEditar.id_tarea}
          idTarea={tareaAEditar.id_tarea}
          modo="edicion"
        />
      )}

      {!esGrupal && progresoAdjuntos && (
        <p className="pixel-form-progreso" role="status">
          {progresoAdjuntos}
        </p>
      )}
      {!esGrupal && errorSubidaAdjuntos && (
        <p className="pixel-error" role="alert">
          {errorSubidaAdjuntos}
        </p>
      )}
      {!esGrupal && idTareaCreada !== null && (
        <p className="pixel-form-tarea-guardada" role="status">
          {errorSubidaAdjuntos
            ? "La tarea está guardada, pero el PDF/archivo todavía no se subió. Reintenta antes de cerrar."
            : adjuntosGuardados
              ? "La tarea y sus archivos quedaron guardados."
              : "La tarea ya está guardada."}
        </p>
      )}

      {!embebidoEnModal && (
        <div className="pixel-panel-footer">
          {esGrupal && (
            <p className="tareas-grupo-nota">
              La prioridad se calcula automáticamente.
            </p>
          )}
          <button
            type="submit"
            className="pixel-btn-crear-tarea"
            disabled={enviando}
          >
            {enviando
              ? idTareaCreada !== null
                ? "Subiendo adjuntos…"
                : "Guardando…"
              : tareaAEditar
                ? "Guardar →"
                : idTareaCreada !== null
                  ? archivosAdjuntosPendientes.length > 0
                    ? "Reintentar adjuntos →"
                    : "Finalizar →"
                  : esGrupal
                    ? "Crear tarea →"
                    : "Crear →"}
          </button>
        </div>
      )}
    </form>
  );
}

export default FormularioNuevaTarea;
