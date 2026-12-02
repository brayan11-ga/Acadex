"""Run only inside the dedicated Acadex Compose project."""
import json
import os
from collections import deque
from datetime import datetime, timedelta, timezone
from pathlib import Path
from time import time
from types import SimpleNamespace

import requests
from locust import HttpUser, LoadTestShape, between, events, task
from locust.exception import StopUser
from locust.runners import LocalRunner

from metrics import Observations, Results
from profiles import LAB_MARKER, LAB_ORIGIN, PROFILES, plan

PASSWORD = "AcadexPerformanceSample2026!"
API = "/api/v1"
OUTPUT = Path("/results")


@events.init_command_line_parser.add_listener
def arguments(parser):
    parser.add_argument("--perf-profile", choices=PROFILES, required=True)
    for name, default in (
        ("max-users", 1000), ("normal-users", 25), ("stage-seconds", 45),
        ("spawn-rate", 25), ("spike-rate", 1000), ("recovery-seconds", 90),
        ("soak-seconds", 1800), ("window-seconds", 10), ("bad-windows", 3),
        ("min-samples", 20),
    ):
        parser.add_argument(f"--perf-{name}", type=int, default=default)


class Run:
    def __init__(self, options, manifest):
        self.options = options
        self.plan = plan(options)
        self.accounts = deque(manifest)
        self.results = Results(OUTPUT)
        self.index = -1
        self.phase = None
        self.window = Observations()
        self.next_window = 0
        self.bad_windows = self.down_windows = self.good_windows = 0
        self.peak_breach = False
        self.recovery_seconds = None
        self.recovery_guard = None
        self.reason = "interrumpido"
        self.last_login = float("-inf")
        self.cpu_warning = False
        self.probe = requests.Session()
        self.probe.trust_env = False

    def ready(self):
        try:
            with self.probe.get(LAB_ORIGIN + "/health/ready", timeout=(1, 2), allow_redirects=False) as response:
                return response.status_code == 200 and response.json().get("status") == "ok"
        except (requests.RequestException, ValueError, AttributeError):
            return False

    @property
    def stage(self):
        return self.plan[self.index]

    def begin(self, phase, now):
        self.finish(now)
        self.phase = {"stage": self.stage.name, "phase": phase, "target_users": self.stage.users,
                      "started": now, "ended": now, "completed": False}
        self.results.phases.append(self.phase)
        self.window = Observations()
        self.next_window = now + self.options.window_seconds

    def finish(self, now, completed=False):
        if self.phase is not None:
            self.phase.update(ended=now, completed=completed)
            self.phase = None

    def advance(self, now, users, *, recovering=False):
        next_index = len(self.plan) - 1 if recovering else self.index + 1
        if next_index == len(self.plan):
            if self.reason == "interrumpido":
                self.reason = "completado"
            return None
        self.index = next_index
        self.baseline_users = users
        self.bad_windows = self.down_windows = self.good_windows = 0
        self.begin("rampa", now)
        self.stage_started = now
        return self.stage.users, self.stage.spawn

    def guard(self, now):
        if now < self.next_window:
            return None
        healthy = self.ready()
        minimum = max(3, self.options.min_samples // 2)
        self.down_windows = 0 if healthy else self.down_windows + 1
        self.bad_windows = self.bad_windows + 1 if self.window.saturated(minimum) else 0
        meets_goals = self.window.meets_goals(minimum) and healthy
        if self.stage.name == "pico" and (not healthy or (
                self.window.requests >= minimum and not meets_goals)):
            self.peak_breach = True
        if self.stage.name == "recuperacion" and self.phase["phase"] == "estable":
            self.good_windows = self.good_windows + 1 if meets_goals else 0
            if self.peak_breach and self.good_windows >= 2 and self.recovery_seconds is None:
                self.recovery_seconds = round(now - self.stage_started, 2)
        self.window = Observations()
        self.next_window = now + self.options.window_seconds
        if self.down_windows >= self.options.bad_windows:
            return "readiness-indisponible"
        if self.bad_windows >= self.options.bad_windows:
            return "saturacion-sostenida"
        return None

    def tick(self, now, users):
        if self.index == -1:
            return self.advance(now, users)
        self.results.timeline.append({"timestamp": now, "stage": self.stage.name,
                                      "phase": self.phase["phase"], "users": users,
                                      "target_users": self.stage.users})
        triggered = self.guard(now)
        if triggered:
            if self.stage.name == "pico":
                self.peak_breach = True
                self.recovery_guard = triggered
                return self.advance(now, users, recovering=True)
            self.reason = triggered
            return None

        if self.phase["phase"] == "rampa":
            if users == self.stage.users:
                self.finish(now, completed=True)
                self.begin("estable", now)
            elif now - self.stage_started > abs(self.stage.users - self.baseline_users) / self.stage.spawn + 15:
                self.reason = "objetivo-no-alcanzado"
                return None
        elif now - self.phase["started"] >= self.stage.seconds:
            stats = self.results.total(self.stage.name, "estable")
            misses = stats.requests >= self.options.min_samples and not stats.meets_goals(self.options.min_samples)
            if self.stage.name == "pico" and misses:
                self.peak_breach = True
            self.finish(now, completed=True)
            if self.options.profile == "breakpoint" and misses:
                self.reason = "objetivos-incumplidos"
                return None
            return self.advance(now, users)
        return self.stage.users, self.stage.spawn


class AcadexShape(LoadTestShape):
    def tick(self):
        return self.runner.environment.perf.tick(time(), self.get_current_user_count())


class AcadexUser(HttpUser):
    host = LAB_ORIGIN
    wait_time = between(0.8, 2.2)

    def on_start(self):
        self.account = None
        self.run_state = self.environment.perf
        if not self.run_state.accounts:
            raise StopUser()
        self.account = self.run_state.accounts.popleft()
        self.client.trust_env = False
        self.client.headers["Authorization"] = "Bearer " + self.account["token"]
        self.tasks_seen = deque(self.account["tasks"], maxlen=100)
        self.login()

    def on_stop(self):
        if self.account is not None:
            self.run_state.accounts.append(self.account)

    def call(self, method, endpoint, *, name=None, payload=None, required=None, auth=True):
        phase = self.run_state.phase
        context = {"stage": phase["stage"], "phase": phase["phase"], "run": self.run_state} if phase else {}
        with self.client.request(method, API + endpoint, name=API + (name or endpoint),
                                 json=payload, headers=None if auth else {"Authorization": None},
                                 timeout=(2, 8), allow_redirects=False, context=context,
                                 catch_response=True) as response:
            if not response.status_code:
                return None
            if not 200 <= response.status_code < 300:
                response.failure(f"HTTP {response.status_code}")
                return None
            if required is not None:
                try:
                    value = response.json()[required]
                    if not value:
                        raise ValueError
                    return value
                except (ValueError, KeyError, TypeError):
                    response.failure("Respuesta incompleta")
        return None

    @task(2)
    def login(self):
        now = time()
        if now - self.run_state.last_login < 1:
            return
        self.run_state.last_login = now
        token = self.call("POST", "/usuarios/login", auth=False, required="access_token",
                          payload={"correo_electronico": self.account["email"], "contrasena": PASSWORD})
        if token:
            self.client.headers["Authorization"] = "Bearer " + token

    @task(37)
    def list_tasks(self):
        self.call("GET", "/tareas/")

    @task(15)
    def task_detail(self):
        self.call("GET", f"/tareas/{self.tasks_seen[-1]}", name="/tareas/:id")

    @task(15)
    def groups(self):
        self.call("GET", "/grupos/mis-grupos")

    @task(10)
    def group_tasks(self):
        self.call("GET", f"/tareas/grupos/{self.account['group']}", name="/tareas/grupos/:id")

    @task(10)
    def create_task(self):
        due = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(days=15)
        result = self.call("POST", "/tareas/", required="id_tarea", payload={
            "nombre": "Actividad de ensayo", "descripcion": "Dato sintético",
            "fecha_entrega": due.isoformat(), "dificultad_estimada": 2,
            "tiempo_estimado": 30, "id_categoria": self.account["category"],
        })
        if result:
            self.tasks_seen.append(result)

    @task(8)
    def edit_task(self):
        self.call("PUT", f"/tareas/{self.tasks_seen[-1]}", name="/tareas/:id",
                  payload={"descripcion": "Actualización de ensayo"})

    @task(3)
    def profile(self):
        self.call("GET", "/usuarios/me")


@events.init.add_listener
def init(environment, **_):
    if (not Path("/.dockerenv").is_file() or os.getenv("ACADEX_PERF_LAB") != LAB_MARKER
            or environment.host not in (None, LAB_ORIGIN)
            or not isinstance(environment.runner, LocalRunner)):
        raise SystemExit("Solo se admite el generador local del Compose de rendimiento.")
    env = SimpleNamespace(**{name.removeprefix("perf_"): value
                             for name, value in vars(environment.parsed_options).items()
                             if name.startswith("perf_")})
    if not 1 <= env.normal_users <= 2000 or not 1 <= env.max_users <= 2000:
        raise SystemExit("Cantidad de usuarios fuera de rango.")
    if any(getattr(env, attr) < 1 for attr in (
            "spawn_rate", "spike_rate", "stage_seconds", "recovery_seconds", "soak_seconds",
            "window_seconds", "bad_windows", "min_samples")):
        raise SystemExit("La configuración requiere valores positivos.")
    manifest = json.loads(Path("/fixtures/accounts.json").read_text(encoding="utf-8"))
    if len(manifest) < env.max_users:
        raise SystemExit("Faltan usuarios sintéticos para el máximo solicitado.")
    environment.perf = Run(env, manifest)
    if not environment.perf.ready():
        raise SystemExit("Readiness de la API aislada no disponible antes de iniciar.")


@events.request.add_listener
def observation(request_type, name, response_time, response_length, response, context, exception, **_):
    if not context or "stage" not in context:
        return
    run = context["run"]
    timed_out = isinstance(exception, requests.exceptions.Timeout) or isinstance(
        getattr(response, "error", None), requests.exceptions.Timeout,
    )
    sample = (response_time, getattr(response, "status_code", 0), exception is not None, timed_out, response_length)
    run.results.add(context["stage"], context["phase"], request_type, name, *sample)
    if run.phase and (context["stage"], context["phase"]) == (run.stage.name, run.phase["phase"]):
        run.window.add(*sample)


@events.cpu_warning.add_listener
def cpu_warning(environment, **_):
    environment.perf.cpu_warning = True


@events.test_stop.add_listener
def export(environment, **_):
    run = environment.perf
    run.finish(time())
    run.probe.close()
    run.results.export({
        "reason": run.reason, "peak_breach": run.peak_breach, "recovery_seconds": run.recovery_seconds,
        "recovery_guard": run.recovery_guard, "locust_cpu_warning": run.cpu_warning,
    })
