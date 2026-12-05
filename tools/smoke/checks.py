"""Public checks shared by the local and production suites."""
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit

from tools.smoke.http import API_PROD, PAGES_PROD, Http
from tools.smoke.report import Checks, Skipped, require

PROFILE = "/api/v1/usuarios/me"


def health(checks, api):
    for probe in ("live", "ready"):
        path = "/health/" + probe
        for method in ("GET", "HEAD"):
            def inspect(path=path, method=method):
                response = api.call(path, method).expect(200)
                if method == "HEAD":
                    require(not response.body, "HTTP 200 con cuerpo en HEAD")
                    return "HTTP 200 sin cuerpo"
                require(response.json().get("status") == "ok", "HTTP 200, JSON de salud inesperado")
                return "HTTP 200, status=ok"

            expected = "HTTP 200 con status=ok" if method == "GET" else "HTTP 200 sin cuerpo"
            checks.check(f"HEALTH-{probe.upper()}-{method}", expected, inspect)


class Index(HTMLParser):
    def __init__(self):
        super().__init__()
        self.root = False
        self.assets = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.root |= attrs.get("id") == "root"
        if tag == "script" and attrs.get("type") == "module" and attrs.get("src"):
            self.assets.append(("JS", attrs["src"]))
        elif tag == "link" and attrs.get("rel") == "stylesheet" and attrs.get("href"):
            self.assets.append(("CSS", attrs["href"]))


def frontend(checks, web):
    index = None

    def document():
        nonlocal index
        page = web.call("/").expect(200)
        source = page.body.decode("utf-8", errors="replace")
        parsed = Index()
        parsed.feed(source)
        require("text/html" in page.headers.get("content-type", ""), "HTTP 200 sin HTML")
        require(parsed.root and "acadex" in source.lower(), "HTTP 200 sin la raíz de la interfaz Acadex")
        index = parsed
        return "HTTP 200, HTML e interfaz Acadex"

    checks.check("FRONT-INDEX", "Portada HTTP 200 con HTML de Acadex", document)

    def assets():
        if index is None:
            raise Skipped("La portada no permitió identificar los recursos.")
        found = {}
        for kind, reference in index.assets:
            url = urlsplit(urljoin(web.origin, reference))
            if (url.scheme, url.netloc) != (web.url.scheme, web.url.netloc):
                continue
            path = url.path + ("?" + url.query if url.query else "")
            found[path] = kind
        require("JS" in found.values() and "CSS" in found.values(), "Falta JS o CSS local en el HTML")
        require(len(found) <= 8, "El HTML supera el máximo de ocho recursos esenciales")
        for ordinal, (path, kind) in enumerate(found.items(), 1):
            response = web.call(path)
            require(response.status == 200, f"Recurso {ordinal} {kind}: HTTP {response.status}")
            content_type = response.headers.get("content-type", "")
            require(response.body and (("javascript" in content_type or "ecmascript" in content_type)
                                        if kind == "JS" else "text/css" in content_type),
                    f"Recurso {ordinal} {kind}: tipo o contenido inesperado")
        return f"{len(found)} recursos JS/CSS del mismo origen con HTTP 200"

    checks.check("FRONT-ASSETS", "Recursos esenciales JS y CSS del mismo origen disponibles", assets)


def cors(checks, api, origin):
    def inspect():
        response = api.call(PROFILE, "OPTIONS", headers={
            "Origin": origin, "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization",
        }).expect(200)
        methods = {item.strip() for item in response.headers.get("access-control-allow-methods", "").split(",")}
        headers = {item.strip() for item in response.headers.get("access-control-allow-headers", "").lower().split(",")}
        require(response.headers.get("access-control-allow-origin") == origin
                and "GET" in methods and "authorization" in headers,
                "HTTP 200 con permisos CORS inesperados")
        return "HTTP 200, origen exacto, GET y Authorization permitidos"

    checks.check("API-CORS", "Preflight desde el origen de la interfaz", inspect)


def production(timeout, token):
    checks = Checks()
    api, web = Http(API_PROD, timeout), Http(PAGES_PROD, timeout)
    frontend(checks, web)

    def status():
        response = web.call("/_service/status")
        if response.status == 503:
            state = response.json().get("status")
            label = state if state in ("maintenance", "unavailable") else "estado inesperado"
            require(False, f"HTTP 503, {label}")
        response.expect(200)
        require(response.json().get("status") == "operational", "HTTP 200 sin estado operational")
        return "HTTP 200, operational"

    def maintenance():
        response = web.call("/maintenance/").expect(200)
        require(b'name="acadex-service-state" content="maintenance"' in response.body,
                "HTTP 200 sin marcador de la plantilla")
        return "HTTP 200, plantilla de mantenimiento identificada"

    checks.check("PAGES-STATUS", "HTTP 200 y operational en /_service/status", status)
    checks.check("PAGES-MAINTENANCE", "HTTP 200 y marcador en /maintenance/", maintenance)
    health(checks, api)
    cors(checks, api, PAGES_PROD)

    def profile():
        if not token:
            raise Skipped("No se proporcionó un token autorizado para la cuenta de prueba.")
        response = api.call(PROFILE, headers={"Origin": PAGES_PROD}, token=token).expect(200)
        require(isinstance(response.json().get("id_usuario"), int), "HTTP 200 sin identidad de usuario")
        require(response.headers.get("access-control-allow-origin") == PAGES_PROD,
                "HTTP 200 con origen CORS inesperado")
        return "HTTP 200, identidad válida y CORS correcto"

    def tasks():
        if not token:
            raise Skipped("No se proporcionó un token autorizado para la cuenta de prueba.")
        response = api.call("/api/v1/tareas/", token=token).expect(200)
        require(isinstance(response.json(), list), "HTTP 200 sin una lista de tareas")
        return "HTTP 200, lista de tareas válida"

    checks.check("PROD-AUTH-PROFILE", "Consulta autorizada del perfil con CORS", profile)
    checks.check("PROD-AUTH-TASKS", "Consulta autorizada de tareas", tasks)
    return checks
