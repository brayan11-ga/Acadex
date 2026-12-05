# Despliegue y operación en la nube

Usa esta guía con la versión, la ventana y el responsable aprobados en el [Plan de implantación](plan-implantacion.md#1-información-general-del-proyecto). Mantén el laboratorio y las pruebas aisladas separados de estos servicios.

## Servicios y orígenes

| Ambiente o servicio | Tipo de hosting | Dirección del ambiente | Artefacto y transferencia |
| --- | --- | --- | --- |
| Frontend de producción | Cloudflare Pages con Functions | [Interfaz pública](https://acadex-2r2.pages.dev) | El build Vite genera `dist/`. Pages Functions comprueba el estado de la API. |
| API de producción | Render, servicio gestionado con Docker | [Origen de la API](https://acadex-b3ff.onrender.com) | Imagen Docker. [Flujo de entrega](#orden-de-instalación-y-publicación). |
| Datos y adjuntos de producción | Supabase PostgreSQL y Storage | Bucket privado `acadex-adjuntos` | PostgreSQL conserva los datos y las referencias. Storage conserva los objetos. |
| Respaldo | Cloudflare R2 | Bucket privado `acadex-respaldos`, prefijo `backups/` | GitHub Actions publica el volcado de `public`, los adjuntos y su manifiesto. [Alcance de la copia](respaldo-y-restauracion.md#alcance-y-configuración-vigente). |

### DNS, HTTPS y acceso de red

Pages sirve la interfaz por HTTPS. Render publica el origen HTTPS y enruta al puerto HTTP del proceso. La comprobación desde Render confirmó TLS hasta Supavisor y desde Supavisor hasta PostgreSQL con SSL Enforcement activo. [Evidencia de TLS](DESPLIEGUE_ALEMBIC.md#tls-de-supabase)

Si se incorpora un dominio propio, registra zona, titular, nombre, tipo y destino del registro que exige cada proveedor. Verifica resolución, certificado, redirecciones y la lista de orígenes que la API permite al navegador (CORS) antes de usarlo. Las reglas de publicación y acceso están en [Acceso y custodia de secretos](#acceso-y-custodia-de-secretos). [Dominios en Pages](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Servicios web de Render](https://render.com/docs/web-services#port-binding).

Para reproducir el alta, registra los IDs de despliegue, la rama y los parámetros efectivos de build de Pages, y la fuente, raíz y contexto de la imagen de Render. Documenta el dominio propio, la región y las reglas de red si aplican. [Comprobación de las publicaciones](#comprobar-las-publicaciones).

## Preparar la entrega

El responsable de entrega registra el commit aprobado para ambos servicios, el commit anterior recuperable y la revisión Alembic objetivo. El tag candidato y la ventana de la intervención de `v0.1.0` constan en [#128](https://github.com/brayan11-ga/Acadex/issues/128). Confirma los accesos por rol y los [controles previos](plan-implantacion.md#3-prerrequisitos-y-checklist-previo). Para un ensayo, usa una máquina y datos sintéticos independientes. [Requisitos del ensayo](calidad-y-pruebas.md#requisitos-y-capacidad-del-ensayo)

Antes de una nueva publicación, registra el SHA (identificador del commit) y el ID de despliegue por proveedor. Confirma el artefacto anterior recuperable.

## Orden de instalación y publicación

Esta secuencia sirve para un alta o una actualización autorizada. Los orígenes y el Pre-Deploy vigentes están en [Servicios y orígenes](#servicios-y-orígenes) y [Guía de Alembic](DESPLIEGUE_ALEMBIC.md#aplicar-migraciones-nuevas-en-producción). Las rutas de build de los pasos siguientes son configuraciones compatibles con el repositorio. El operador confirma los ajustes efectivos en los paneles.

1. **Fijar los orígenes y proteger la ventana.** Identifica los dos orígenes HTTPS que se usarán. La interfaz necesita conocer la API durante el build mediante `VITE_API_URL`. A la vez, la API necesita el origen de la interfaz en `CORS_ORIGINS` y lo usa en `FRONTEND_URL` para los enlaces de recuperación. Resuelve la dependencia mutua reservando ambos orígenes antes de publicar. Mantén controlados los automatismos de publicación durante cambios de esquema. **Verificación:** cada valor contiene su origen previsto y `VITE_API_URL` carece del sufijo `/api/v1`.
2. **Preparar Supabase.** El administrador confirma conexión autorizada con TLS, bucket privado y credencial de servidor. Para una base realmente vacía, inicializa el esquema en una sesión controlada desde `backend/` con `python -m alembic upgrade head` y comprueba `python -m alembic current` antes de habilitar Pre-Deploy. Para una base existente con historial, prepara el respaldo y el ensayo de [Guía de Alembic](DESPLIEGUE_ALEMBIC.md#aplicar-migraciones-nuevas-en-producción). Si hay tablas sin historial, sigue [Adopción de una base](DESPLIEGUE_ALEMBIC.md#adopción-de-una-base-sin-historial). **Verificación:** revisión, comprobaciones SQL y permisos corresponden al destino aprobado.
3. **Construir y publicar Render.** Si el servicio construye desde Git, usa el commit aprobado y el runtime Docker. Con raíz en el repositorio, usa Dockerfile `./backend/Dockerfile` y contexto `./backend`. Con raíz en `backend`, usa `./Dockerfile` y contexto `.`. En ensayo puedes construir con `docker build -f backend/Dockerfile -t acadex-backend:ensayo backend`. Configura las variables de [Variables por ambiente](#variables-por-ambiente) y el enrutamiento al puerto efectivo. Conserva `python -m scripts.migrar_bd` como Pre-Deploy y `uvicorn app.main:app --host 0.0.0.0 --port 8000` como `CMD`. **Verificación:** checks del SHA aprobado, revisión inicial y final en los logs, Pre-Deploy completo, servicio `Live` y salud correcta. [Docker en Render](https://render.com/docs/docker) · [Rutas relativas en Render](https://render.com/docs/monorepo-support#root-relative-settings).
4. **Construir y publicar Pages.** Confirma en Pages el repositorio, la rama o revisión aprobada y el modo de publicación. La configuración compatible toma `frontend/` como raíz. Activa el gestor pnpm fijado y configura las variables públicas antes de compilar. En el build de Pages, asegúrate de que la fase de instalación respeta el lockfile o usa una instalación explícita sin duplicar la fase automática. Para reproducir el build en una terminal con Node.js 24, Corepack y los orígenes aprobados:

   ~~~bash
   cd frontend
   export VITE_API_URL='<ORIGEN_HTTPS_API>'
   export VITE_ATTACHMENTS_ENABLED=true
   corepack enable
   pnpm install --frozen-lockfile
   pnpm build
   test -s dist/index.html
   ~~~

   Para esa configuración, `dist` es la salida relativa a `frontend/`. **Verificación:** el build y la publicación corresponden al commit aprobado. Desde el navegador, recarga `/iniciarSesion` y verifica que el cliente llama al origen de API esperado. [Monorepos en Pages](https://developers.cloudflare.com/pages/configuration/monorepos/) · [Configuración de build](https://developers.cloudflare.com/pages/configuration/build-configuration/).

5. **Validar y cerrar la ventana.** Desde un cliente de verificación, ejecuta la [prueba de humo](calidad-y-pruebas.md#prueba-de-humo-y-esquema). Registra versión, orígenes y resultado. Ejecuta los [casos funcionales](plan-implantacion.md#casos-de-aceptación) en el entorno autorizado. Si falla una dependencia, suspende el corte y sigue el [procedimiento de rollback](plan-implantacion.md#5-plan-de-marcha-atrás-rollback).

### Comprobar las publicaciones

GitHub Actions ejecuta las pruebas descritas en [Calidad y pruebas](calidad-y-pruebas.md#qué-ejecuta-ci). El operador confirmó **Auto-Deploy: Off** en Render y la pausa de despliegues automáticos de producción en Pages. Antes de iniciar la API, Render ejecuta el [Pre-Deploy](DESPLIEGUE_ALEMBIC.md#pre-deploy-de-render). Registra el enlace a CI, el SHA, el resultado de Pre-Deploy y el ID de despliegue. [Controles del CD](cd-coordinado.md#bloqueo-previo-al-primer-merge-a-main)

Pages aloja la compilación de Vite. El operador registra el commit, el disparador, el ID del despliegue y la dirección activa.

### Registro de despliegues

| Fecha | Evidencia |
| --- | --- |
| 22/11/2026 · E01 | `345ee08` llegó a `main` por el PR #82. Aprobaron CI de frontend, backend y PostgreSQL aislado. Render quedó `Live`. [PR #82](https://github.com/brayan11-ga/Acadex/pull/82) |
| 02/12/2026 | El operador confirmó `843925cc8864de0f3ada7dd4b31508aed67cdf1a` en Render Live (`dep-dc86l1k0916s73aqq6t0`) y Pages Production (`9640e0e2-47a0-4525-897b-c5fc81996761`). Render registra un despliegue manual a las 13:59:18 COL, de 35,5 s. El operador informó `20261115_01` en Supabase. [PR #114](https://github.com/brayan11-ga/Acadex/pull/114) · [Registro de Supabase](DESPLIEGUE_ALEMBIC.md#estado-informado-de-supabase) |
| 03/12/2026 | El CD publicó `a34067c1b45c471c4ec2e28bd080e2102fc1dbe1` en Render (`dep-dc8r6h3rjlhs73faucl0`) y Pages (`ff8bf53c-8917-440a-8b12-18b69f233780`). Reapertura a las 13:30:24 COL, fin de observación a las 15:30:24 COL y sin rollback. [CD coordinado](https://github.com/brayan11-ga/Acadex/actions/runs/47172468522) · [Liberación preliminar](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0) |

Las capturas de despliegue y del ensayo de mantenimiento están en `Implantacion/Despliegues/` e `Implantacion/Mantenimiento/` del expediente `Acadex-Continuidad-2026-12-02`. Se documentó el aviso en `/panel` y el retorno al panel en Brave. Para atribuir un SHA al Smoke de las 10:20:01 COL, falta cotejar qué versiones servían Pages y Render en ese momento. [Resultados de Smoke](calidad-y-pruebas.md#evidencias-transferidas)

## Variables por ambiente

Compose toma la interpolación de `.env` y configura los servicios. La API y Alembic leen variables del proceso y, si existe, `backend/.env` desde su directorio de trabajo. En modo manual, Vite toma `frontend/.env.local`. Los valores `VITE_*` son públicos y se incorporan al bundle durante el build. [Plantilla Compose](../.env.example) · [Plantilla backend](../backend/.env.example) · [Plantilla frontend](../frontend/.env.example) · [Validación](../backend/app/config/settings.py).

| Variable | ¿Secreto? | Desarrollo | Nube | Si falta o no coincide |
| --- | --- | --- | --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` | No, datos de conexión restringidos | Compose fija host interno `db:5432`. En manual usa los de la instancia local. | Configuración protegida de Render y perfil de Alembic | Sin una variable obligatoria, la configuración del backend falla. Con un destino inválido, readiness y migración fallan. |
| `DB_PASSWORD` | Sí | `.env` local o `backend/.env` en manual | Secreto en Render y canal de migración | La autenticación contra la base falla o se usa el valor local de ejemplo si Compose conserva su sustitución. |
| `APP_ENV`, `DB_SSLMODE`, `DB_SSLROOTCERT` | No | `development`. En el migrador Compose se fija `disable` para la base local. | `production`. `require`, `verify-ca` o `verify-full` según la configuración. CA si el modo la requiere. | El entorno por defecto es desarrollo. Producción rechaza un modo que no exija TLS. Una CA ausente o incorrecta puede impedir la conexión. |
| `SECRET_KEY` | Sí | Genera un valor exclusivo de desarrollo. Compose ofrece un valor de ejemplo. | Secreto de Render, al menos 32 caracteres | La configuración de la API exige este campo. Un valor inválido en producción impide el arranque. |
| `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES` | No | Plantillas: `HS256` y 30 minutos | Configuración de Render y perfil autorizado de migración | Campos obligatorios del backend. Cambios de firma o clave pueden invalidar sesiones. |
| `CORS_ORIGINS`, `FRONTEND_URL` | No | Origen local de la interfaz, por defecto `http://localhost:5173` | Orígenes HTTPS explícitos en Render. Usa el frontend aprobado para enlaces de recuperación. | Sin ajuste se conservan los defaults locales. Origen incorrecto bloquea el navegador. Con recuperación activa, producción exige `FRONTEND_URL` HTTPS. |
| `VITE_API_URL` | No | `.env` para Compose o `frontend/.env.local` en manual | Origen público de la API para el build de Pages y para Pages Functions | El cliente falla al inicializar si falta en el build. Pages Functions muestra indisponibilidad si no puede consultar el origen configurado. Una ruta añadida puede duplicar `/api/v1`. |
| `VITE_ATTACHMENTS_ENABLED` | No | `frontend/.env.local` para Vite manual. El Compose versionado pasa `VITE_API_URL` al frontend. | `true` en el build cuando la API ofrece adjuntos | La interfaz de adjuntos se oculta salvo que el valor sea `true`. |
| `ATTACHMENTS_ENABLED`, `ATTACHMENTS_STORAGE_BACKEND` | No | `false` y `local` para el arranque básico | `true` y `supabase` con `APP_ENV=production` | Producción rechaza el arranque si la combinación es incorrecta. |
| `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET` | No | Solo al probar Storage en un ambiente autorizado | Origen HTTPS del proyecto y bucket privado `acadex-adjuntos` en Render | Producción valida la forma del origen. Un bucket erróneo o público falla en readiness. |
| `SUPABASE_SECRET_KEY` o `SUPABASE_SERVICE_ROLE_KEY` | Sí | Solo para un ensayo con Storage aislado | Solo en backend de Render | Producción requiere una de estas claves para adjuntos. |
| `PASSWORD_RESET_ENABLED`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_STARTTLS`, `MAIL_FROM` | No | Mailpit en Compose. Desactiva la recuperación si el ensayo manual carece de SMTP. | Gmail SMTP con STARTTLS en Render. [Correo de producción](#correo-de-recuperación-en-producción) | La función queda desactivada por defecto en el código. Con ella activa, producción exige host, remitente y STARTTLS. |
| `SMTP_USERNAME`, `SMTP_PASSWORD` | Contraseña sí | Vacíos para Mailpit | Autenticación de Gmail con contraseña de aplicación en Render | Cuando se usa autenticación SMTP con recuperación activa, deben configurarse juntos. |
| `GEMINI_API_KEY`, `GROQ_API_KEY` | Sí | Vacías en el entorno básico | Secretos de Render si se usan esas integraciones | Las funciones que dependen de la clave quedan indisponibles. |
| `GROQ_MODEL`, `GEMINI_USER_DAILY_LIMIT`, `GEMINI_GLOBAL_DAILY_LIMIT` | No | Defaults de la aplicación o valores de ensayo | Configuración de Render si se requiere ajustar la integración | Se aplican los defaults y validaciones del backend. |
| `ACADEX_DB_PORT`, `ACADEX_API_PORT`, `ACADEX_FRONTEND_PORT`, `ACADEX_MAILPIT_UI_PORT`, `ACADEX_MAILPIT_SMTP_PORT` | No | `.env` raíz | No aplican a servicios gestionados | Compose aplica sus puertos publicados por defecto. |

El workflow de copia lee `SUPABASE_DB_URL`, `R2_ACCOUNT_ID`, `R2_BUCKET`, `R2_ACCESS_KEY_ID` y `R2_SECRET_ACCESS_KEY` desde GitHub Actions Secrets. Usa los nombres del workflow y conserva los valores en su almacén protegido. [Configuración del respaldo](../.github/workflows/backup.yml).

## Correo de recuperación en producción

El 5 de diciembre de 2026 a las **08:46 COL**, el responsable de la prueba confirmó que la recuperación de contraseña funcionó en producción después de sustituir Brevo por Gmail SMTP. El cambio se aplicó en la configuración del backend de Render, con STARTTLS y autenticación mediante contraseña de aplicación. El cambio reutilizó el servicio SMTP existente y se realizó sin cambios de código. [Seguimiento #166](https://github.com/brayan11-ga/Acadex/issues/166) · [Servicio de correo](../backend/app/services/email_service.py)

Para esta modalidad, Gmail documenta el servidor `smtp.gmail.com` y el puerto `587` con STARTTLS. La configuración usa las variables SMTP existentes en Render. Mailpit sigue siendo el servidor de ensayo en Compose. [Configuración SMTP de Gmail](https://support.google.com/mail/answer/7104828) · [Correo local](inicio-docker.md)

### Evidencia para el cierre de #166

| Criterio | Resultado acreditado |
| --- | --- |
| Recepción y cambio de contraseña | El responsable confirmó que el flujo funcionó en producción a las 08:46 COL. Mailpit también acreditó recepción del enlace, cambio e inicio de sesión. |
| Caducidad y rechazo de segundo uso | El ensayo aislado rechazó enlaces vencidos y reutilizados. La interfaz ofrece solicitar otro. |
| Fallo de envío | La regresión simula un fallo SMTP y comprueba que el enlace se invalida y que la respuesta pública conserva el mismo mensaje. |
| Cuenta y correo de ensayo autorizados, revisión y tiempos | La confirmación registra la hora del resultado y lo sitúa en el corte del PR #184 (`9b662d7`). Queda documentar que se usaron una cuenta y un correo de ensayo autorizados, los tiempos por paso y la revisión exacta del backend activo. |

La repetición aislada de las suites de recuperación y correo aprobó 10 pruebas y 2 subpruebas. La issue sigue abierta en `In review / QA` para completar el registro operativo. [Pruebas de recuperación](../backend/tests/test_recuperacion_contrasena.py) · [Pruebas de correo](../backend/tests/test_email_service.py) · [Registro de verificación de #166](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393)

## Seguridad, usuarios y permisos

| Capa y rol | Acceso y permisos | Estado |
| --- | --- | --- |
| Usuario Acadex | Sesión con JWT Bearer y acceso a operaciones de su cuenta y sus tareas conforme a las reglas de API | Implementado en el código |
| Integrante y líder de grupo | El integrante ve asignaciones autorizadas. Las operaciones restringidas verifican el liderazgo de ese grupo. La dependencia de autorización contempla al administrador. | Implementado en el código |
| Administrador Acadex | Operaciones administrativas detrás de `es_admin`. En desarrollo se puede crear o promover con `docker compose exec -it backend python -m scripts.crear_admin`. | Script interactivo y control de API versionados |
| Operador del host o plataforma | Acceso individual a Docker local o a los paneles por función. Para los servicios gestionados, administra despliegues y acceso por panel. | Accesos efectivos por registrar |
| Rol PostgreSQL de conexión de Render | Propietario de las 19 tablas verificadas. | Comprobado por consulta al catálogo el 22 de noviembre. |
| Rol PostgreSQL de migración | El Pre-Deploy usa el motor compartido de la API y la configuración `DB_*` del servicio. | Comprobada la ejecución sobre `head`. Falta probar permisos para una revisión con DDL pendiente. |
| Rol PostgreSQL de respaldo | El workflow accede con una conexión protegida y pudo exportar `public`. | Ejecución manual comprobada. Falta verificar el alcance exacto de sus permisos y restringir escritura si procede. |
| Roles Supabase `anon` y `authenticated` | Sin privilegio de superusuario y sin atributo `BYPASSRLS`. | Comprobado por consulta al catálogo el 22 de noviembre. |

**E04 · 22/11/2026.** El catálogo mostró RLS activo en las 19 tablas consultadas, sin políticas registradas ni `FORCE ROW LEVEL SECURITY`. Los roles `anon` y `authenticated` carecían de superusuario y de `BYPASSRLS`. Verifica los permisos efectivos de cada rol para la próxima entrega. [Seguridad por filas en PostgreSQL](https://www.postgresql.org/docs/17/ddl-rowsecurity.html)

Al iniciar sesión, la API entrega un token firmado (JWT). El frontend lo conserva en `localStorage` y lo adjunta como `Authorization: Bearer`. La API verifica el algoritmo, la firma, la identidad y los permisos. En ensayo, comprueba que un usuario común recibe rechazo en operaciones administrativas y de liderazgo ajenas. **Recomendación:** evaluar la separación del rol de aplicación y el de migración. Probar con los roles previstos el acceso a tablas, secuencias, historial y DDL antes de cambiar permisos. [Autenticación y autorización](../backend/app/dependencies/auth.py) · [JWT](../backend/app/core/security.py) · [Cliente HTTP](../frontend/src/services/api.ts) · [Alta de administrador](../database/README.md#crear-o-promover-un-administrador).

### Acceso y custodia de secretos

Compose publica los puertos de desarrollo en loopback. En la nube, usa los orígenes HTTPS aprobados y orígenes CORS específicos. Mantén `acadex-adjuntos` privado y sirve los adjuntos mediante la API autorizada. Registra las restricciones de red y verifica los permisos efectivos con cada rol. [Compose](../docker-compose.yml) · [Acceso a Storage](https://supabase.com/docs/guides/storage/security/access-control).

| Secreto | Custodia y lectores por rol | Rotación propuesta |
| --- | --- | --- |
| `DB_PASSWORD` | Configuración protegida de Render para API y Pre-Deploy. Las sesiones de ensayo usan credenciales propias. | Actualiza el consumidor, verifica la conexión y revoca la credencial anterior. |
| `SECRET_KEY` | Exclusiva del backend. Acceso del responsable de autenticación y del operador durante cambios. | Acordar ventana por invalidación de tokens y comprobar nuevo inicio de sesión. |
| Clave privada de Supabase Storage | Solo backend de Render. Administrador de datos y operador de plataforma. | Cambiar clave, verificar bucket y API, retirar la anterior. |
| `SMTP_PASSWORD` y claves de IA | Solo en el backend donde esté activa la integración. | Rotar por servicio y probar la integración en ensayo. |
| Conexión de respaldo y credenciales de R2 | GitHub Actions Secrets para el workflow. Acceso de lectura al equipo de restauración por un canal protegido. | Rotar o revocar al cambiar responsables y verificar acceso de recuperación. |

Genera valores distintos por ambiente. Mantén archivos privados, secretos y tokens fuera de Git, del navegador y de registros compartidos. Los Dockerfiles se construyen con las exclusiones de sus contextos. [Exclusiones backend](../backend/.dockerignore) · [Exclusiones frontend](../frontend/.dockerignore).

## Costos de referencia y ventana

Para estimar el costo de la entrega, el administrador registra los planes activos y el consumo previsto. La evidencia del 22 de noviembre no incluye facturación ni dimensionamiento.

| Componente | Consumo que se debe estimar | Fuente |
| --- | --- | --- |
| Cloudflare Pages | Límites de build y publicación del frontend. | [Límites](https://developers.cloudflare.com/pages/platform/limits/) |
| Render | Instancia Docker y consumo de compilación. | [Hosting Docker de Render](https://render.com/hosting/docker) |
| Supabase | Cómputo, base de datos, Storage y transferencia. | [Precios de Supabase](https://supabase.com/pricing) |
| Cloudflare R2 | Almacenamiento con retención de 30 días y operaciones de copia y lectura. | [Precios de R2](https://developers.cloudflare.com/r2/pricing/) |

| Fase | Responsable | Tiempo que se registra en el ensayo |
| --- | --- | --- |
| Preparación y respaldo | Operador de plataforma y administrador de datos | Inicio, fin y tiempo de generar y recuperar la instantánea |
| Migración y publicación | Administrador de datos y operador de plataforma | Congelación de escrituras, revisión, despliegues y espera de salud |
| Verificación y cierre | Equipo de aceptación | Humo, revisión de permisos y decisión de activar o revertir |

## Operación, soporte y capacitación

### Rollback de software

1. Identifica el SHA y el ID de cada artefacto anterior que siga disponible. Comprueba la compatibilidad de API e interfaz con el esquema aplicado y con las sondas configuradas.
2. En Render, selecciona un despliegue exitoso en **Deploys → Rollback**. Comprueba variables, grupos de entorno, salud y estado del despliegue automático, que se desactiva al revertir desde el panel. El DDL aplicado permanece en PostgreSQL. [Rollback de Render](https://render.com/docs/rollbacks)
3. En Pages, elige un despliegue anterior de producción en **Deployments → Rollback to this deployment**. Comprueba una ruta interna, el origen de la API y una petición de navegador. [Rollback de Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/)
4. Antes de reabrir, verifica GET y HEAD y los flujos accesibles desde el entorno autorizado. Al reabrir, comprueba el acceso público, sesión y tareas. Si hay daño de datos, aplica el procedimiento autorizado para recuperar PostgreSQL y adjuntos. [Marcha atrás](plan-implantacion.md#5-plan-de-marcha-atrás-rollback) · [Recuperación de datos](respaldo-y-restauracion.md#restaurar-y-verificar)

| Ensayo en Docker del 02/12/2026 | Resultado local | Hasta `healthy` / fin de HTTP |
| --- | --- | --- |
| `b79c2e5` a `1b452b9` | API y frontend. GET 200, HEAD 405 en ambas versiones y flujo básico aprobado. | 3,039 s / 3,482 s |
| `843925c` a `b79c2e5` | API. GET 200 y flujo básico aprobado. HEAD pasó de 200 a 405 en ambas sondas. | 2,130 s / 2,581 s |

Se mantuvo PostgreSQL 17.11 en `20261115_01` y coincidieron las huellas de esquema, usuarios, consentimientos y tareas antes de las escrituras de prueba. Se usaron imágenes ya construidas y datos sintéticos, con adjuntos deshabilitados. Quedan pendientes el ensayo de retorno en Render y Pages, y la comprobación de navegador y adjuntos durante la reversión. Registro completo en `Implantacion/Rollback-Docker/ensayo.md` del expediente de continuidad.

### Verificación previa del retorno

El destino previsto es `843925cc8864de0f3ada7dd4b31508aed67cdf1a`. El 02/12/2026, `develop` apuntaba a `c732cbc90d830badc5cba1dcdf9ee47dd3cd2010`, con el CD integrado. Los árboles de `backend/`, `frontend/` y `database/` son idénticos entre ambas revisiones, incluidas las migraciones. Rollback-Docker ya verificó `843925c` con PostgreSQL en `20261115_01`, 19 tablas y las sondas GET y HEAD. Si cambia la revisión candidata, revisa de nuevo el esquema y el destino de retorno. [Commit de retorno](https://github.com/brayan11-ga/Acadex/commit/843925cc8864de0f3ada7dd4b31508aed67cdf1a) · [CD integrado](https://github.com/brayan11-ga/Acadex/pull/126)

| Control | Evidencia del 02/12/2026 |
| --- | --- |
| Render | El operador confirmó `dep-dc86l1k0916s73aqq6t0` como `Live` sobre `843925c`. Confirmó rama `main`, raíz `backend/`, Dockerfile de backend, **Auto-Deploy: Off**, `/health/live` y Pre-Deploy `python -m scripts.migrar_bd`. Maintenance Mode está desactivado y conserva la [URL personalizada](https://acadex-2r2.pages.dev/maintenance/). |
| Cloudflare Pages | El operador confirmó `9640e0e2-47a0-4525-897b-c5fc81996761` como publicación vigente de producción sobre `843925c`, la pausa de despliegues automáticos de producción y `VITE_API_URL=https://acadex-b3ff.onrender.com`. El check de GitHub identifica el mismo artefacto. El HTML público coincidió con el de su URL por SHA-256. [URL del artefacto](https://9640e0e2.acadex-2r2.pages.dev) · [Check del commit](https://api.github.com/repos/brayan11-ga/Acadex/commits/843925cc8864de0f3ada7dd4b31508aed67cdf1a/check-runs) |
| DNS, TLS y sondas | A las 22:04 COL ambos orígenes resolvieron y respondieron por HTTPS con validación TLS. Render devolvió 200 con `ok` para GET en `/health/live` y `/health/ready`, y 200 sin cuerpo para HEAD en ambas. Pages devolvió 200 con `operational` para GET en `/_service/status` y 200 sin cuerpo para HEAD. |
| CORS y Supabase | El preflight de `POST /api/v1/usuarios/login` devolvió 200 y habilitó `POST` para el origen de Pages. El operador confirmó `20261115_01`, `acadex-adjuntos` privado y TLS en ambos tramos tras activar SSL Enforcement antes de la ventana prevista. Readiness público devolvió 200. [Resultados de TLS](DESPLIEGUE_ALEMBIC.md#tls-de-supabase) · [Restauración verificada](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) |

La auditoría por GET de las API reales confirmó el SHA, ambos IDs y las pausas nativas de producción. Revisó 20 despliegues de Render y 21 de Pages y no detectó ninguno en curso. Antes de liberar a `main`, confirma que se mantienen estas condiciones y registra el resultado en la issue de intervención. [Resultado de la validación GET](cd-coordinado.md#validar-sin-desplegar) · [Inventario de automatismos](cd-coordinado.md#automatismos-de-publicación)

### Monitoreo

Cloudflare Pages y UptimeRobot aportan comprobaciones independientes. En Pages, verifica la interfaz y la respuesta de `/_service/status` tras la reapertura. UptimeRobot vigila la interfaz, `/health/live` y `/health/ready`. GET devuelve el cuerpo de estado y HEAD responde sin cuerpo. En Render, el operador confirma la ruta efectiva de su propia sonda. Para evaluar la disponibilidad mínima del 99 %, usa el historial de UptimeRobot del periodo acordado. [Criterios de cierre](plan-implantacion.md#6-criterios-de-aceptación-y-cierre-de-la-implantación)

El 02/12 el operador informó los tres monitores `Up` con intervalo de 5 minutos. Informó 100 % y 433 ms para Frontend, 43,149 % y 76 ms para Backend, y 43,775 % y 466 ms para Readiness, sin especificar el periodo de esas cifras. Las capturas conservan otras ventanas de medición. Los incidentes de Backend (8 h 24 min 19 s) y Readiness (8 h 23 min 44 s) registraron HTTP 405 con HEAD y aparecen resueltos tras los PR [#113](https://github.com/brayan11-ga/Acadex/pull/113) y [#114](https://github.com/brayan11-ga/Acadex/pull/114). El 405 acredita el rechazo del método durante el incidente. Para evaluar la disponibilidad real y [RNF-009](RNF/RNF-009.md), recupera el historial del periodo acordado. Falta el detalle de latencia e incidentes de Frontend. Las capturas y sus ventanas están indexadas en `INDICE-EVIDENCIAS.md`, sección **Monitoreo de UptimeRobot**.

| Control | Señal | Acción |
| --- | --- | --- |
| Salud externa | HTTPS de Pages, `/health/live` y `/health/ready` de API | Registra línea base, umbral, canal y evidencia de una alerta de prueba. |
| Operación | Errores de aplicación, latencia y fallo de build | Correlaciona versión y hora con logs de proveedor sin volcar secretos. |
| Recuperación | Antigüedad de la última copia verificable y resultado del ensayo | Abre incidente si se supera el RPO aprobado o se pierde la capacidad de restaurar. |

### Medición de errores HTTP

DevOps registra la hora real de reapertura al tráfico público como T0. En el servicio de producción de la API en Render, abre **Metrics**, busca **Network Metrics** y selecciona **Total Requests** con **Group by Status code**. Usa el intervalo desde T0 hasta justo antes de T0 + 2 h. El total incluye todas las peticiones de la API pública registradas en ese intervalo. Cloudflare Pages y UptimeRobot conservan sus resultados por separado. [Métricas HTTP de Render](https://render.com/docs/service-metrics#request-volume)

Suma al numerador todos los `5xx` y los `4xx` que los logs y el comportamiento esperado de la ruta confirmen como fallos. Un `401` por falta de credenciales cuenta en el total de peticiones. Un `405` en un HEAD que la sonda debe admitir cuenta también como error. Calcula `100 × errores inesperados / total de peticiones`. El criterio exige menos del 1 %. Si el total es cero o la ventana está incompleta, deja el criterio pendiente.

Registra el servicio, el SHA y el ID del despliegue, los límites de la ventana con zona horaria, el conteo por código, el total, los errores inesperados y el porcentaje. Adjunta la captura de la gráfica con el rango visible y la evidencia depurada que justifique la clasificación de los `4xx` inesperados.

El operador confirmó **595 peticiones en 12 horas** y **65 respuestas HTTP 200 en la última hora**, sin errores observados en esa última ventana. Es evidencia preliminar del panel. La aceptación queda pendiente de medir las dos horas completas desde el T0 de la candidata.

### Calendario propuesto

| Cuándo | Tarea | Responsable y evidencia |
| --- | --- | --- |
| Diario y antes de migrar | Revisar la ejecución de respaldo, el último paquete completo en `backups/` y la salud. | Operador de respaldo y soporte. Enlace de ejecución, prefijo con `_SUCCESS` y resultado de salud. |
| Tras cada entrega | Revisar logs, esquema y tasa de errores | Operador de plataforma. Commit, enlaces, humo y decisión de cierre. |
| Mensual | Ensayar recuperación aislada y revisar dependencias | Administrador de datos y desarrollo. Huellas, tiempo vs RTO e inventario de cambios. |
| Trimestral y al cambiar responsables | Revisar accesos, secretos y contactos | Operador y responsable de seguridad. Accesos revisados, revocaciones y prueba de continuidad. |

### Soporte y respuesta

| Nivel | Atiende | Ruta de escalamiento |
| --- | --- | --- |
| N0 | Persona usuaria | Consulta [Inicio y diagnóstico](../README.md#si-algo-falla) y la guía del ambiente. |
| N1 | Soporte | Registra versión, impacto, reproducción, hora y evidencia depurada. Usa las [plantillas de incidencias](../.github/ISSUE_TEMPLATE). |
| N2 | Plataforma o datos | Comprueba salud, dependencias, logs, conectividad y opciones de recuperación. |
| N3 | Desarrollo | Reproduce en un entorno aislado, corrige y prepara una entrega revisable. [Flujo de contribución](../CONTRIBUTING.md#5-haz-cambios-pequeños-y-compruébalos). |

| Incidente | Guía operativa |
| --- | --- |
| `/health/live` falla | Identifica la entrega del backend, revisa estado, puerto y arranque. Si el artefacto falla, aplica [Rollback](plan-implantacion.md#5-plan-de-marcha-atrás-rollback). |
| `/health/ready` devuelve 503 | Distingue conexión, objetos faltantes y Storage en respuesta y logs. Comprueba identidad, revisión y permisos. Detén el corte si el esquema no coincide. |
| El navegador no llega a la API | Comprueba origen del bundle, permisos CORS y ruta interna. Corrige el origen autorizado y recompila la interfaz si cambió su variable de build. |
| Copia ausente o huellas distintas | Conserva origen y evidencia. Suspende corte, verifica el ID y repite [la restauración](respaldo-y-restauracion.md#restaurar-y-verificar) en una base vacía. |

El [plan de implantación](plan-implantacion.md#2-roles-y-responsables) identifica al responsable de soporte propuesto para la entrega. El equipo debe ratificarlo y confirmar horario de atención, canal de incidentes y tiempos de respuesta y resolución por severidad.

### Capacitación y ayudas

| Público | Práctica propuesta | Evidencia |
| --- | --- | --- |
| Personas usuarias | Registrar cuenta sintética, iniciar sesión, crear tarea y revisar asignaciones en el ambiente de ensayo. | Lista de tareas completadas y preguntas. [Requisitos funcionales](RF/README.md). |
| Líderes y administración Acadex | Crear grupo y asignar tarea. Validar acceso del líder y rechazo del integrante sin privilegios. | Casos A03 y A04 de [Casos funcionales](calidad-y-pruebas.md#casos-funcionales-de-aceptación). |
| Soporte y operación | Resolver un fallo simulado de origen CORS o readiness, verificar esquema y hacer una restauración aislada. | Registro de diagnóstico y restauración. [Inicio Docker](inicio-docker.md) · [Calidad y pruebas](calidad-y-pruebas.md). |
