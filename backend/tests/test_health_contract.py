from contextlib import nullcontext
from unittest.mock import Mock

from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app import main


def test_liveness_stays_up_when_readiness_fails_and_recovers(monkeypatch):
    engine = Mock()
    engine.connect.side_effect = SQLAlchemyError("synthetic outage")
    monkeypatch.setattr(main, "engine", engine)
    monkeypatch.setattr(main.settings, "attachments_enabled", False)
    origin = main.settings.allowed_origins[0]

    with TestClient(main.app) as client:
        live = client.get("/health/live")
        assert live.status_code == 200
        assert live.json() == {"status": "ok"}
        engine.connect.assert_not_called()

        unavailable = client.get("/health/ready", headers={"Origin": origin})
        assert unavailable.status_code == 503
        assert unavailable.json() == {"detail": "Base de datos no disponible"}
        assert unavailable.headers["access-control-allow-origin"] == origin

        connection = Mock()
        connection.execute.return_value.scalar_one.return_value = True
        engine.connect.side_effect = None
        engine.connect.return_value = nullcontext(connection)

        recovered = client.get("/health/ready")
        assert recovered.status_code == 200
        assert recovered.json() == {"status": "ok"}
