"""Scenario definitions shared by the launcher and Locust shape."""
from dataclasses import dataclass

PROFILES = ("baseline", "load", "stress", "breakpoint", "spike", "recovery", "soak")
PROGRESSION = (10, 25, 50, 100, 200, 300, 500, 750, 1000)
LAB_ORIGIN = "http://api:8000"
LAB_MARKER = "disposable-compose-v1"


@dataclass(frozen=True)
class Stage:
    name: str
    users: int
    seconds: int
    spawn: float


def plan(options):
    maximum = options.max_users
    normal = min(maximum, options.normal_users)
    seconds = options.stage_seconds
    spawn = options.spawn_rate

    if options.profile == "baseline":
        return [Stage("baseline", 1, seconds, spawn)]
    if options.profile == "load":
        return [Stage("normal", normal, seconds, spawn)]
    if options.profile in ("stress", "breakpoint"):
        levels = [n for n in PROGRESSION if n < maximum] + [maximum]
        return [Stage(f"nivel-{n}", n, seconds, spawn) for n in levels]
    if options.profile in ("spike", "recovery"):
        peak_rate = options.spike_rate if options.profile == "spike" else spawn
        return [
            Stage("normal", normal, seconds, spawn),
            Stage("pico", maximum, seconds, peak_rate),
            Stage("recuperacion", normal, options.recovery_seconds, options.spike_rate),
        ]
    if options.profile == "soak":
        return [Stage("soak", normal, options.soak_seconds, spawn)]
    raise ValueError("Escenario desconocido.")
