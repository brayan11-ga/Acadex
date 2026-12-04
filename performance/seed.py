"""Create synthetic fixtures in the disposable Compose database."""
import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

from sqlalchemy import select, text

import app.models  # noqa: F401
from app.config.settings import settings
from app.core.security import create_access_token
from app.db.session import SessionLocal
from app.models.categoria import Categoria
from app.models.grupo import Grupo
from app.models.integrante import Integrante
from app.models.perfil import Perfil
from app.models.tarea import Tarea
from app.models.usuario import Usuario
from app.services.usuario_service import hash_password

PASSWORD = "AcadexPerformanceSample2026!"


def main():
    if (os.getenv("ACADEX_PERF_LAB") != "disposable-compose-v1"
            or not Path("/.dockerenv").is_file()
            or (settings.app_env, settings.db_host, settings.db_name, settings.db_user)
            != ("test", "db", "acadex_test", "acadex_perf")):
        raise SystemExit("La siembra requiere la base aislada de rendimiento.")
    count = int(os.environ["PERF_FIXTURE_USERS"])
    if not 1 <= count <= 2000:
        raise SystemExit("Número de usuarios sintéticos fuera del rango permitido.")
    method = hash_password(PASSWORD)
    due = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(days=30)
    manifest = []
    with SessionLocal.begin() as db:
        if db.execute(text("SELECT current_database(), current_user")).one() != ("acadex_test", "acadex_perf"):
            raise SystemExit("El destino PostgreSQL no pasó la verificación.")
        if db.scalar(select(Usuario.id_usuario).limit(1)) is not None:
            raise SystemExit("La siembra requiere una base sin usuarios.")
        category = db.scalars(select(Categoria.id_categoria).order_by(Categoria.id_categoria)).first()
        if category is None:
            raise SystemExit("Aplica las migraciones y las categorías de Acadex.")
        users = [
            Usuario(correo_electronico=f"persona-{i}@example.com", contrasena=method)
            for i in range(1, count + 1)
        ]
        groups = [
            Grupo(nombre_grupo=f"Grupo de ensayo {i}", codigo_acceso=f"LAB{i:06d}")
            for i in range(1, (count + 4) // 5 + 1)
        ]
        db.add_all(users + groups)
        db.flush()
        tasks = []
        for i, user in enumerate(users):
            group = groups[i // 5]
            db.add(Perfil(id_usuario=user.id_usuario, nombre_usuario=f"Persona de ensayo {i + 1}"))
            db.add(Integrante(id_usuario=user.id_usuario, id_grupo=group.id_grupo,
                              rol="lider" if i % 5 == 0 else "miembro"))
            personal = [
                Tarea(nombre=f"Tarea inicial {n}", fecha_entrega=due, dificultad_estimada=2,
                      tiempo_estimado=30, id_categoria=category, id_usuario=user.id_usuario)
                for n in range(1, 4)
            ]
            tasks.append(personal)
            db.add_all(personal)
        for group in groups:
            db.add(Tarea(nombre="Tarea grupal de ensayo", fecha_entrega=due, dificultad_estimada=3,
                         tiempo_estimado=45, id_categoria=category, id_grupo=group.id_grupo))
        db.flush()
        for i, user in enumerate(users):
            manifest.append({
                "email": user.correo_electronico,
                "token": create_access_token(str(user.id_usuario)),
                "tasks": [task.id_tarea for task in tasks[i]],
                "group": groups[i // 5].id_grupo,
                "category": category,
            })
    destination = Path("/fixtures/accounts.json")
    destination.write_text(json.dumps(manifest), encoding="utf-8")
    destination.chmod(0o600)


if __name__ == "__main__":
    main()
