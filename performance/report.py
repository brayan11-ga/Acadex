"""Build a Markdown summary and SVG charts from measurements."""
import csv
import html
import json


def csv_rows(path):
    with path.open(encoding="utf-8", newline="") as source:
        return list(csv.DictReader(source))


def number(row, key):
    return float(row[key]) if row.get(key) not in (None, "") else None


def graph(label, series):
    width, height = 660, 218
    left, top, plot_w, plot_h = 64, 38, 570, 134
    present = [value for _, values, _ in series for value in values if value is not None]
    bound = max(present, default=0) or 1
    elements = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="{html.escape(label)}">',
        '<rect width="100%" height="100%" fill="white"/>',
        f'<text x="16" y="24" font-size="16" font-weight="bold">{html.escape(label)}</text>',
    ]
    for fraction in (0, 0.5, 1):
        y = top + plot_h * (1 - fraction)
        elements.append(f'<path d="M{left} {y}h{plot_w}" stroke="#d5dbe7"/>')
        elements.append(f'<text x="8" y="{y + 4}" font-size="11">{bound * fraction:.1f}</text>')
    for i, (name, values, color) in enumerate(series):
        last = None
        for j, value in enumerate(values):
            if value is None:
                last = None
                continue
            x = left + plot_w * j / max(1, len(values) - 1)
            y = top + plot_h * (1 - value / bound)
            if last:
                elements.append(f'<path d="M{last[0]:.1f} {last[1]:.1f}L{x:.1f} {y:.1f}" stroke="{color}" fill="none"/>')
            elements.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2" fill="{color}"/>')
            last = x, y
        elements.append(f'<text x="{left + i * 164}" y="205" font-size="12" fill="{color}">{html.escape(name)}</text>')
    return "\n".join(elements + ["</svg>"])


def limit_hits(resources, column, threshold):
    hits = 0
    for row in resources:
        value = number(row, column)
        hits = hits + 1 if value is not None and value >= threshold else 0
        if hits >= 2:
            return True
    return False


def diagnostics(stages, resources, minimum, locust_cap, cpu_warning):
    capacity = None
    first_bad = None
    plateau = None
    previous = None
    qualified = []
    generator = cpu_warning or limit_hits(resources, "locust_cpu_pct", locust_cap * 80)
    for stage in stages:
        users = int(stage["target_users"])
        samples = [sample for sample in resources
                   if float(stage["started"]) <= float(sample["timestamp"]) <= float(stage["ended"])]
        reliable = sum(number(sample, "locust_cpu_pct") is not None for sample in samples) >= 2
        limited = cpu_warning or limit_hits(samples, "locust_cpu_pct", locust_cap * 80)
        completed = stage["completed"] == "True"
        enough = completed and int(stage["requests"]) >= minimum
        p95, failures = number(stage, "p95_ms"), number(stage, "failure_pct")
        good = enough and p95 < 2000 and failures < 1
        result = "muestra insuficiente" if completed else "etapa interrumpida"
        if enough:
            result = "cumple" if good else "incumple"
        if limited:
            result += " · generador bajo presión"
        if not reliable:
            result += " · telemetría insuficiente del generador"
        qualified.append((stage, result))
        if stage["stage"] == "recuperacion" or not enough:
            continue
        if not good and first_bad is None:
            first_bad = stage["stage"]
        if good and first_bad is None and reliable and not limited:
            capacity = max(users, capacity or 0)
        if (previous and not good and users > int(previous["target_users"])
                and number(stage, "rps") < 1.1 * number(previous, "rps") and plateau is None):
            plateau = stage["stage"]
        previous = stage
    return capacity, first_bad, plateau, generator, qualified


def display(value):
    return str(value) if value is not None else "sin evidencia"


def summarize(directory):
    config = json.loads((directory / "config.json").read_text(encoding="utf-8"))
    run = json.loads((directory / "locust-run.json").read_text(encoding="utf-8"))
    stages = [row for row in csv_rows(directory / "stages.csv")
              if row["method"] == "ALL" and row["phase"] == "estable"]
    resources = csv_rows(directory / "resources.csv")
    users = csv_rows(directory / "users.csv")
    capacity, first_bad, plateau, generator, qualified = diagnostics(
        stages, resources, config["options"]["min_samples"], config["limits"]["locust_cpus"],
        run["locust_cpu_warning"],
    )
    saturation = (run["reason"] if run["reason"] in ("saturacion-sostenida", "readiness-indisponible")
                  else run["recovery_guard"] or plateau)
    recovery = (f'{run["recovery_seconds"]} s' if run["recovery_seconds"] is not None
                else "sin evidencia" if run["peak_breach"] else "sin sobrecarga comprobada")
    if config["profile"] not in ("spike", "recovery"):
        recovery = "no aplica a este perfil"
    data = config["docker"]
    peak_users = max((int(row["users"]) for row in users), default=0)
    peak_connections = max((int(row["pg_connections"]) for row in resources if row["pg_connections"]), default=None)
    lines = [
        f'# Rendimiento · {config["profile"]}', "",
        f'- Commit base: `{config["commit"]}`. Cambios locales durante la medición: {"sí" if config["dirty"] else "no"}.',
        f'- Docker {data["version"]}, {data["cpus"]} CPU, {data["ram_bytes"] / (1024 ** 3):.2f} GiB disponibles para el motor.',
        f"- Concurrencia máxima observada: {peak_users}. Conexiones PostgreSQL máximas muestreadas: {display(peak_connections)}.",
        f'- Finalización: {run["reason"]}. Objetivos: p95 < 2000 ms, fallos < 1 %.',
        f'- Mayor nivel observado dentro de objetivos y con telemetría del generador: {display(capacity)}.',
        f'- Primera etapa estable fuera de objetivos: {display(first_bad)}.',
        f'- Saturación observada por guarda o meseta de throughput: {display(saturation)}.',
        f'- Generador bajo presión: {"sí" if generator else "sin señal en las muestras disponibles"}.',
        f'- Recuperación posterior al pico: {recovery}.',
        "", "| Etapa | Usuarios objetivo | Solicitudes | RPS | p50 ms | p95 ms | p99 ms | Fallos % | Evaluación |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
    ]
    for row, result in qualified:
        metrics = (row[k] or "—" for k in ("stage", "target_users", "requests", "rps",
                                          "p50_ms", "p95_ms", "p99_ms", "failure_pct"))
        lines.append("| " + " | ".join((*metrics, result)) + " |")
    lines += ["", "## Evidencia", "",
              "- [Configuración](config.json) y [fin de la ejecución](locust-run.json).",
              "- [Informe HTML de Locust](informe-locust.html) y [CSV de Locust](locust_stats.csv).",
              "- [CSV por etapa, fase y endpoint](stages.csv), [usuarios](users.csv) y [recursos](resources.csv).",
              "- [Concurrencia](usuarios.svg), [latencia por etapa](latencia.svg) y [CPU de contenedores](cpu.svg), [RPS](rps.svg) y [conexiones](conexiones.svg).",
              "", "Resultados del laboratorio. Un máximo observado es un límite inferior si las etapas medidas cumplen. "
              "Las muestras breves sirven para verificar la suite. Los resultados no se extrapolan a producción.", ""]
    (directory / "resumen.md").write_text("\n".join(lines), encoding="utf-8")
    charts = {
        "usuarios.svg": ("Concurrencia por muestra", [("Usuarios", [number(r, "users") for r in users], "#304bbc")]),
        "latencia.svg": ("Latencia por etapa estable (ms)", [
            (key, [number(r, key) for r in stages], color)
            for key, color in (("p50_ms", "#22785e"), ("p95_ms", "#304bbc"), ("p99_ms", "#a03838"))
        ]),
        "rps.svg": ("Throughput por etapa estable (solicitudes/s)", [
            ("Totales", [number(r, "rps") for r in stages], "#304bbc"),
            ("Exitosas", [number(r, "successful_rps") for r in stages], "#22785e"),
        ]),
        "conexiones.svg": ("Conexiones PostgreSQL por muestra", [
            ("Conexiones", [number(r, "pg_connections") for r in resources], "#304bbc"),
        ]),
        "cpu.svg": ("CPU Docker por muestra (%)", [
            (key, [number(r, key + "_cpu_pct") for r in resources], color)
            for key, color in (("api", "#22785e"), ("db", "#304bbc"), ("locust", "#a03838"))
        ]),
    }
    for filename, (title, series) in charts.items():
        (directory / filename).write_text(graph(title, series), encoding="utf-8")
