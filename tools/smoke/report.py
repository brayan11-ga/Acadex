"""Small acceptance report that never stores HTTP payloads."""
import json
import socket
from dataclasses import asdict, dataclass
from http.client import HTTPException
from time import perf_counter


class Failed(Exception):
    pass


class Skipped(Exception):
    pass


def require(condition, observation):
    if not condition:
        raise Failed(observation)


@dataclass
class Result:
    id: str
    critical: bool
    expected: str
    observed: str
    duration_ms: int
    status: str


class Checks:
    def __init__(self):
        self.results = []

    def check(self, identifier, expected, operation, *, critical=True):
        started = perf_counter()
        try:
            observed, status = operation(), "PASS"
        except Skipped as exc:
            observed, status = str(exc), "SKIP"
        except Failed as exc:
            observed, status = str(exc), "FAIL"
        except socket.gaierror:
            observed, status = "Error de resolución DNS", "FAIL"
        except TimeoutError:
            observed, status = "Tiempo de espera agotado", "FAIL"
        except (OSError, HTTPException) as exc:
            observed, status = f"Error de conexión o protocolo ({type(exc).__name__})", "FAIL"
        except (TypeError, KeyError, ValueError, IndexError, AttributeError):
            observed, status = "Respuesta con formato inesperado", "FAIL"
        self.results.append(Result(identifier, critical, expected, observed,
                                   round((perf_counter() - started) * 1000), status))

    def skip(self, identifier, expected, reason, *, critical=True):
        self.results.append(Result(identifier, critical, expected, reason, 0, "SKIP"))

    def extend(self, records):
        self.results.extend(Result(**record) for record in records)


def accepted(results):
    required = [result for result in results if result.critical]
    return bool(required) and all(result.status == "PASS" for result in required)


def evidence(directory, metadata, results):
    verdict = accepted(results)
    directory.mkdir(parents=True, exist_ok=True)
    counts = {status: sum(r.status == status for r in results) for status in ("PASS", "FAIL", "SKIP")}
    payload = {**metadata, "accepted": verdict, "totals": counts,
               "results": [asdict(result) for result in results]}
    (directory / "reporte.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
                                           encoding="utf-8")
    lines = [
        "# Smoke Testing de Acadex", "",
        f'- Fecha UTC: {metadata["started_at"]}.',
        f'- Entorno: {metadata["environment"]}.',
        f'- Commit de la suite: `{metadata["suite_commit"]}`.',
        f'- Commit evaluado: {metadata["target_commit"] or "sin evidencia del despliegue"}.',
        f'- Origen del commit evaluado: {metadata["provenance"]}.',
        f'- Árbol de trabajo con cambios durante la ejecución: {"sí" if metadata["dirty"] else "no"}.',
        f'- Aceptación automatizada: {"completa" if verdict else "incompleta"}.',
        f'- PASS: {counts["PASS"]} · FAIL: {counts["FAIL"]} · SKIP: {counts["SKIP"]}.', "",
        "| ID | Crítica | Esperado | Obtenido | ms | Estado |",
        "| --- | --- | --- | --- | ---: | --- |",
    ]
    for result in results:
        values = [result.id, "sí" if result.critical else "no", result.expected, result.observed,
                  str(result.duration_ms), result.status]
        lines.append("| " + " | ".join(value.replace("|", "\\|") for value in values) + " |")
    lines += ["", "La aceptación requiere PASS en todas las pruebas críticas. "
              "La inspección visual del navegador se documenta aparte.", ""]
    (directory / "resumen.md").write_text("\n".join(lines), encoding="utf-8")
    return 0 if verdict else 1
