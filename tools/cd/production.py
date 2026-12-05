"""Coordinated production deployment. Only the protected Actions job calls this entry point."""
import http.client
import json
import os
import posixpath
import re
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode

from tools.smoke.http import API_PROD, PAGES_PROD, Http
from tools.smoke.report import Failed as SmokeHTTPError

REPO = "brayan11-ga/Acadex"
ENVIRONMENT = "production-cd"
GITHUB = "api.github.com"
RENDER = "api.render.com"
CLOUDFLARE = "api.cloudflare.com"
CI_JOBS = {
    "Frontend (lint, build y pruebas)",
    "Backend sin PostgreSQL",
    "Backend con PostgreSQL aislado",
    "Contrato de CD y workflows",
}
RENDER_BUSY = {"created", "queued", "build_in_progress", "pre_deploy_in_progress", "update_in_progress"}
RENDER_DONE = {"live", "deactivated", "build_failed", "pre_deploy_failed", "update_failed", "canceled"}
PAGES_DONE = {"failure", "canceled", "cancelled"}


class Stop(RuntimeError):
    pass


def require(condition, message):
    if not condition:
        raise Stop(message)


def matches(value, pattern):
    return isinstance(value, str) and re.fullmatch(pattern, value) is not None


def instant(value):
    stamp = datetime.fromisoformat(value)
    require(stamp.utcoffset() is not None, "La fecha requiere zona horaria explícita.")
    return stamp.astimezone(timezone.utc)


def now():
    return datetime.now(timezone.utc)


def request(host, path, token, payload=None):
    """Never follow redirects or include API response bodies in errors."""
    connection = http.client.HTTPSConnection(host, timeout=12)
    headers = {"Authorization": "Bearer " + token, "Accept": "application/json",
               "User-Agent": "Acadex-CD", "Content-Type": "application/json"}
    if host == GITHUB:
        headers["X-GitHub-Api-Version"] = "2026-03-10"
    try:
        connection.request("GET" if payload is None else "POST", path,
                           None if payload is None else json.dumps(payload), headers)
        response = connection.getresponse()
        # A failed POST may already have reached the provider. Never retry it.
        require(200 <= response.status < 300, f"{host}: HTTP {response.status}.")
        if host == RENDER and payload is not None and response.status == 202:
            # Render documents a queued deploy without a JSON body or deploy ID.
            return None
        body = response.read(4 * 1024 * 1024 + 1)
        require(len(body) <= 4 * 1024 * 1024, f"{host}: respuesta demasiado extensa.")
        return json.loads(body)
    finally:
        connection.close()


def matching_jobs(jobs, names):
    return all(any(job.get("name") == name and job.get("conclusion") == "success"
                   and job.get("status") == "completed" for job in jobs) for name in names)


def render_sha(deploy):
    return (deploy.get("commit") or {}).get("id")


def pages_metadata(deploy):
    return (deploy.get("deployment_trigger") or {}).get("metadata") or {}


def pages_success(deploy):
    stage = deploy.get("latest_stage") or {}
    return (deploy.get("environment") == "production" and not deploy.get("is_skipped")
            and stage.get("name") == "deploy" and stage.get("status") == "success")


def valid_id(value, pattern, provider):
    require(matches(value, pattern), f"Identificador de {provider} inválido.")
    return value


class Release:
    def __init__(self, env):
        self.env = env
        self.sha = env.get("CD_SHA")
        self.tag = env.get("CD_TAG")
        self.run_id = env.get("GITHUB_RUN_ID")
        self.issue = env.get("CD_CHANGE_ISSUE")
        self.backup_id = env.get("CD_BACKUP_RUN")
        require(env.get("GITHUB_ACTIONS") == "true" and env.get("GITHUB_REPOSITORY") == REPO
                and env.get("GITHUB_EVENT_NAME") == "workflow_dispatch"
                and env.get("GITHUB_REF") == "refs/heads/main" and env.get("GITHUB_RUN_ATTEMPT") == "1",
                "CD requiere una nueva ejecución manual desde main del repositorio Acadex.")
        require(matches(self.sha, r"[0-9a-f]{40}") and self.sha == env.get("GITHUB_SHA"),
                "Selecciona el SHA completo de main usado por esta ejecución.")
        require(matches(self.tag, r"v(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)-rc\.[1-9][0-9]*"),
                "Indica un tag candidato vX.Y.Z-rc.N. La versión estable se publica después de la aceptación.")
        for value in (self.run_id, self.backup_id, self.issue):
            require(matches(value, r"[1-9][0-9]{0,19}"), "ID de ejecución o issue inválido.")
        self.suspended = instant(env["CD_WRITES_SUSPENDED_AT"])
        self.deadline = instant(env["CD_ROLLBACK_DEADLINE"])
        require(self.suspended < self.deadline <= self.suspended + timedelta(hours=2),
                "Hora límite fuera de la ventana de corte.")
        self.directory = Path(env["CD_EVIDENCE_DIR"])
        self.state = self.directory / "despliegue.json"
        self.evidence = {
            "sha": self.sha, "tag": self.tag, "run_id": self.run_id,
            "change_issue": f"https://github.com/{REPO}/issues/{self.issue}",
            "writes_suspended_at": self.suspended.isoformat(),
            "rollback_deadline": self.deadline.isoformat(),
        }

    def secret(self, name):
        value = self.env.get(name)
        require(value, f"Falta el secreto {name}.")
        return value

    def github(self, path):
        return request(GITHUB, f"/repos/{REPO}" + path, self.secret("GH_TOKEN"))

    def save(self, phase, **data):
        self.directory.mkdir(parents=True, exist_ok=True)
        self.evidence.update(phase=phase, recorded_at=now().isoformat(), **data)
        temporary = self.directory / "despliegue.tmp"
        temporary.write_text(json.dumps(self.evidence, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        temporary.replace(self.state)
        print(phase, flush=True)

    def load(self):
        data = json.loads(self.state.read_text(encoding="utf-8"))
        require(data.get("run_id") == self.run_id and data.get("sha") == self.sha and data.get("tag") == self.tag,
                "La evidencia previa no corresponde a esta ejecución.")
        self.evidence = data

    def time_left(self):
        seconds = (self.deadline - now()).total_seconds()
        require(seconds > 0, "Venció la hora de decisión. Mantén el control manual del incidente.")
        return seconds

    def protected_environment(self):
        env = self.github(f"/environments/{ENVIRONMENT}")
        policy = env.get("deployment_branch_policy") or {}
        reviewers = next((rule for rule in env.get("protection_rules", [])
                          if rule.get("type") == "required_reviewers"), {})
        require(policy.get("custom_branch_policies") is True and reviewers.get("reviewers")
                and reviewers.get("prevent_self_review") is True,
                "Configura revisores independientes y una política explícita de ramas en production-cd.")
        branches = self.github(f"/environments/{ENVIRONMENT}/deployment-branch-policies?per_page=100")
        require(branches.get("total_count") == 1
                and [(item.get("type"), item.get("name")) for item in branches.get("branch_policies", [])]
                == [("branch", "main")], "production-cd debe admitir únicamente la rama main.")
        reviews = self.github(f"/actions/runs/{self.run_id}/approvals")
        actor = self.env.get("GITHUB_ACTOR", "").lower()
        require(actor and any(
            review.get("state") == "approved"
            and (review.get("user") or {}).get("login", "").lower() not in {"", actor}
            and any(item.get("id") == env["id"] and item.get("name") == ENVIRONMENT
                    for item in review.get("environments", []))
            for review in reviews
        ), "La ejecución no tiene aprobación independiente registrada para production-cd.")

    def candidate_tag(self):
        reference = self.github(f"/git/ref/tags/{self.tag}")
        require(reference.get("ref") == f"refs/tags/{self.tag}", "GitHub devolvió una referencia de tag distinta.")
        ref = reference["object"]
        tag_object = valid_id(ref.get("sha"), r"[0-9a-f]{40}", "Git")
        if ref.get("type") == "tag":
            ref = self.github(f"/git/tags/{tag_object}")["object"]
        require(ref.get("type") == "commit" and ref.get("sha") == self.sha,
                "El tag candidato no apunta al SHA autorizado.")
        previous = self.evidence.get("tag_object")
        require(previous is None or previous == tag_object, "El objeto del tag candidato cambió durante el corte.")
        self.evidence["tag_object"] = tag_object

    def gates(self):
        self.time_left()
        require(self.suspended <= now(), "La suspensión declarada está en el futuro.")
        self.protected_environment()
        self.current_main()
        issue = self.github(f"/issues/{self.issue}")
        require(str(issue.get("number")) == self.issue and "pull_request" not in issue and issue.get("state") == "open",
                "La intervención requiere una issue abierta en Acadex.")
        self.candidate_tag()
        filters = urlencode({"branch": "main", "event": "push", "head_sha": self.sha, "per_page": 5})
        runs = self.github("/actions/workflows/ci.yml/runs?" + filters)["workflow_runs"]
        require(runs, "Falta la ejecución CI de push para este SHA de main.")
        ci = runs[0]
        require(ci.get("head_sha") == self.sha and ci.get("head_branch") == "main"
                and ci.get("event") == "push" and ci.get("status") == "completed"
                and ci.get("conclusion") == "success", "La última CI del SHA no está en verde.")
        jobs = self.jobs(ci)
        require(matching_jobs(jobs, CI_JOBS), "Faltan trabajos obligatorios de CI aprobados.")
        backup = self.github(f"/actions/runs/{self.backup_id}")
        backup_workflow = self.github("/actions/workflows/backup.yml")
        require(backup.get("workflow_id") == backup_workflow.get("id")
                and backup.get("head_sha") == self.sha and backup.get("head_branch") == "main"
                and backup.get("event") == "workflow_dispatch" and backup.get("status") == "completed"
                and backup.get("conclusion") == "success", "El respaldo de corte manual debe aprobar en el mismo SHA.")
        jobs = [job for job in self.jobs(backup) if job.get("name") == "backup"
                and job.get("status") == "completed" and job.get("conclusion") == "success"]
        require(len(jobs) == 1, "No se encontró el trabajo exitoso del intento de respaldo.")
        start, end = instant(jobs[0]["started_at"]), instant(jobs[0]["completed_at"])
        require(self.suspended <= start <= end <= now(), "El intento de respaldo precede a la suspensión o sus horas son inválidas.")
        require(any(step.get("name") == "Subir respaldo completo a Cloudflare R2"
                    and step.get("conclusion") == "success" for step in jobs[0].get("steps", [])),
                "El respaldo no acredita la publicación del paquete y de _SUCCESS.")
        self.evidence["ci"] = {"run_id": ci["id"], "attempt": ci["run_attempt"]}
        self.evidence["backup"] = {"run_id": backup["id"], "attempt": backup["run_attempt"],
                                   "started_at": start.isoformat(), "finished_at": end.isoformat()}

    def current_main(self):
        branch = self.github("/branches/main")
        require(branch.get("protected") is True and branch["commit"]["sha"] == self.sha,
                "La punta protegida de main cambió. Inicia una autorización nueva.")

    def jobs(self, run):
        return self.github(f"/actions/runs/{int(run['id'])}/attempts/{int(run['run_attempt'])}/jobs?per_page=100")["jobs"]

    def render(self, suffix="", payload=None):
        service = valid_id(self.env.get("RENDER_SERVICE_ID"), r"srv-[a-z0-9]+", "Render")
        return request(RENDER, f"/v1/services/{service}" + suffix, self.secret("RENDER_API_KEY"), payload)

    def pages(self, suffix=""):
        account = valid_id(self.env.get("CLOUDFLARE_ACCOUNT_ID"), r"[0-9a-f]{32}", "Cloudflare")
        project = valid_id(self.env.get("CLOUDFLARE_PAGES_PROJECT"), r"[a-z0-9][a-z0-9-]{0,62}", "Pages")
        data = request(CLOUDFLARE, f"/client/v4/accounts/{account}/pages/projects/{project}" + suffix,
                       self.secret("CLOUDFLARE_API_TOKEN"))
        require(data.get("success") is True, "Pages no confirmó la consulta.")
        return data["result"]

    def providers(self):
        service, project = self.render(), self.pages()
        details = service["serviceDetails"]
        source = project["source"]
        config = source["config"]
        production = project["deployment_configs"]["production"]
        auto_deploy = service.get("autoDeployTrigger")
        auto_deploy_off = (auto_deploy == "off" or (auto_deploy is None and service.get("autoDeploy") == "no"))
        require(service.get("type") == "web_service" and service.get("suspended") == "not_suspended"
                and service.get("repo", "").removesuffix(".git").lower() == f"https://github.com/{REPO}".lower()
                and service.get("branch") == "main" and auto_deploy_off,
                "Render debe usar el repositorio y main, con Auto-Deploy desactivado.")
        docker = details["envSpecificDetails"]
        root = service.get("rootDir") or "."
        dockerfile = posixpath.normpath(posixpath.join(root, docker.get("dockerfilePath") or "Dockerfile"))
        context = posixpath.normpath(posixpath.join(root, docker.get("dockerContext") or "."))
        require(dockerfile == "backend/Dockerfile" and context == "backend",
                "Render debe construir el Dockerfile de backend con su contexto.")
        require(details.get("runtime") == "docker" and details.get("url") == API_PROD
                and details.get("healthCheckPath") in {"/health/live", "/health/ready"}
                and (docker.get("preDeployCommand") or "").strip()
                == "python -m scripts.migrar_bd", "Revisa origen, sondas y Pre-Deploy Docker de Render.")
        require(source.get("type") == "github" and config.get("owner", "").lower() == "brayan11-ga"
                and config.get("repo_name", "").lower() == "acadex"
                and project.get("production_branch") == "main"
                and config.get("production_deployments_enabled") is False
                and "https://" + project.get("subdomain", "") == PAGES_PROD,
                "Pages debe usar el repositorio y main, con publicación automática de producción desactivada.")
        binding = (production.get("env_vars") or {}).get("VITE_API_URL") or {}
        require(binding.get("value") == API_PROD,
                "Falta el origen de la API para Pages Functions en producción.")
        return details, project

    def maintenance(self, details):
        require(details["maintenanceMode"].get("enabled") is True
                and details["maintenanceMode"].get("uri") == PAGES_PROD + "/maintenance/",
                "Activa el mantenimiento y confirma la página de aviso en Render.")
        signal = Http(PAGES_PROD, 8).call("/_service/status").expect(503).json()
        require(signal.get("status") == "maintenance", "Pages no confirma mantenimiento programado.")

    def render_history(self):
        return [item["deploy"] for item in self.render("/deploys?limit=20")]

    def pages_history(self):
        return [item for item in self.pages("/deployments?env=production&per_page=25")
                if not item.get("is_skipped")]

    def preflight(self):
        details, project = self.providers()
        self.maintenance(details)
        render, pages = self.render_history(), self.pages_history()
        require(all(item.get("status") in RENDER_DONE for item in render),
                "Render tiene un despliegue activo o un estado desconocido.")
        require(all(pages_success(item) or (item.get("latest_stage") or {}).get("status") in PAGES_DONE
                    for item in pages), "Pages tiene un despliegue activo o un estado desconocido.")
        require(not any(render_sha(item) == self.sha for item in render)
                and not any(pages_metadata(item).get("commit_hash") == self.sha for item in pages),
                "El SHA ya tiene un intento en el historial reciente. Reconcilia su estado antes de continuar.")
        current = [item for item in render if item.get("status") == "live"]
        canonical = project.get("canonical_deployment") or {}
        require(len(current) == 1 and pages_success(canonical)
                and matches(render_sha(current[0]), r"[0-9a-f]{40}")
                and render_sha(current[0]) == pages_metadata(canonical).get("commit_hash"),
                "Los proveedores no tienen un punto de retorno común y verificable.")
        require(render_sha(current[0]) != self.sha, "El SHA objetivo ya está activo.")
        self.save("preflight_ok", previous={
            "sha": render_sha(current[0]),
            "render_id": valid_id(current[0].get("id"), r"dep-[a-z0-9]+", "Render"),
            "pages_id": valid_id(canonical.get("id"), r"[0-9a-f-]{36}", "Pages"),
        })

    def wait(self, probe):
        while True:
            self.time_left()
            if (result := probe()) is not None:
                return result
            time.sleep(min(8, self.time_left()))

    def render_ready(self, id_):
        deploy = self.render(f"/deploys/{id_}")
        status = deploy.get("status")
        sha = render_sha(deploy)
        require(deploy.get("id") == id_ and (sha == self.sha or (sha is None and status in RENDER_BUSY)),
                "Render devolvió un ID o SHA distinto del solicitado.")
        require(status == "live" or status in RENDER_BUSY, "Render falló o dejó de publicar el candidato.")
        return deploy if status == "live" else None

    def queued_render_id(self):
        candidates = [item for item in self.render_history() if render_sha(item) == self.sha]
        require(len(candidates) <= 1, "Render devolvió más de un intento para el SHA encolado.")
        if not candidates:
            return None
        item = candidates[0]
        require(item.get("trigger") == "api", "El SHA encolado apareció con otro disparador de Render.")
        return valid_id(item.get("id"), r"dep-[a-z0-9]+", "Render")

    def publish_pages(self, marker):
        clean = {key: self.env[key] for key in ("PATH", "HOME", "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN")
                 if key in self.env}
        clean.update(CI="true", WRANGLER_SEND_METRICS="false")
        wrangler = Path(self.env["RUNNER_TEMP"]) / "cd-wrangler/node_modules/.bin/wrangler"
        args = [str(wrangler), "pages", "deploy", "dist",
                "--project-name", self.env["CLOUDFLARE_PAGES_PROJECT"], "--branch", "main",
                "--commit-hash", self.sha, "--commit-message", marker, "--commit-dirty=false"]
        result = subprocess.run(args, cwd="frontend", env=clean, stdin=subprocess.DEVNULL,
                                timeout=min(300, self.time_left()),
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
        require(result.returncode == 0, "Wrangler falló. Comprueba si Pages recibió la publicación antes de reintentar.")

    def pages_ready(self, marker):
        submissions = [item for item in self.pages_history()
                       if pages_metadata(item).get("commit_message") == marker]
        require(len(submissions) <= 1, "Pages devolvió más de una publicación de esta ejecución.")
        if not submissions:
            return None
        item = submissions[0]
        metadata = pages_metadata(item)
        require(metadata.get("commit_hash") == self.sha and metadata.get("branch") == "main"
                and metadata.get("commit_dirty") is False and item.get("environment") == "production",
                "Pages devolvió una publicación con SHA, rama o ambiente incorrectos.")
        require((item.get("latest_stage") or {}).get("status") not in PAGES_DONE, "La publicación de Pages falló.")
        if not pages_success(item):
            return None
        canonical = self.pages().get("canonical_deployment") or {}
        if canonical.get("id") == item.get("id") and pages_success(canonical):
            return valid_id(item.get("id"), r"[0-9a-f-]{36}", "Pages")
        return None

    def active(self):
        render = self.render_history()
        require(all(item.get("status") in RENDER_DONE for item in render), "Render tiene otra publicación en curso.")
        live = [item for item in render if item.get("status") == "live"]
        canonical = self.pages().get("canonical_deployment") or {}
        require(len(live) == 1 and live[0]["id"] == self.evidence["render_id"] and render_sha(live[0]) == self.sha,
                "Render ya no sirve el despliegue verificado.")
        require(pages_success(canonical) and canonical.get("id") == self.evidence["pages_id"]
                and pages_metadata(canonical).get("commit_hash") == self.sha, "Pages ya no sirve el despliegue verificado.")
        history = self.pages_history()
        require(all(pages_success(item) or (item.get("latest_stage") or {}).get("status") in PAGES_DONE
                    for item in history), "Pages tiene otra publicación en curso.")
        attempts = [item.get("id") for item in history if pages_metadata(item).get("commit_hash") == self.sha]
        require(attempts == [self.evidence["pages_id"]], "Pages devolvió intentos adicionales o falta el ID verificado.")

    def deploy(self):
        self.gates()
        require(self.env.get("CD_SMOKE_CONFIGURED") == "true", "Falta el JWT de Smoke en el environment.")
        require(subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip() == self.sha,
                "El checkout del build no corresponde al SHA autorizado.")
        require(not subprocess.check_output(["git", "status", "--porcelain"], text=True).strip(),
                "El checkout contiene cambios ajenos al SHA autorizado.")
        build = Path("frontend/dist")
        require((build / "index.html").is_file() and Path("frontend/functions/_middleware.js").is_file()
                and not (build / "_worker.js").exists(),
                "Se requieren el build, Pages Functions y un dist sin _worker.js.")
        routes = json.loads((build / "_routes.json").read_text(encoding="utf-8"))
        excluded = routes.get("exclude", [])
        require(routes.get("version") == 1 and "/*" in routes.get("include", []) and "/maintenance/" in excluded
                and not {"/*", "/_service/*", "/_service/status"}.intersection(excluded),
                "El build debe mantener el aviso estático y pasar /_service/status por Pages Functions.")
        self.preflight()
        self.current_main()
        self.candidate_tag()
        self.time_left()
        self.save("render_solicitado")
        backend = self.render("/deploys", {"commitId": self.sha})
        if backend is None:
            self.save("render_encolado_sin_id")
            id_ = self.wait(self.queued_render_id)
        else:
            id_ = valid_id(backend.get("id"), r"dep-[a-z0-9]+", "Render")
        self.save("render_en_curso", render_id=id_)
        self.wait(lambda: self.render_ready(id_))
        details, _ = self.providers()
        self.maintenance(details)
        require((self.pages().get("canonical_deployment") or {}).get("id") == self.evidence["previous"]["pages_id"],
                "Cambió la publicación activa de Pages mientras Render desplegaba.")
        require(all(pages_success(item) or (item.get("latest_stage") or {}).get("status") in PAGES_DONE
                    for item in self.pages_history()), "Pages inició otra publicación durante el corte.")
        self.current_main()
        self.candidate_tag()
        self.time_left()
        marker = "Acadex CD " + self.run_id
        Path("frontend/dist/acadex-release.json").write_text(json.dumps({"sha": self.sha, "run_id": self.run_id}),
                                                            encoding="utf-8")
        self.save("pages_solicitado", pages_marker=marker)
        self.publish_pages(marker)
        pages_id = self.wait(lambda: self.pages_ready(marker))
        self.evidence["pages_id"] = pages_id
        self.active()
        self.maintenance(self.render()["serviceDetails"])
        self.time_left()
        self.save("publicacion_verificada_mantenimiento_activo")

    def smoke(self):
        require(self.evidence.get("phase") == "publicacion_verificada_mantenimiento_activo",
                "CD no terminó de verificar ambos despliegues.")
        self.active()

        def reopened():
            maintenance = self.render()["serviceDetails"]["maintenanceMode"].get("enabled")
            require(maintenance is True or maintenance is False, "Estado de mantenimiento desconocido.")
            if maintenance is True:
                return None
            return now().isoformat()

        self.save("esperando_reapertura_autorizada")
        self.evidence["reopening_observed_at"] = self.wait(reopened)
        self.active()
        marker = Http(PAGES_PROD, 8).call(f"/acadex-release.json?run={self.run_id}").expect(200).json()
        require(marker == {"sha": self.sha, "run_id": self.run_id}, "El frontend público no sirve el build verificado.")
        self.save("smoke_en_curso")
        smoke_env = {**self.env}
        smoke_env.pop("RENDER_API_KEY", None)
        smoke_env.pop("CLOUDFLARE_API_TOKEN", None)
        smoke_env["ACADEX_SMOKE_BEARER_TOKEN"] = self.secret("ACADEX_SMOKE_BEARER_TOKEN")
        result = subprocess.run([sys.executable, "-B", "-m", "tools.smoke", "production", "--target-commit", self.sha,
                                 "--timeout", "8", "--output", str(self.directory / "smoke")],
                                env=smoke_env, timeout=min(120, self.time_left()), check=False)
        self.evidence["smoke_exit_code"] = result.returncode
        self.active()
        require(result.returncode == 0, "Smoke crítico incompleto. Activa el procedimiento de incidencia.")
        self.time_left()
        self.save("smoke_de_lectura_ok")


def main():
    release = None
    try:
        require(len(sys.argv) == 2 and sys.argv[1] in {"deploy", "smoke"}, "Uso: python -m tools.cd.production deploy|smoke.")
        release = Release(os.environ)
        if sys.argv[1] == "deploy":
            release.save("validando")
            release.deploy()
        else:
            release.load()
            release.smoke()
    except (Stop, SmokeHTTPError, OSError, ValueError, KeyError, TypeError, AttributeError,
            http.client.HTTPException, subprocess.SubprocessError) as exc:
        message = str(exc) if isinstance(exc, Stop) else f"Falló una comprobación ({type(exc).__name__})."
        if release is not None:
            release.save("detenido", failed_phase=release.evidence.get("phase"), error=message)
        print(message, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
