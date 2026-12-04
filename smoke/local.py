"""Real HTTP flows run only inside the disposable Compose API container."""
import base64
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from uuid import uuid4

from smoke.checks import PROFILE, cors, frontend, health
from smoke.http import API_LOCAL, FRONT_LOCAL, Http
from smoke.report import Checks, Failed, Skipped, require

API = "/api/v1"
OWNER = {"correo_electronico": "smoke-owner@example.com", "contrasena": "SmokeFixture2026!",
         "nombre_usuario": "Titular sintético", "acepta_tratamiento_datos": True,
         "confirma_aviso_almacenamiento": True}
MEMBER = {**OWNER, "correo_electronico": "smoke-member@example.com", "nombre_usuario": "Integrante sintético"}
EDITED = "Actividad sintética editada"
GROUP = "Grupo sintético smoke"
PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a+S0AAAAASUVORK5CYII="
)
PERSISTENCE = (
    ("PERSIST-TASK", "La tarea editada y completada persiste tras reiniciar la API"),
    ("PERSIST-GROUP", "El grupo y sus roles persisten tras reiniciar la API"),
)


def laboratory():
    require(Path("/.dockerenv").is_file()
            and os.getenv("ACADEX_SMOKE_LAB") == "disposable-smoke-v1"
            and os.getenv("APP_ENV") == "test"
            and os.getenv("DB_NAME") == "acadex_test"
            and os.getenv("DB_HOST") == "db",
            "No se pudo verificar el laboratorio descartable.")


def login(api, account):
    keys = ("correo_electronico", "contrasena")
    body = api.call(API + "/usuarios/login", "POST",
                    payload={key: account[key] for key in keys}).expect(200).json()
    token = body.get("access_token")
    require(isinstance(token, str) and bool(token) and body.get("token_type") == "bearer",
            "HTTP 200 sin token Bearer válido")
    return token


class Local:
    def __init__(self, timeout):
        laboratory()
        self.api = Http(API_LOCAL, timeout)
        self.web = Http(FRONT_LOCAL, timeout)
        self.checks = Checks()
        self.state = {}

    def need(self, key):
        value = self.state.get(key)
        if value is None:
            raise Skipped("Una prueba previa no produjo el dato requerido.")
        return value

    def call(self, path, method="GET", *, actor="owner", **kwargs):
        return self.api.call(API + path, method, token=self.need(actor + "-token"), **kwargs)

    def register(self, actor, account):
        identity = self.api.call(API + "/usuarios/", "POST", payload=account).expect(201).json()
        require(isinstance(identity.get("id_usuario"), int)
                and identity.get("es_admin") is False, "HTTP 201 sin identidad ordinaria")
        self.state[actor + "-id"] = identity["id_usuario"]
        return "HTTP 201, cuenta ordinaria sintética"

    def authenticate(self, actor, account):
        self.need(actor + "-id")
        self.state[actor + "-token"] = login(self.api, account)
        return "HTTP 200, sesión Bearer emitida"

    def profile(self):
        identity = self.call("/usuarios/me").expect(200).json()
        profile = self.call("/perfiles/me").expect(200).json()
        identity_id = self.need("owner-id")
        require(identity.get("id_usuario") == identity_id == profile.get("id_usuario")
                and profile.get("nombre_usuario") == OWNER["nombre_usuario"], "Identidad o perfil incoherente")
        return "HTTP 200, identidad y perfil coinciden"

    def create_task(self):
        self.need("owner-token")
        categories = self.api.call(API + "/categorias/").expect(200).json()
        require(isinstance(categories, list) and bool(categories), "HTTP 200 sin categoría migrada")
        due = (datetime.now(timezone.utc) + timedelta(days=7)).replace(tzinfo=None)
        task = self.call("/tareas/", "POST", payload={
            "nombre": "Actividad sintética", "descripcion": "Ensayo",
            "fecha_entrega": due.isoformat(), "dificultad_estimada": 2, "tiempo_estimado": 30,
            "id_categoria": categories[0]["id_categoria"],
        }).expect(201).json()
        require(isinstance(task.get("id_tarea"), int) and task.get("id_usuario") == self.need("owner-id"),
                "HTTP 201 sin propiedad de tarea confirmada")
        self.state["task"] = task["id_tarea"]
        return "HTTP 201, tarea asignada al titular"

    def task_path(self):
        return f'/tareas/{self.need("task")}'

    def read_task(self):
        task = self.call(self.task_path()).expect(200).json()
        require(task.get("nombre") == "Actividad sintética", "HTTP 200 sin el dato creado")
        return "HTTP 200, tarea creada visible al titular"

    def edit_task(self):
        task = self.call(self.task_path(), "PUT", payload={"nombre": EDITED}).expect(200).json()
        require(task.get("nombre") == EDITED, "HTTP 200 sin cambio aplicado")
        return "HTTP 200, edición aplicada"

    def task_isolation(self):
        path = self.task_path()
        self.call(path, actor="member").expect(403)
        self.call(path, "PUT", actor="member", payload={"nombre": "Cambio no autorizado"}).expect(403)
        owned = self.call("/tareas/", actor="member").expect(200).json()
        require(all(task.get("id_tarea") != self.need("task") for task in owned),
                "El listado de otro usuario incluyó una tarea ajena")
        return "HTTP 403 en lectura y edición; la tarea no aparece en el listado ajeno"

    def complete_task(self):
        task = self.call(self.task_path(), "PUT", payload={"estado": "Completada"}).expect(200).json()
        require(task.get("estado", "").casefold() == "completada", "HTTP 200 sin finalizar la tarea")
        return "HTTP 200, estado Completada"

    def create_group(self):
        group = self.call("/grupos/", "POST", payload={"nombre_grupo": GROUP}).expect(201).json()
        require(isinstance(group.get("id_grupo"), int) and bool(group.get("codigo_acceso")),
                "HTTP 201, grupo sin identidad o sin código")
        self.state.update(group=group["id_grupo"], group_code=group["codigo_acceso"])
        return "HTTP 201, grupo creado"

    def assert_group(self, actor, expected_role):
        group_id = self.need("group")
        groups = self.call("/grupos/mis-grupos", actor=actor).expect(200).json()
        require(any(group.get("id_grupo") == group_id and group.get("nombre_grupo") == GROUP
                    and group.get("rol") == expected_role for group in groups),
                "HTTP 200 sin el grupo y rol esperados")

    def groups(self):
        self.assert_group("owner", "lider")
        self.call(f'/grupos/{self.need("group")}/integrantes', actor="member").expect(403)
        member = self.call("/grupos/unirse", "POST", actor="member",
                           payload={"codigo_acceso": self.need("group_code")}).expect(201).json()
        require(member.get("rol") == "miembro", "HTTP 201 sin rol miembro")
        self.assert_group("member", "miembro")
        return "Titular líder, acceso ajeno denegado e incorporación de miembro"

    def roles(self):
        self.assert_group("member", "miembro")
        self.call(f'/grupos/{self.need("group")}/regenerar-codigo', "POST", actor="member").expect(403)
        self.call("/usuarios/", actor="member").expect(403)
        return "HTTP 403 para operación de líder y listado de administración"

    def attachment(self):
        if os.getenv("ATTACHMENTS_STORAGE_BACKEND") != "local" or os.getenv("ACADEX_UPLOADS_DIR") != "/tmp/attachments":
            raise Failed("El almacenamiento aislado no está configurado.")
        path = self.task_path() + "/archivos"
        boundary = "Smoke" + uuid4().hex
        content = (f'--{boundary}\r\nContent-Disposition: form-data; name="archivo"; filename="smoke.png"'
                   "\r\nContent-Type: image/png\r\n\r\n").encode()
        content += PNG + f"\r\n--{boundary}--\r\n".encode()
        uploaded = self.call(path, "POST", data=content, headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
        }).expect(201).json()
        files = self.call(path).expect(200).json()
        require(any(file.get("id_archivo") == uploaded.get("id_archivo") for file in files),
                "HTTP 200 sin el archivo subido")
        download = f'{path}/{uploaded["id_archivo"]}'
        require(self.call(download).expect(200).body == PNG, "HTTP 200 con bytes distintos")
        self.call(download, actor="member").expect(403)
        self.call(download, "DELETE").expect(204)
        self.call(download).expect(404)
        return "Subida, listado, bytes verificados, aislamiento y borrado en tmpfs"

    def logout(self):
        self.need("owner-token")
        self.state.pop("owner-token")
        self.api.call(PROFILE).expect(401)
        return "HTTP 401 al descartar Bearer en el cliente HTTP"

    def initial(self):
        frontend(self.checks, self.web)
        health(self.checks, self.api)
        cors(self.checks, self.api, "http://localhost:4173")
        for actor, account in (("owner", OWNER), ("member", MEMBER)):
            self.checks.check(f"AUTH-REGISTER-{actor.upper()}", "Registro HTTP 201 de cuenta sintética",
                              lambda a=actor, c=account: self.register(a, c))
            self.checks.check(f"AUTH-LOGIN-{actor.upper()}", "Autenticación HTTP 200 con Bearer",
                              lambda a=actor, c=account: self.authenticate(a, c))
        for identifier, expected, operation in (
            ("AUTH-PROFILE", "Identidad y perfil propios", self.profile),
            ("TASK-CREATE", "Crear tarea personal HTTP 201", self.create_task),
            ("TASK-READ", "Consultar la tarea creada", self.read_task),
            ("TASK-EDIT", "Editar la tarea HTTP 200", self.edit_task),
            ("TASK-ISOLATION", "Impedir acceso y cambios de otro usuario", self.task_isolation),
            ("GROUP-CREATE", "Crear grupo HTTP 201", self.create_group),
            ("GROUP-ROLES", "Consultar grupo y roles por cada integrante", self.groups),
            ("AUTHZ-ROLES", "Denegar operaciones de líder y administración al miembro", self.roles),
            ("ATTACHMENTS", "Comprobar el ciclo de un PNG en almacenamiento aislado", self.attachment),
            ("TASK-COMPLETE", "Completar la tarea personal", self.complete_task),
            ("AUTH-LOGOUT", "Retirar Bearer y recibir HTTP 401 en ruta protegida", self.logout),
        ):
            self.checks.check(identifier, expected, operation)
        return {key: self.state[key] for key in ("task", "group") if key in self.state}

    def persisted(self, snapshot):
        self.state.update(snapshot)
        tokens = {}

        def session(actor, account):
            if actor not in tokens:
                tokens[actor] = login(self.api, account)
            self.state[actor + "-token"] = tokens[actor]

        def task():
            path = self.task_path()
            session("owner", OWNER)
            persisted = self.call(path).expect(200).json()
            require(persisted.get("nombre") == EDITED and persisted.get("estado", "").casefold() == "completada",
                    "HTTP 200 sin nombre y estado persistidos")
            return "La sesión nueva recuperó la tarea editada y completada"

        def group():
            self.need("group")
            session("owner", OWNER)
            session("member", MEMBER)
            self.assert_group("owner", "lider")
            self.assert_group("member", "miembro")
            return "Las sesiones nuevas recuperaron el grupo y los roles"

        for (identifier, expected), operation in zip(PERSISTENCE, (task, group), strict=True):
            self.checks.check(identifier, expected, operation)
