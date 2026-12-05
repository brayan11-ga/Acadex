# Ruta: backend/tests/test_transferir_liderazgo.py
# Pruebas de C11: POST /grupos/{id_grupo}/transferir-liderazgo (RF-050).
#
# Nota: SQLite no implementa SELECT ... FOR UPDATE. Estas pruebas verifican la
# lógica y la transacción, pero el bloqueo real solo se prueba en PostgreSQL.
import unittest
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session as SQLSession

import app.models  # noqa: F401
from app.api.v1.endpoints import grupos as endpoints
from app.db.base import Base
from app.dependencies.auth import requerir_lider_de_grupo
from app.models.grupo import Grupo
from app.models.integrante import Integrante
from app.models.notificacion import Notificacion
from app.models.usuario import Usuario
from app.schemas.grupo import TransferirLiderazgoRequest
from app.services import grupo_service


class TransferirLiderazgoBase(unittest.TestCase):
    """Base con SQLite en memoria: grupo con líder, dos miembros y un admin."""

    def setUp(self):
        self.engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(self.engine)
        self.db = SQLSession(self.engine)

        self.db.add_all(
            [
                Usuario(id_usuario=1, correo_electronico="lider@example.test", contrasena="hash"),
                Usuario(id_usuario=2, correo_electronico="miembro@example.test", contrasena="hash"),
                Usuario(id_usuario=3, correo_electronico="tercero@example.test", contrasena="hash"),
                Usuario(
                    id_usuario=4,
                    correo_electronico="admin@example.test",
                    contrasena="hash",
                    es_admin=True,
                ),
            ]
        )
        self.db.flush()

        fecha_vigente = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=30)
        self.db.add_all(
            [
                Grupo(
                    id_grupo=10,
                    nombre_grupo="Grupo propio",
                    codigo_acceso="VIEJO123",
                    fecha_expiracion_codigo=fecha_vigente,
                ),
                Grupo(
                    id_grupo=11,
                    nombre_grupo="Grupo solo",
                    codigo_acceso="SOLO1234",
                    fecha_expiracion_codigo=fecha_vigente,
                ),
            ]
        )
        self.db.flush()
        self.db.add_all(
            [
                Integrante(id_usuario=1, id_grupo=10, rol="lider"),
                Integrante(id_usuario=2, id_grupo=10, rol="miembro"),
                Integrante(id_usuario=3, id_grupo=10, rol="miembro"),
                # Grupo de un solo integrante: solo el líder.
                Integrante(id_usuario=1, id_grupo=11, rol="lider"),
            ]
        )
        self.db.commit()

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def lider(self):
        return SimpleNamespace(id_usuario=1, es_admin=False)

    def miembro(self):
        return SimpleNamespace(id_usuario=2, es_admin=False)

    def admin(self):
        return SimpleNamespace(id_usuario=4, es_admin=True)

    def roles_de(self, id_grupo):
        filas = (
            self.db.query(Integrante)
            .filter(Integrante.id_grupo == id_grupo)
            .all()
        )
        return {fila.id_usuario: fila.rol for fila in filas}


class TransferirLiderazgoExitosoTests(TransferirLiderazgoBase):
    def test_intercambio_correcto_de_roles(self):
        grupo_service.transferir_liderazgo(self.db, 10, 2, self.lider())

        roles = self.roles_de(10)
        self.assertEqual(roles[1], "miembro")
        self.assertEqual(roles[2], "lider")

    def test_lider_anterior_pierde_poderes_de_inmediato(self):
        grupo_service.transferir_liderazgo(self.db, 10, 2, self.lider())

        # La misma dependencia que protege regenerar-código y expulsar.
        with self.assertRaises(HTTPException) as error:
            requerir_lider_de_grupo(id_grupo=10, usuario=self.lider(), db=self.db)
        self.assertEqual(error.exception.status_code, 403)

        # Su respuesta ya no incluye el código.
        self.assertFalse(grupo_service.puede_ver_codigo(self.db, 10, self.lider()))

    def test_nuevo_lider_ya_puede_regenerar_codigo_y_expulsar(self):
        grupo_service.transferir_liderazgo(self.db, 10, 2, self.lider())

        # Pasa la dependencia de líder.
        requerir_lider_de_grupo(id_grupo=10, usuario=self.miembro(), db=self.db)
        self.assertTrue(grupo_service.puede_ver_codigo(self.db, 10, self.miembro()))

        # Regenera el código y expulsa a un miembro.
        grupo = grupo_service.regenerar_codigo_acceso(self.db, 10)
        self.assertNotEqual(grupo.codigo_acceso, "VIEJO123")

        grupo_service.expulsar_integrante(self.db, 10, 3)
        self.assertNotIn(3, self.roles_de(10))

    def test_admin_puede_transferir_sin_volverse_lider(self):
        grupo_service.transferir_liderazgo(self.db, 10, 2, self.admin())

        roles = self.roles_de(10)
        self.assertEqual(roles[1], "miembro")
        self.assertEqual(roles[2], "lider")
        # El admin no quedó como integrante del grupo.
        self.assertNotIn(4, roles)
        self.assertTrue(grupo_service.puede_ver_codigo(self.db, 10, self.admin()))

    def test_se_crea_la_notificacion_para_el_nuevo_lider(self):
        grupo_service.transferir_liderazgo(self.db, 10, 2, self.lider())

        notificaciones = (
            self.db.query(Notificacion)
            .filter(Notificacion.id_usuario == 2)
            .all()
        )
        self.assertEqual(len(notificaciones), 1)
        notificacion = notificaciones[0]
        self.assertEqual(notificacion.tipo, "transferencia_liderazgo")
        self.assertEqual(notificacion.titulo, "Nuevo líder del grupo")
        self.assertIn("Grupo propio", notificacion.detalles)

    def test_codigo_y_vigencia_no_cambian(self):
        antes = self.db.get(Grupo, 10)
        codigo_antes = antes.codigo_acceso
        expiracion_antes = antes.fecha_expiracion_codigo

        grupo_service.transferir_liderazgo(self.db, 10, 2, self.lider())

        self.db.expire_all()
        despues = self.db.get(Grupo, 10)
        self.assertEqual(despues.codigo_acceso, codigo_antes)
        self.assertEqual(despues.fecha_expiracion_codigo, expiracion_antes)

    def test_lider_anterior_ahora_si_puede_salir_del_grupo(self):
        grupo_service.transferir_liderazgo(self.db, 10, 2, self.lider())

        grupo_service.abandonar_grupo(self.db, 10, 1)

        self.assertNotIn(1, self.roles_de(10))

    def test_nombre_de_grupo_muy_largo_cabe_en_la_notificacion(self):
        nombre_largo = "G" * 50
        fecha_vigente = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=30)
        self.db.add(
            Grupo(
                id_grupo=12,
                nombre_grupo=nombre_largo,
                codigo_acceso="LARGO123",
                fecha_expiracion_codigo=fecha_vigente,
            )
        )
        self.db.flush()
        self.db.add_all(
            [
                Integrante(id_usuario=1, id_grupo=12, rol="lider"),
                Integrante(id_usuario=2, id_grupo=12, rol="miembro"),
            ]
        )
        self.db.commit()

        grupo_service.transferir_liderazgo(self.db, 12, 2, self.lider())

        notificacion = (
            self.db.query(Notificacion)
            .filter(Notificacion.id_usuario == 2)
            .one()
        )
        self.assertLessEqual(len(notificacion.titulo), 50)
        self.assertLessEqual(len(notificacion.detalles), 100)
        self.assertIn("…", notificacion.detalles)


class TransferirLiderazgoErroresTests(TransferirLiderazgoBase):
    def test_grupo_inexistente_devuelve_404(self):
        with self.assertRaises(HTTPException) as error:
            grupo_service.transferir_liderazgo(self.db, 999, 2, self.lider())

        self.assertEqual(error.exception.status_code, 404)
        self.assertEqual(error.exception.detail, "Grupo no encontrado")

    def test_no_lider_recibe_403_en_el_servicio(self):
        # La re-verificación del servicio también protege si la dependencia
        # quedó desactualizada.
        with self.assertRaises(HTTPException) as error:
            grupo_service.transferir_liderazgo(self.db, 10, 3, self.miembro())

        self.assertEqual(error.exception.status_code, 403)
        self.assertEqual(
            error.exception.detail, "No tiene permisos de líder sobre este grupo"
        )

    def test_no_lider_recibe_403_en_la_dependencia(self):
        with self.assertRaises(HTTPException) as error:
            requerir_lider_de_grupo(id_grupo=10, usuario=self.miembro(), db=self.db)

        self.assertEqual(error.exception.status_code, 403)

    def test_destino_que_no_es_integrante_devuelve_404(self):
        # El usuario 4 (admin) no pertenece al grupo 10.
        with self.assertRaises(HTTPException) as error:
            grupo_service.transferir_liderazgo(self.db, 10, 4, self.lider())

        self.assertEqual(error.exception.status_code, 404)
        self.assertEqual(
            error.exception.detail, "El usuario no pertenece a este grupo"
        )

    def test_destino_igual_al_lider_devuelve_400(self):
        with self.assertRaises(HTTPException) as error:
            grupo_service.transferir_liderazgo(self.db, 10, 1, self.lider())

        self.assertEqual(error.exception.status_code, 400)
        self.assertEqual(
            error.exception.detail, "Esa persona ya es la líder del grupo"
        )

    def test_admin_tampoco_puede_elegir_al_lider_actual(self):
        with self.assertRaises(HTTPException) as error:
            grupo_service.transferir_liderazgo(self.db, 10, 1, self.admin())

        self.assertEqual(error.exception.status_code, 400)
        self.assertEqual(
            error.exception.detail, "Esa persona ya es la líder del grupo"
        )

    def test_grupo_sin_otros_integrantes_sugiere_eliminarlo(self):
        # El destino (2) no está en el grupo 11: el orden manda y debe salir
        # el mensaje de «no hay a quién transferir», no el 404 de destino.
        with self.assertRaises(HTTPException) as error:
            grupo_service.transferir_liderazgo(self.db, 11, 2, self.lider())

        self.assertEqual(error.exception.status_code, 409)
        self.assertIn("No hay a quién transferir el liderazgo", error.exception.detail)
        self.assertIn("puede eliminarse", error.exception.detail)

    def test_si_falla_la_notificacion_no_cambia_nada(self):
        with patch.object(
            grupo_service.notificacion_repository,
            "crear_notificacion",
            side_effect=RuntimeError("fallo-sintetico-en-notificacion"),
        ):
            with self.assertRaisesRegex(RuntimeError, "fallo-sintetico"):
                grupo_service.transferir_liderazgo(self.db, 10, 2, self.lider())

        self.db.expire_all()
        roles = self.roles_de(10)
        self.assertEqual(roles[1], "lider")
        self.assertEqual(roles[2], "miembro")
        self.assertEqual(
            self.db.query(Notificacion).filter(Notificacion.id_usuario == 2).count(),
            0,
        )


class TransferirLiderazgoEndpointTests(TransferirLiderazgoBase):
    def test_el_lider_anterior_recibe_el_codigo_en_null(self):
        resultado = endpoints.transferir_liderazgo(
            10, TransferirLiderazgoRequest(id_usuario=2), self.db, self.lider()
        )

        self.assertIsNone(resultado["codigo_acceso"])
        self.assertIsNone(resultado["fecha_expiracion_codigo"])
        self.assertIsNone(resultado["segundos_restantes_codigo"])

    def test_el_admin_si_recibe_el_codigo(self):
        resultado = endpoints.transferir_liderazgo(
            10, TransferirLiderazgoRequest(id_usuario=2), self.db, self.admin()
        )

        self.assertEqual(resultado["codigo_acceso"], "VIEJO123")
        self.assertIsNotNone(resultado["fecha_expiracion_codigo"])


if __name__ == "__main__":
    unittest.main()
