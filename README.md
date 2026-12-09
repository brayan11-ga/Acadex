<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="frontend/src/assets/logos/logo_acadex_dark.png">
    <img src="frontend/src/assets/logos/logo_acadex_light.png" alt="Acadex" width="360">
  </picture>
</h1>

<p align="center">Organiza tus tareas académicas, colabora en grupo y consulta tu progreso.</p>

<p align="center">
  <a href="frontend/README.md"><img src="https://img.shields.io/badge/React-0c1830?style=flat-square&amp;logo=react&amp;logoColor=61DAFB" alt="React"></a>
  <a href="frontend/README.md"><img src="https://img.shields.io/badge/TypeScript-0c1830?style=flat-square&amp;logo=typescript&amp;logoColor=7FB4FF" alt="TypeScript"></a>
  <a href="backend/README.md"><img src="https://img.shields.io/badge/FastAPI-0c1830?style=flat-square&amp;logo=fastapi&amp;logoColor=60E0CB" alt="FastAPI"></a>
  <a href="database/README.md"><img src="https://img.shields.io/badge/PostgreSQL-0c1830?style=flat-square&amp;logo=postgresql&amp;logoColor=9CC9F5" alt="PostgreSQL"></a>
  <a href="mobile/README.md"><img src="https://img.shields.io/badge/Expo-0c1830?style=flat-square&amp;logo=expo&amp;logoColor=FFFFFF" alt="Expo"></a>
  <a href="docs/inicio-docker.md"><img src="https://img.shields.io/badge/Docker-0c1830?style=flat-square&amp;logo=docker&amp;logoColor=7FB4FF" alt="Docker"></a>
</p>

<p align="center">
  <a href="#instalación">Inicio local</a> ·
  <a href="docs/README.md">Documentación</a>
</p>

> [!IMPORTANT]
> El ambiente de producción de Acadex se retiró el **9 de diciembre de 2026**, tras finalizar su etapa académica en el SENA. La aplicación está disponible para ejecución local. El repositorio se conserva como evidencia académica y técnica. [Informe de retiro](docs/retiro-produccion.md)

## Índice

- [Propósito](#propósito) y [funcionalidades](#funcionalidades)
- [Arquitectura](#arquitectura), [stack tecnológico](#stack-tecnológico) y [producción](#producción)
- [🚀 Instalación](#instalación) y [estructura del repositorio](#estructura-del-repositorio)
- [🧪 Calidad](#calidad) y [Product Backlog](#product-backlog)
- [📚 Documentación](#documentación), [equipo](#equipo), [contribución](#contribución) y [licencia](#licencia)

---

## Propósito

Acadex reúne las entregas, el tiempo de trabajo y el avance de cada estudiante. Los grupos de estudio pueden repartir tareas, adjuntar archivos y consultar quién tiene asignada cada actividad.

## Funcionalidades

| Área | Qué puedes hacer |
| --- | --- |
| Cuenta | Registrarte por correo, iniciar sesión, editar el perfil y recuperar tu contraseña. |
| Tareas y calendario | Crear y editar tareas, organizarlas por categoría y consultar fechas de entrega, estados y prioridades. |
| Cronómetro y estadísticas | Registrar el tiempo de trabajo y consultar la meta semanal, el rendimiento por categoría y los retrasos. |
| Grupos y adjuntos | Crear un grupo o unirte mediante un código. El líder asigna tareas y los integrantes consultan el avance y comparten archivos según sus permisos. |
| Autocompletado desde PDF | Preparar una propuesta de tarea a partir de un PDF cuando hay un proveedor de IA configurado. |
| Acadex Mobile | Registrarte, iniciar sesión y consultar el panel y el perfil desde Android o Expo web. [Guía del cliente móvil](mobile/README.md) |

## Arquitectura

Los clientes web y móvil usan la misma API. FastAPI aplica las reglas de negocio y los permisos. PostgreSQL conserva los datos y Alembic administra los cambios de esquema.

```mermaid
flowchart TD
    Web["Acadex Web · React"] -->|"/api/v1"| API["API · FastAPI"]
    Mobile["Acadex Mobile · Expo"] -->|"/api/v1"| API
    API -->|SQLAlchemy| DB[("PostgreSQL")]
    API --> Storage["Almacenamiento de adjuntos"]
    API --> SMTP["Correo de recuperación"]
    API -.-> IA["Proveedor de IA configurado"]
```

[Componentes y flujo de una petición](docs/arquitectura.md)

## Stack tecnológico

| Capa | Tecnologías |
| --- | --- |
| Web | React, TypeScript, Vite y Redux Toolkit |
| Móvil | React Native, Expo, React Native Web y TypeScript |
| API | Python, FastAPI, Pydantic y SQLAlchemy |
| Datos y migraciones | PostgreSQL y Alembic |
| Desarrollo local | Docker Compose y Mailpit |
| Pruebas e integración continua | pytest, Vitest, Testing Library, Oxlint y GitHub Actions |

## Producción

La siguiente infraestructura se utilizó durante la operación en la nube. El [informe de retiro](docs/retiro-produccion.md) registra el estado final de los servicios y las verificaciones del respaldo.

| Servicio | Plataforma utilizada | Estado al cierre |
| --- | --- | --- |
| Aplicación web | Cloudflare Pages | Proyecto eliminado. |
| API | Render | Backend suspendido, con su configuración conservada. |
| Datos y adjuntos privados | Supabase PostgreSQL y Storage | Proyecto pausado. |
| Correo de recuperación | Gmail SMTP desde Render tras el cambio desde Brevo | Flujo público retirado y contraseña de aplicación de Google revocada. |
| Respaldos | Cloudflare R2 | Respaldo definitivo conservado en almacenamiento privado. |

---

## Instalación

### 1. Clona el repositorio

Usa Git para clonar Acadex desde la carpeta donde guardas tus proyectos.

```sh
git clone https://github.com/brayan11-ga/Acadex.git
cd Acadex
git switch main
```

Usa `main`, la rama predeterminada de entregas, para consultar o ejecutar la revisión integrada más reciente. Para reproducir la revisión etiquetada como `v0.2.0`, sigue las instrucciones de esa etiqueta. Para contribuir, parte de `develop` según la [guía de contribución](CONTRIBUTING.md).

### 2. Elige el entorno local

| Método | Requisitos | Servicios |
| --- | --- | --- |
| [Docker Compose](docs/inicio-docker.md) | Docker con contenedores Linux y Compose 2.24.0 o posterior | PostgreSQL, migraciones, backend, frontend y Mailpit |
| [Inicio manual](docs/inicio-manual.md) | Python 3.14, Node.js 24, Corepack, pnpm 12.11.2 y PostgreSQL 17 | PostgreSQL local y terminales separadas para backend y frontend |

> [!IMPORTANT]
> Usa una base local de desarrollo. Mantén las credenciales del entorno de producción retirado fuera del entorno local.

Las versiones del inicio manual siguen las imágenes del repositorio. CI usa Node.js 22 y Python 3.14. [Versión de pnpm](frontend/package.json) · [Configuración de CI](.github/workflows/ci.yml)

#### Con Docker Compose

Prepara los archivos de entorno y ejecuta estos comandos desde la raíz del repositorio. [Preparación de Docker](docs/inicio-docker.md#1-prepara-el-entorno-local)

```sh
docker compose up --build -d
docker compose ps -a
```

El servicio `migrate` ejecuta `python -m alembic upgrade head` después de que PostgreSQL esté disponible. Compose arranca la API y la interfaz tras completar las migraciones. [Comprobar los servicios](docs/inicio-docker.md#3-comprueba-el-resultado) · [Detener el entorno conservando los datos](docs/inicio-docker.md#4-trabaja-detén-y-vuelve-a-iniciar)

#### Con terminales separadas

Sigue la [guía manual](docs/inicio-manual.md) para crear la base local, copiar las plantillas, instalar dependencias y aplicar Alembic. Después abre una terminal por servicio.

**Backend**. Ejecuta el comando desde `backend/` con `.venv` activado.

```sh
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

**Frontend**. Ejecuta el comando desde `frontend/`.

```sh
corepack pnpm dev --host 127.0.0.1 --port 5173 --strictPort
```

### Archivos de entorno

Cada guía indica qué archivos copiar sin sobrescribir una configuración existente.

| Plantilla | Archivo local | Quién lo lee |
| --- | --- | --- |
| [.env.example](.env.example) | `.env` en la raíz | Docker Compose para la base, los puertos y las variables interpoladas |
| [backend/.env.example](backend/.env.example) | `backend/.env` | API y Alembic. Compose aplica los valores declarados en `environment`. |
| [frontend/.env.example](frontend/.env.example) | `frontend/.env.local` | Vite durante el inicio manual |

La plantilla raíz define `DB_NAME=acadex_dev`. Compose usa `acadex` si falta `.env`. Elige el nombre antes de crear el volumen porque cambiar la variable después no renombra la base. Las variables de la terminal pueden prevalecer sobre los archivos `.env`.

Git ignora los archivos locales de entorno. Mantén los secretos fuera de capturas, logs y PR. Usa solo valores públicos en las variables `VITE_*` porque Vite las incorpora a la aplicación que recibe el navegador.

### Direcciones locales

| Servicio | Dirección con los puertos predeterminados |
| --- | --- |
| Aplicación | <http://localhost:5173/> |
| API y documentación interactiva | <http://localhost:8000/docs> |
| Salud de la API y conexión a la base | <http://localhost:8000/health/ready> |
| PostgreSQL | `127.0.0.1:5433` |
| Mailpit con Docker | <http://localhost:8025/> · SMTP en `127.0.0.1:1025` |

`/health/ready` debe responder `{"status":"ok"}`. La sonda comprueba la conexión y algunas estructuras obligatorias. Para revisar el esquema completo, consulta la [guía de base de datos](database/README.md). Configura `VITE_API_URL` con el origen de la API, como `http://localhost:8000`. El cliente añade `/api/v1`.

### Si algo falla

| Síntoma | Qué revisar |
| --- | --- |
| La API devuelve `503` | Comprueba la conexión a PostgreSQL y el resultado de Alembic. [Docker](docs/inicio-docker.md#si-algo-falla) · [Inicio manual](docs/inicio-manual.md#si-algo-falla) |
| La base no existe o rechaza las credenciales | Compara `DB_NAME`, usuario y puerto con la instancia creada. Las plantillas no modifican volúmenes existentes. |
| El navegador bloquea peticiones por CORS | Añade a `CORS_ORIGINS` el origen exacto del frontend, incluido el puerto, y reinicia la API. |
| Falta `VITE_API_URL` o se repite `/api/v1` | Copia la plantilla del frontend, usa solo el origen de la API y reinicia Vite. |
| Alembic detecta tablas sin historial | Detén la migración y sigue el procedimiento de [adopción de Alembic](docs/DESPLIEGUE_ALEMBIC.md). Usa `stamp` solo si el procedimiento lo indica. |

## Estructura del repositorio

```text
Acadex/
├── .github/           # CI, publicación, respaldo y plantillas
├── backend/           # API, migraciones y pruebas
├── database/          # Esquema y migraciones SQL históricas
├── docs/              # Guías, requisitos y calidad
├── frontend/          # Aplicación web y pruebas
├── mobile/            # Cliente Expo para Android y web
├── tools/             # Smoke, Locust y entrega
└── docker-compose.yml # Entorno de desarrollo
```

---

## Calidad

[![CI de Acadex](https://github.com/brayan11-ga/Acadex/actions/workflows/ci.yml/badge.svg)](https://github.com/brayan11-ga/Acadex/actions/workflows/ci.yml)

Prepara el entorno local e instala las dependencias. Para probar la API, ejecuta el comando desde `backend/` con `.venv` activado y sin habilitar `ACADEX_RUN_POSTGRES_TESTS`.

```sh
python -m pytest test tests -q
```

Para revisar la web, ejecuta estos comandos desde `frontend/`.

```sh
corepack pnpm lint
corepack pnpm build
corepack pnpm test --run
```

La suite de backend anterior omite las pruebas que requieren PostgreSQL aislado. Usa la [guía de calidad y pruebas](docs/calidad-y-pruebas.md) para ejecutarlas en su entorno desechable.

| Documento | Cuándo consultarlo |
| --- | --- |
| [Plan de aseguramiento de calidad](docs/calidad/plan-aseguramiento-calidad.md) | Para definir qué comprobar y quién valida la entrega. |
| [Informe final de verificación](docs/calidad/informe-final-calidad.md) | Para consultar las pruebas de la versión, las mediciones históricas y los pendientes. |
| [Smoke de aceptación](docs/smoke-aceptacion.md) y [rendimiento](docs/rendimiento.md) | Para verificar una instalación o preparar un ensayo de carga. |

## Product Backlog

![Product Backlog de Acadex al 5 de diciembre de 2026. 66 de 93 actividades completadas (70,97 %).](docs/gestion/assets/avance.svg)

[Avance, hitos y pendientes por módulo](docs/gestion/backlog-final.md) · [Tablero de Acadex](https://github.com/users/brayan11-ga/projects/2/views/7)

## Documentación

| Tema | Guías |
| --- | --- |
| Inicio y arquitectura | [Índice](docs/README.md) · [Docker Compose](docs/inicio-docker.md) · [Inicio manual](docs/inicio-manual.md) · [Arquitectura](docs/arquitectura.md) |
| Componentes | [Frontend](frontend/README.md) · [Backend](backend/README.md) · [Base de datos](database/README.md) · [Acadex Mobile](mobile/README.md) |
| Requisitos | [Funcionales](docs/RF/README.md) · [No funcionales](docs/RNF/README.md) · [Matriz de cumplimiento](docs/calidad/matriz-cumplimiento.md) |
| Operación y retiro | [Informe de retiro](docs/retiro-produccion.md) · [Despliegue en la nube](docs/despliegue-nube.md) · [Entrega coordinada](docs/cd-coordinado.md) · [Respaldo y restauración](docs/respaldo-y-restauracion.md) |

---

## Equipo

| Integrante | Rol |
| --- | --- |
| Brayan David García Vera | Líder de proyecto |
| Samuel Molina | Líder técnico |
| Santiago Patiño | QA funcional |
| Juan David Urbano | QA técnico y de datos |

[Responsabilidades del equipo](docs/calidad/plan-aseguramiento-calidad.md#2-responsabilidades)

## Contribución

Consulta la [guía de contribución](CONTRIBUTING.md) para vincular el trabajo a una issue, crear una rama desde `develop` y abrir una propuesta con las comprobaciones realizadas. Revisa los pendientes en el [Product Backlog](docs/gestion/backlog-final.md).

## Licencia

Acadex se distribuye bajo la [licencia MIT](LICENSE).
