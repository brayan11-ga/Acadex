"""CLI for a disposable performance experiment on the local Docker engine."""
import argparse
import json
import os
import subprocess
import threading
from datetime import datetime, timezone
from pathlib import Path
from time import time
from uuid import uuid4

from metrics import write_csv
from profiles import PROFILES, plan
from report import summarize

ROOT = Path(__file__).resolve().parents[2]
RESULTS = ROOT / "tools" / "performance" / "results"
CONFIG = {
    "max_users": (1000, 1, 2000), "normal_users": (25, 1, 2000),
    "stage_seconds": (45, 5, 3600), "spawn_rate": (25, 1, 2000),
    "spike_rate": (1000, 1, 2000), "recovery_seconds": (90, 5, 3600),
    "soak_seconds": (1800, 5, 86400), "window_seconds": (10, 3, 60),
    "bad_windows": (3, 2, 10), "min_samples": (20, 3, 10000),
    "sample_seconds": (5, 2, 60),
}


def arguments():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("profiles", nargs="+", choices=(*PROFILES, "all"))
    for name, (default, _, _) in CONFIG.items():
        parser.add_argument("--" + name.replace("_", "-"), type=int, default=default)
    options = parser.parse_args()
    for name, (_, minimum, maximum) in CONFIG.items():
        value = getattr(options, name)
        if not minimum <= value <= maximum:
            parser.error(f"{name} debe estar entre {minimum} y {maximum}.")
    options.profiles = PROFILES if "all" in options.profiles else list(dict.fromkeys(options.profiles))
    if any(p in options.profiles for p in ("spike", "recovery")) and options.normal_users >= options.max_users:
        parser.error("Spike y recovery requieren --normal-users menor que --max-users.")
    if "recovery" in options.profiles and options.recovery_seconds <= 2 * options.window_seconds:
        parser.error("Reserva más de dos ventanas completas para observar la recuperación.")
    return options


def execute(args, env, *, capture=False, timeout=None, check=True):
    return subprocess.run(args, cwd=ROOT, env=env, text=True, encoding="utf-8", errors="replace",
                          capture_output=capture, timeout=timeout, check=check)


def docker_environment():
    env = {key: value for key, value in os.environ.items()
           if not key.startswith(("COMPOSE_", "PERF_")) and key not in ("DOCKER_HOST", "DOCKER_TLS_VERIFY")}
    context = execute(["docker", "context", "show"], env, capture=True).stdout.strip()
    endpoint = execute(["docker", "context", "inspect", context, "--format", "{{.Endpoints.docker.Host}}"],
                       env, capture=True).stdout.strip()
    if not endpoint.startswith(("npipe://", "unix://")):
        raise SystemExit("La suite necesita un motor Docker local (socket Unix o named pipe).")
    env["DOCKER_CONTEXT"] = context
    return env


def service_ids(compose, env):
    return {
        name: execute(compose + ["ps", "-q", name], env, capture=True).stdout.strip()
        for name in ("api", "db")
    }


def observe(compose, env, ids, runner_name, stop, rows, interval):
    query = ("SELECT count(*) FILTER (WHERE backend_type = 'client backend' AND pid <> pg_backend_pid()), "
             "current_setting('max_connections') FROM pg_stat_activity")
    while not stop.is_set():
        row = {"timestamp": time(), "api_cpu_pct": None, "api_ram": None,
               "db_cpu_pct": None, "db_ram": None, "locust_cpu_pct": None, "locust_ram": None,
               "pg_connections": None, "pg_max_connections": None}
        try:
            exists = execute(["docker", "inspect", "--format", "{{.State.Running}}", runner_name],
                             env, capture=True, timeout=5, check=False)
            names = {**ids, **({"locust": runner_name} if exists.stdout.strip() == "true" else {})}
            result = execute(["docker", "stats", "--no-stream", "--format", "{{json .}}", *names.values()],
                             env, capture=True, timeout=8, check=False)
            for line in result.stdout.splitlines():
                stats = json.loads(line)
                for name, identifier in names.items():
                    if stats["Name"] == identifier or identifier.startswith(stats["ID"]):
                        row[name + "_cpu_pct"] = float(stats["CPUPerc"].rstrip("%"))
                        row[name + "_ram"] = stats["MemUsage"]
            result = execute(compose + ["exec", "-T", "db", "psql", "-U", "acadex_perf", "-d",
                                        "acadex_test", "-Atc", query], env,
                             capture=True, timeout=5, check=False)
            if result.returncode == 0:
                row["pg_connections"], row["pg_max_connections"] = map(int, result.stdout.strip().split("|"))
        except (ValueError, KeyError, subprocess.TimeoutExpired):
            pass
        rows.append(row)
        stop.wait(interval)


def experiment(options, env, commit, dirty, docker_info, series, *, build):
    run_id = uuid4().hex[:10]
    project = "acadex-test-" + run_id
    directory = series / options.profile
    directory.mkdir(parents=True)
    stages = plan(options)
    env = {**env, "PERF_IMAGE_TAG": commit[:12], "PERF_FIXTURE_USERS": str(options.max_users),
           "PERF_RESULTS_DIR": str(directory)}
    compose = ["docker", "compose", "--project-name", project, "-f", str(ROOT / "tools" / "compose" / "docker-compose.performance.yml")]
    configuration = {
        "commit": commit, "dirty": dirty, "docker": docker_info,
        "profile": options.profile, "options": {name: getattr(options, name) for name in CONFIG},
        "stages": [vars(stage) for stage in stages],
        "limits": {"api_cpus": 0.85, "db_cpus": 0.55, "locust_cpus": 0.5,
                   "api_memory_mib": 512, "db_memory_mib": 512, "locust_memory_mib": 384},
    }
    (directory / "config.json").write_text(json.dumps(configuration, indent=2), encoding="utf-8")
    print(f"{options.profile}: {directory}", flush=True)
    rows = []
    observer = None
    stop = threading.Event()
    try:
        execute(compose + ["config", "--quiet"], env)
        if build:
            execute(compose + ["build", "api", "locust"], env)
        references = [f"acadex-perf-{service}:{commit[:12]}" for service in ("api", "locust")]
        references.append("postgres:17.11")
        try:
            execute(compose + ["up", "-d", "--wait", "--wait-timeout", "120", "api"], env)
        except subprocess.CalledProcessError:
            logs = execute(compose + ["logs", "--no-color", "--tail", "60", "db", "seed", "api"],
                           env, capture=True, timeout=15, check=False)
            path = directory / "arranque.log"
            path.write_text(logs.stdout, encoding="utf-8")
            raise RuntimeError(f"No arrancó el laboratorio. Consulta {path}") from None
        configuration["images"] = dict(zip(references, execute(
            ["docker", "image", "inspect", "--format", "{{.Id}}", *references], env, capture=True
        ).stdout.splitlines(), strict=True))
        (directory / "config.json").write_text(json.dumps(configuration, indent=2), encoding="utf-8")
        ids = service_ids(compose, env)
        runner_name = project + "-generator"
        observer = threading.Thread(target=observe, daemon=True,
                                    args=(compose, env, ids, runner_name, stop, rows, options.sample_seconds))
        observer.start()
        flags = []
        for key, value in (("profile", options.profile), *configuration["options"].items()):
            if key != "sample_seconds":
                flags.extend(("--perf-" + key.replace("_", "-"), str(value)))
        command = compose + ["run", "--rm", "-T", "--no-deps", "--name", runner_name, "locust",
                             "--csv", "/results/locust", "--csv-full-history",
                             "--html", "/results/informe-locust.html", "--stop-timeout", "5", *flags]
        budget = sum(stage.seconds + stage.users / stage.spawn + 20 for stage in stages) + 60
        with (directory / "locust.log").open("w", encoding="utf-8") as log:
            subprocess.run(command, cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT,
                           timeout=budget, check=True)
        if not (directory / "locust-run.json").exists():
            raise RuntimeError(f"Locust no produjo resultados. Consulta {directory / 'locust.log'}")
    finally:
        stop.set()
        if observer is not None:
            observer.join(25)
        write_csv(directory / "resources.csv", rows)
        execute(compose + ["down", "--volumes", "--remove-orphans", "--timeout", "5"],
                env, timeout=40, check=False)
    summarize(directory)


def main():
    options = arguments()
    env = docker_environment()
    commit = execute(["git", "rev-parse", "HEAD"], env, capture=True).stdout.strip()
    dirty = bool(execute(["git", "--no-optional-locks", "status", "--porcelain"],
                         env, capture=True).stdout.strip())
    docker_info = json.loads(execute(["docker", "info", "--format",
                                      '{"version":{{json .ServerVersion}},"cpus":{{.NCPU}},"ram_bytes":{{.MemTotal}}}'],
                                     env, capture=True).stdout)
    suffix = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    directory = RESULTS / f"{suffix}-{uuid4().hex[:6]}"
    for index, profile in enumerate(options.profiles):
        options.profile = profile
        experiment(options, env, commit, dirty, docker_info, directory, build=index == 0)

    entries = ["# Resultados de rendimiento", "", f"Commit base: `{commit}`.", "",
               *[f"- [{profile}]({profile}/resumen.md)" for profile in options.profiles], ""]
    (directory / "README.md").write_text("\n".join(entries), encoding="utf-8")
    print(f"Informes: {directory / 'README.md'}", flush=True)


if __name__ == "__main__":
    main()
