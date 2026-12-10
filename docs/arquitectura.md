# Arquitectura de Acadex

Acadex separa la interfaz web y el cliente Expo de las reglas de negocio y la persistencia. Ambos clientes usan la API de FastAPI. Para consultar el contrato HTTP, abre `/docs` en una instancia local de la API.

## Componentes y responsabilidades

| Componente | Responsabilidad verificada |
| --- | --- |
| [Frontend](../frontend/README.md) | Interfaz React y TypeScript para gestionar tareas, grupos y estadísticas |
| [Acadex Mobile](../mobile/README.md) | Cliente Expo para Android y web. Gestiona el registro y la sesión, y consulta el panel y el perfil |
| [Backend](../backend/README.md) | Expone la API, autentica y autoriza solicitudes, ejecuta las reglas de negocio y coordina las integraciones |
| [PostgreSQL](../database/README.md) | Conserva los datos relacionales y aplica las restricciones del esquema |
| Alembic | Evolución versionada del esquema desde backend/alembic/versions |
| Docker Compose | Entorno local con PostgreSQL, migraciones, API, frontend y Mailpit |
| Mailpit | Captura local de correo cuando se habilitan funciones que lo envían |

~~~mermaid
flowchart LR
    U[Navegador] --> F[Frontend Vite :5173]
    F -->|HTTP /api/v1| A[FastAPI :8000]
    E[Cliente Expo] -->|HTTP /api/v1| A
    A --> S[Servicios y repositorios]
    S --> P[(PostgreSQL)]
    M[Servicio migrate] -->|alembic upgrade head| P
    A -. configuración opcional .-> G[Gemini y Groq]
    A -. adjuntos habilitados .-> FS[Disco local o Supabase Storage]
    A -. correo local .-> MP[Mailpit]
~~~

El diagrama muestra los puertos locales predeterminados de la web y de la API. El cliente Expo se inicia por separado. Los adjuntos y los proveedores de IA requieren configuración. Compose usa Mailpit para capturar los mensajes de recuperación en local.

## Flujo de una petición

1. La web obtiene el origen de la API de `VITE_API_URL`. Expo usa `EXPO_PUBLIC_API_URL`. Ambos clientes añaden el prefijo `/api/v1` y envían `Authorization: Bearer <token>` cuando la ruta requiere sesión.
2. [El punto de entrada de FastAPI](../backend/app/main.py) aplica CORS a las peticiones del navegador y carga el [router versionado](../backend/app/api/v1/router.py).
3. Las dependencias de autenticación identifican a la cuenta y los controles de cada operación comprueban permisos cuando corresponde. Los endpoints emplean esquemas Pydantic para definir entradas y salidas, y delegan en servicios y repositorios según el módulo.
4. SQLAlchemy lee o escribe en PostgreSQL. Alembic aplica los cambios de esquema por separado, antes de iniciar la API en el flujo de desarrollo.

## Organización relevante

~~~text
Acadex/
├── frontend/
│   └── src/
│       ├── components/  contexts/  hooks/  layouts/  pages/
│       ├── router/  services/  store/  styles/  types/  utils/
├── backend/
│   ├── app/
│   │   ├── api/  config/  core/  db/  dependencies/  middlewares/
│   │   ├── models/  repositories/  schemas/  services/  testing/  utils/
│   ├── alembic/versions/
│   ├── test/  tests/
│   └── scripts/
├── mobile/
│   └── src/              # Sesión, navegación, consultas y pantallas
├── database/
│   └── historico/
├── docs/
├── docker-compose.yml
└── tools/compose/docker-compose.test.yml
~~~

## Configuración y entornos

- [`docker-compose.yml`](../docker-compose.yml) define el entorno local y publica los servicios en `127.0.0.1`.
- Compose interpola los valores de `.env` en la raíz. La API y Alembic leen las variables del proceso y, si existe, `backend/.env` desde su directorio de trabajo. Vite y Expo leen `.env.local` en sus respectivos directorios.
- [`settings.py`](../backend/app/config/settings.py) valida la configuración de CORS, almacenamiento y correo según el entorno.
- Alembic aplica las migraciones. [`database/historico/`](../database/historico/README.md) conserva la antigua ruta SQL manual.

Los detalles operativos están en el [README raíz](../README.md), [backend/README.md](../backend/README.md), [frontend/README.md](../frontend/README.md) y [database/README.md](../database/README.md).
