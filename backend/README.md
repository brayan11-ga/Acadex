# Backend de Acadex

API FastAPI con SQLAlchemy, Pydantic y PostgreSQL. La entrada es `app.main:app`; la documentación interactiva está en `/docs` y las rutas de aplicación usan `/api/v1`.

## Ejecutar y probar

Para preparar Python, variables, base y migraciones, sigue [Inicio manual](../docs/inicio-manual.md). Para el sistema completo en contenedores, usa [Inicio con Docker](../docs/inicio-docker.md). Los comandos de pruebas y sus límites están en [Calidad y pruebas](../docs/calidad-y-pruebas.md).

Ejecuta los comandos Python desde `backend/`: [settings.py](app/config/settings.py) busca `.env` en el directorio de trabajo. API y Alembic comparten la conexión de [app/db/session.py](app/db/session.py). FastAPI no aplica migraciones al iniciar.

## Contrato HTTP y autenticación

Con la API iniciada en el puerto local predeterminado, abre <http://localhost:8000/docs> para consultar métodos, modelos y códigos de respuesta. El contrato también está disponible en <http://localhost:8000/openapi.json>.

| Operación | Ruta | Acceso |
| --- | --- | --- |
| Registrar una cuenta | `POST /api/v1/usuarios/` | Público |
| Iniciar sesión | `POST /api/v1/usuarios/login` | Público. Devuelve un token de acceso JWT cuando se aceptan las credenciales. |
| Consultar la cuenta activa | `GET /api/v1/usuarios/me` | Requiere `Authorization: Bearer <token>`. |

La [dependencia de autenticación](app/dependencies/auth.py) valida el token y carga la cuenta. Los permisos de administración y liderazgo se comprueban en el servidor.

## Sondas de salud

La sonda `/health/live` devuelve HTTP 200 si el proceso responde. Usa `/health/ready` para comprobar PostgreSQL, el esquema requerido y, cuando aplica, el almacenamiento de adjuntos. Readiness devuelve HTTP 503 si falla alguna de esas comprobaciones y vuelve a HTTP 200 al recuperarse.

Ambas sondas aceptan GET y HEAD con los mismos códigos. GET devuelve JSON y HEAD responde sin cuerpo. Comprueba HEAD en un entorno local o de ensayo con `curl -I http://127.0.0.1:8000/health/live` y repite con `/health/ready`. Antes del retiro de producción, UptimeRobot usaba `/health/live` para el monitor de la API y el proxy público de Render respondía HTTP 503 durante el mantenimiento. [Guía histórica de mantenimiento](../docs/modo-mantenimiento.md)

## Configuración e integraciones

Parte de [.env.example](.env.example); los campos de base de datos y autenticación son obligatorios. Las guías de inicio explican los valores locales.

- **Correo:** `PASSWORD_RESET_ENABLED` habilita recuperación de contraseña. La plantilla apunta a SMTP local; el método manual básico lo desactiva y Docker usa Mailpit.
- **Adjuntos:** `ATTACHMENTS_ENABLED` activa el backend. Para desarrollo usa `ATTACHMENTS_STORAGE_BACKEND=local`; la interfaz tiene su propia bandera `VITE_ATTACHMENTS_ENABLED`. Activarlas requiere revisar ambos componentes.
- **IA:** `GEMINI_API_KEY` y `GROQ_API_KEY` se configuran solo cuando se prueban esas integraciones. No se necesitan para iniciar las funciones básicas.
- **Producción retirada:** El backend de Render se suspendió y el proyecto de Supabase se pausó el 9 de diciembre de 2026. Usa PostgreSQL local o una instancia aislada de ensayo. `settings.py` conserva las validaciones de `APP_ENV=production`. [Informe de retiro](../docs/retiro-produccion.md)

`CORS_ORIGINS` acepta orígenes explícitos separados por comas, sin rutas ni `*`. Debe coincidir con el origen que abre el navegador.

## Organización

| Carpeta | Contenido |
| --- | --- |
| `app/api/` | Routers y endpoints |
| `app/config/` | Configuración y validaciones de entorno |
| `app/models/`, `app/schemas/` | Modelos y contratos de datos |
| `app/repositories/`, `app/services/` | Persistencia y lógica de aplicación |
| `app/db/` | Conexión, metadatos y guardas de Alembic |
| `alembic/versions/` | Migraciones vigentes |
| `test/`, `tests/` | Suites de pruebas |

Consulta [Arquitectura](../docs/arquitectura.md) para el flujo entre estas capas y [Base de datos](../database/README.md) antes de cambiar el esquema.
