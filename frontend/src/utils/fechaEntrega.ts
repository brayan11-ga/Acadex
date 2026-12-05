const OFFSET_COLOMBIA = "-05:00";
const DESFASE_COLOMBIA_MS = 5 * 60 * 60 * 1000;

export const ZONA_ENTREGA = "America/Bogota";

export function fechaEntregaParaApi(fechaLocal: string): string {
  return `${fechaLocal}${OFFSET_COLOMBIA}`;
}

export function instanteEntrega(fecha: string): number {
  const tieneZona = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(fecha);
  return Date.parse(tieneZona ? fecha : fechaEntregaParaApi(fecha));
}

export function fechaEntregaParaCampo(fecha: string): string {
  const instante = instanteEntrega(fecha);
  if (!Number.isFinite(instante)) return "";
  return new Date(instante - DESFASE_COLOMBIA_MS).toISOString().slice(0, 16);
}

export function diaEntrega(fecha: string): string {
  return fechaEntregaParaCampo(fecha).slice(0, 10);
}

const formatoEntrega = new Intl.DateTimeFormat("es-CO", {
  timeZone: ZONA_ENTREGA,
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatearEntrega(fecha: string): string {
  const instante = instanteEntrega(fecha);
  return Number.isFinite(instante) ? formatoEntrega.format(instante) : "Sin fecha";
}
