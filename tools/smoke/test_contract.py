"""Regression checks for the smoke collector, independent of application tests."""
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from tools.smoke.http import API_PROD, Http
from tools.smoke.report import Checks, Failed, accepted, evidence


class SmokeContract(unittest.TestCase):
    def test_skipped_critical_check_keeps_acceptance_incomplete(self):
        checks = Checks()
        checks.check("PUBLIC", "HTTP 200", lambda: "HTTP 200")
        checks.skip("AUTH", "Consulta autorizada", "Sin token autorizado")
        checks.skip("NOTE", "Comprobación opcional", "Pospuesta", critical=False)
        self.assertFalse(accepted(checks.results))
        with tempfile.TemporaryDirectory() as directory:
            result = evidence(Path(directory), {
                "started_at": "2026-01-01T12:00:00+00:00", "environment": "production",
                "suite_commit": "a" * 40, "target_commit": None, "provenance": "no verificado",
                "dirty": False,
            }, checks.results)
            self.assertEqual(result, 1)
            self.assertIn('"accepted": false', (Path(directory) / "reporte.json").read_text(encoding="utf-8"))

    def test_production_rejects_write_before_opening_connection(self):
        with patch("tools.smoke.http.http.client.HTTPSConnection") as connect:
            with self.assertRaises(Failed):
                Http(API_PROD, 8).call("/api/v1/tareas/", "POST", payload={"test": True})
            connect.assert_not_called()

    def test_transport_rejects_authority_overrides(self):
        with patch("tools.smoke.http.http.client.HTTPSConnection") as connect:
            with self.assertRaises(ValueError):
                Http(API_PROD, 8).call("//example.invalid/destination")
            connect.assert_not_called()
