"""Bounded HTTP calls with fixed origins and no redirect or proxy handling."""
import http.client
import json
from dataclasses import dataclass
from urllib.parse import urlsplit

from tools.smoke.report import Failed, require

API_PROD = "https://acadex-b3ff.onrender.com"
PAGES_PROD = "https://acadex-2r2.pages.dev"
API_LOCAL = "http://127.0.0.1:8000"
FRONT_LOCAL = "http://smoke-frontend:4173"
MAX_BODY = 4 * 1024 * 1024


@dataclass
class Response:
    status: int
    headers: dict
    body: bytes

    def expect(self, code):
        require(self.status == code, f"HTTP {self.status}")
        return self

    def json(self):
        return json.loads(self.body)


class Http:
    def __init__(self, origin, timeout):
        if origin not in (API_PROD, PAGES_PROD, API_LOCAL, FRONT_LOCAL):
            raise ValueError("Origen fuera del contrato smoke.")
        self.origin = origin
        self.timeout = timeout
        self.url = urlsplit(origin)
        self.read_only = self.url.scheme == "https"

    def call(self, path, method="GET", *, token=None, payload=None, data=None, headers=None):
        if not path.startswith("/") or path.startswith("//") or "\r" in path or "\n" in path:
            raise ValueError("La ruta debe ser relativa al origen de la suite.")
        if self.read_only and (method not in ("GET", "HEAD", "OPTIONS") or payload is not None or data is not None):
            raise Failed("Operación bloqueada por la modalidad de solo lectura.")
        request_headers = {"User-Agent": "Acadex-Smoke/1", "Accept-Encoding": "identity", **(headers or {})}
        if token:
            request_headers["Authorization"] = "Bearer " + token
        if payload is not None:
            data = json.dumps(payload).encode("utf-8")
            request_headers["Content-Type"] = "application/json"
        connection_type = http.client.HTTPSConnection if self.read_only else http.client.HTTPConnection
        connection = connection_type(self.url.hostname, self.url.port, timeout=self.timeout)
        try:
            connection.request(method, path, body=data, headers=request_headers)
            response = connection.getresponse()
            body = response.read(MAX_BODY + 1)
            require(len(body) <= MAX_BODY, f"HTTP {response.status}, respuesta superior a 4 MiB")
            return Response(response.status, dict((name.lower(), value) for name, value in response.getheaders()), body)
        finally:
            connection.close()
