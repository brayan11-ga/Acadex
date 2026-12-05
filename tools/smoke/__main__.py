"""Cross-platform CLI for deployment acceptance."""
import argparse
import json
import os
import re
import subprocess
import sys
from dataclasses import asdict
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from tools.smoke.checks import production
from tools.smoke.local import Local, PERSISTENCE
from tools.smoke.report import Checks, Failed, Skipped, evidence, require

ROOT = Path(__file__).resolve().parents[2]


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True, timeout=10).strip()


def docker(args, env, *, capture=False, timeout=120, input_text=None):
    try:
        result = subprocess.run(["docker", *args], cwd=ROOT, env=env, text=True, encoding="utf-8",
                                errors="replace", capture_output=capture, timeout=timeout,
                                input=input_text, check=False)
    except subprocess.TimeoutExpired:
        raise Failed("Docker agotó el tiempo asignado.") from None
    require(result.returncode == 0, f"Docker devolvió código {result.returncode}.")
    return result.stdout if capture else ""


def local_environment(project):
    env = {key: value for key, value in os.environ.items()
           if not key.startswith(("COMPOSE_", "ACADEX_TEST_", "ACADEX_SMOKE_"))
           and key not in ("DOCKER_HOST", "DOCKER_TLS_VERIFY", "DOCKER_CERT_PATH")}
    env["ACADEX_TEST_COMPOSE_PROJECT"] = project
    env["COMPOSE_DISABLE_ENV_FILE"] = "1"
    context = docker(["context", "show"], env, capture=True, timeout=10).strip()
    endpoint = docker(["context", "inspect", context, "--format", "{{.Endpoints.docker.Host}}"],
                      env, capture=True, timeout=10).strip()
    require(endpoint.startswith(("npipe:////./pipe/", "unix://")), "La suite exige un motor Docker local.")
    env["DOCKER_CONTEXT"] = context
    return env


def local(timeout):
    checks = Checks()
    env = None
    project = "acadex-test-" + uuid4().hex[:12]
    command = ["compose", "-f", "tools/compose/docker-compose.test.yml", "-f", "tools/compose/docker-compose.smoke.yml", "-p", project]
    configured = started = restarted = False
    snapshot = None

    def config():
        nonlocal env, configured
        env = local_environment(project)
        effective = json.loads(docker(command + ["config", "--format", "json"], env, capture=True))
        require(effective["networks"]["test-only"]["internal"], "La red de pruebas permite salida.")
        for name in ("db", "migrate", "smoke-api", "smoke-frontend"):
            service = effective["services"][name]
            require(not service.get("ports") and set(service["networks"]) == {"test-only"},
                    f"El servicio {name} no está aislado.")
        mount = effective["services"]["db"]["tmpfs"]
        require("/var/lib/postgresql/data" in mount, "PostgreSQL no usa almacenamiento descartable.")
        configured = True
        return f"{project}: red interna, base tmpfs y cero puertos publicados"

    def start():
        nonlocal started
        if not configured:
            raise Skipped("El aislamiento no se verificó.")
        docker(command + ["up", "--build", "-d", "--wait", "--wait-timeout", "240",
                          "smoke-api", "smoke-frontend"], env, timeout=720)
        started = True
        return "Migraciones completadas y frontend y API saludables"

    def execute(phase, state):
        return json.loads(docker(command + [
            "exec", "-T", "-w", "/suite", "smoke-api", "python", "-B", "-m", "tools.smoke",
            "_probe", phase, str(timeout),
        ], env, capture=True, timeout=max(90, round(40 * timeout)),
            input_text=json.dumps(state) if state is not None else ""))

    def initial():
        nonlocal snapshot
        if not started:
            raise Skipped("El laboratorio no arrancó.")
        initial_run = execute("initial", None)
        checks.extend(initial_run["results"])
        snapshot = initial_run["snapshot"]
        return "Probes HTTP ejecutados dentro de la red del laboratorio"

    def restart():
        nonlocal restarted
        if snapshot is None:
            raise Skipped("La primera fase no produjo una instantánea sintética.")
        docker(command + ["restart", "--timeout", "10", "smoke-api"], env, timeout=60)
        docker(command + ["up", "-d", "--wait", "--wait-timeout", "120", "smoke-api"], env, timeout=150)
        restarted = True
        return "API reiniciada y disponible sin reiniciar PostgreSQL"

    def persistence():
        response = execute("persisted", snapshot)
        checks.extend(response["results"])
        return "Comprobación desde sesiones nuevas"

    def cleanup():
        if not configured:
            raise Skipped("No se inició un proyecto de pruebas.")
        docker(command + ["down", "--volumes", "--remove-orphans", "--rmi", "local", "--timeout", "5"], env, timeout=90)
        return "Proyecto descartable, volúmenes e imágenes del proyecto retirados"

    try:
        checks.check("LAB-ISOLATION", "Docker local, red interna y PostgreSQL descartable", config)
        checks.check("LAB-START", "Arranque y migraciones del laboratorio", start)
        checks.check("LAB-PROBES", "HTTP real al frontend y backend", initial)
        checks.check("LAB-RESTART", "Reiniciar solo la API para validar persistencia", restart)
        if restarted:
            checks.check("LAB-PERSISTENCE", "Ejecutar las comprobaciones después del reinicio", persistence)
        else:
            for identifier, expected in PERSISTENCE:
                checks.skip(identifier, expected, "La API no quedó disponible tras el reinicio.")
    finally:
        checks.check("LAB-CLEANUP", "Eliminar contenedores, red y volúmenes del proyecto", cleanup)
    return checks


def container_probe():
    parser = argparse.ArgumentParser()
    parser.add_argument("phase", choices=("initial", "persisted"))
    parser.add_argument("timeout", type=float)
    options = parser.parse_args(sys.argv[2:])
    workspace = Local(options.timeout)
    snapshot = workspace.initial() if options.phase == "initial" else None
    if options.phase == "persisted":
        workspace.persisted(json.load(sys.stdin))
    print(json.dumps({"snapshot": snapshot, "results": [asdict(item) for item in workspace.checks.results]},
                     ensure_ascii=True))
    return 0


def main():
    if sys.argv[1:2] == ["_probe"]:
        return container_probe()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("environment", choices=("local", "production"))
    parser.add_argument("--timeout", type=float, default=8, help="Segundos por solicitud HTTP")
    parser.add_argument("--output", type=Path, help="Directorio de evidencia")
    parser.add_argument("--target-commit", help="SHA externo verificado por el operador para producción")
    args = parser.parse_args()
    if not 1 <= args.timeout <= 30:
        parser.error("--timeout debe estar entre 1 y 30.")
    if args.target_commit and (args.environment != "production"
                               or not re.fullmatch(r"[a-fA-F0-9]{40}", args.target_commit)):
        parser.error("--target-commit solo aplica a producción y requiere 40 hexadecimales.")

    now = datetime.now(timezone.utc)
    directory = args.output or ROOT / "tools" / "smoke" / "results" / f"{args.environment}-{now:%Y%m%dT%H%M%S%fZ}"
    commit = git("rev-parse", "HEAD")
    dirty = bool(git("--no-optional-locks", "status", "--porcelain"))
    if args.environment == "local":
        checks = local(args.timeout)
        target = commit
        provenance = "fuente del worktree usada para las imágenes Docker"
    else:
        checks = production(args.timeout, os.getenv("ACADEX_SMOKE_BEARER_TOKEN"))
        target = args.target_commit
        provenance = "declarado por el operador" if target else "sin versión verificable por los endpoints comprobados"
    result = evidence(directory, {
        "started_at": now.isoformat(), "environment": args.environment, "suite_commit": commit,
        "target_commit": target, "provenance": provenance, "dirty": dirty,
    }, checks.results)
    print(f'Evidencia: {directory.resolve()} | aceptación {"completa" if result == 0 else "incompleta"}')
    return result


if __name__ == "__main__":
    raise SystemExit(main())
