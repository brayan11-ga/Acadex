"""Contrato de entrega de Acadex.

La columna legada guarda hora civil de Colombia (UTC-05:00), sin offset.
La API acepta horas con offset y conserva la interpretación de clientes legados.
"""
from datetime import datetime, timedelta, timezone

ZONA_ENTREGA = timezone(timedelta(hours=-5))


def con_zona_entrega(fecha: datetime) -> datetime:
    if fecha.utcoffset() is None:
        return fecha.replace(tzinfo=ZONA_ENTREGA)
    return fecha.astimezone(ZONA_ENTREGA)


def fecha_entrega_local(fecha: datetime) -> datetime:
    return con_zona_entrega(fecha).replace(tzinfo=None)


def ahora_entrega() -> datetime:
    return datetime.now(ZONA_ENTREGA).replace(tzinfo=None)
