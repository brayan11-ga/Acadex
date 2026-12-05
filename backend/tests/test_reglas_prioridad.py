from datetime import UTC, datetime, timedelta

import pytest

from app.core.fechas_tarea import con_zona_entrega
from app.services.dificultad_service import calcular_dificultad_real
from app.services.prioridad_service import calcular_prioridad


AHORA = datetime(2026, 12, 5, 9)


@pytest.mark.parametrize(("estimada", "segundos", "esperada"), [
    (3, None, 3), (3, 0, 3), (3, 4440, 2), (3, 4500, 2), (3, 4501, 3),
    (3, 7500, 3), (3, 7501, 4), (3, 12000, 4), (3, 12001, 5),
    (1, 4440, 1), (4, 12001, 5), (5, 7501, 5),
])
def test_dificultad_real_en_los_limites(estimada, segundos, esperada):
    assert calcular_dificultad_real(estimada, 100, segundos) == esperada


@pytest.mark.parametrize(("segundos", "esperada"), [
    (-1, None), (0, None), (1, 5), (18 * 3600, 5),
    (86400, 5), (86401, 4), (259200, 4), (259201, 3),
    (604800, 3), (604801, 2), (1209600, 2), (1209601, 1),
])
def test_prioridad_base_en_los_limites_sin_historial(segundos, esperada):
    entrega = con_zona_entrega(AHORA + timedelta(seconds=segundos)).astimezone(UTC)
    assert calcular_prioridad(entrega, [], ahora=AHORA) == esperada


def muestra(segundos, dificultad):
    return {
        "tiempo_estimado": 60,
        "tiempo_real": segundos,
        "dificultad_estimada": 3,
        "dificultad_real": dificultad,
    }


@pytest.mark.parametrize(("segundos", "dificultad", "cantidad", "esperada"), [
    (4320, 4, 2, 4),     # Dos tareas no ajustan la prioridad.
    (4320, 3, 3, 5),     # El 120 % es inclusivo.
    (4319, 3, 3, 4),     # Por debajo del 120 %, con dificultad neutra.
    (3600, 4, 3, 5),     # Un punto de dificultad es inclusivo.
    (3600, 3.99, 3, 4),  # Un promedio menor que un punto es neutro.
    (3300, 2, 3, 3),     # Ambos promedios son menores que la estimación.
    (4320, 2, 3, 4),     # Las señales opuestas se cancelan en ambos sentidos.
    (3300, 4, 3, 4),
    (3300, 3, 3, 4),     # Una señal a la baja y otra neutra.
    (3600, 2, 3, 4),
    (4320, None, 3, 5),  # La dificultad ausente es neutra.
    (3300, None, 3, 4),
])
def test_ajuste_por_historial(segundos, dificultad, cantidad, esperada):
    historial = [muestra(segundos, dificultad)] * cantidad
    assert calcular_prioridad(AHORA + timedelta(days=2), historial, ahora=AHORA) == esperada


@pytest.mark.parametrize(("dias", "segundos", "dificultad", "esperada"), [
    (1, 4600, 4, 5),
    (15, 3300, 2, 1),
    (0, 4600, 4, None),
])
def test_ajuste_acotado_y_sin_prioridad_al_vencer(dias, segundos, dificultad, esperada):
    historial = [muestra(segundos, dificultad)] * 3
    assert calcular_prioridad(AHORA + timedelta(days=dias), historial, ahora=AHORA) == esperada
