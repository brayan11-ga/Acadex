from contextlib import nullcontext
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app import main


def assert_probe(response, method, status_code, payload):
    assert response.status_code == status_code
    if method == "HEAD":
        assert response.content == b""
    else:
        assert response.json() == payload


@pytest.mark.parametrize("method", ["GET", "HEAD"])
def test_health_probes_during_dependency_outage_and_recovery(method, monkeypatch):
    connection = Mock()
    connection.execute.return_value.scalar_one.return_value = True
    engine = Mock()
    engine.connect.return_value = nullcontext(connection)
    monkeypatch.setattr(main, "engine", engine)
    monkeypatch.setattr(main.settings, "attachments_enabled", False)
    origin = main.settings.allowed_origins[0]
    healthy = {"status": "ok"}

    with TestClient(main.app) as client:
        assert_probe(client.request(method, "/health/live"), method, 200, healthy)
        engine.connect.assert_not_called()
        assert_probe(client.request(method, "/health/ready"), method, 200, healthy)

        engine.connect.side_effect = SQLAlchemyError("synthetic outage")
        assert_probe(client.request(method, "/health/live"), method, 200, healthy)
        unavailable = client.request(method, "/health/ready", headers={"Origin": origin})
        assert_probe(unavailable, method, 503, {"detail": "Base de datos no disponible"})
        assert unavailable.headers["access-control-allow-origin"] == origin

        engine.connect.side_effect = None
        assert_probe(client.request(method, "/health/ready"), method, 200, healthy)
