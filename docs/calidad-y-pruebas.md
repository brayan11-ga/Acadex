# Calidad y pruebas

Esta guía reúne los comandos de [package.json](../frontend/package.json), [CI](../.github/workflows/ci.yml) y los archivos Compose. Indica qué se ejecuta, no certifica resultados de una máquina concreta.

## Requisitos y capacidad del ensayo

| Recurso | Mínimo comprobable antes de instalar | Recomendado para el ensayo |
| --- | --- | --- |
| Sistema y herramientas | Git, Docker con contenedores Linux y Compose ≥ 2.24.0 para `env_file.required` | Host limpio e independiente. Registra SO, arquitectura y versiones. |
| CPU y RAM | Dimensionamiento sin umbral validado | Mide reposo y pico por servicio durante build, uso concurrente y restauración. Añade margen según el pico observado. |
| Disco e I/O | Espacio para imágenes, volumen `pgdata`, volcado y restauración de prueba | Medio separado para copias. Mide espacio máximo y tiempo de restauración antes de fijar el mínimo. |
| Red | Acceso saliente al repositorio, registros e índices de dependencias. Puertos locales libres según [Servicios y dependencias](#servicios-y-dependencias). | HTTPS para los orígenes públicos y TLS para PostgreSQL remoto. Valida DNS, conectividad y capacidad de transferencia en la ventana. |
| Herramientas de copia | Cliente PostgreSQL compatible con el origen y destino. AWS CLI si se descarga de R2 por S3. | Para reproducir la comparación histórica del esquema, usa PostgreSQL 17.11. Verifica el acceso de lectura y el espacio antes del ensayo. |

En el host Linux, reúne evidencia previa sin arrancar servicios.

~~~bash
uname -srm
git --version
docker version
docker compose version
nproc
free -h
df -h .
~~~

Registra fecha, host por función, CPU, RAM, disco y salida de cada comando. Tras el arranque, usa `docker compose stats --no-stream` para registrar el consumo y los picos del ensayo. [Inicio con Docker](inicio-docker.md) · [Inicio manual](inicio-manual.md).

### Inventario técnico

| Componente | Función | Versión o referencia | Costo de operación |
| --- | --- | --- | --- |
| Linux en contenedores | Entorno de ejecución local y de la imagen de la API | Python `3.14.8-slim` para backend. Node.js `24-alpine` para el servidor Vite de desarrollo. | Recursos de la máquina local o plan del proveedor |
| React, TypeScript, Vite y pnpm | Interfaz y compilación | React `^19.2.8`, TypeScript `~6.0.2`, Vite `^8.2.0` y pnpm `12.11.2`. CI usa Node.js 22. | Hosting de la interfaz y consumo de CI |
| FastAPI, Uvicorn, SQLAlchemy y Alembic | API, acceso a datos y esquema | `0.136.3`, `0.48.0`, `2.0.52` y `1.16.5`, respectivamente | Cómputo de la API |
| PostgreSQL | Persistencia | `17.11` en Compose y en Supabase al 22 de noviembre de 2026. | Almacenamiento, cómputo y copias |
| Mailpit | Correo local | `v1.31.4` en Compose | Recursos locales |

Usa un host Linux o una máquina con Docker compatible con contenedores Linux. En la nube se contratan servicios gestionados. La distribución del host, su ciclo de soporte y la topología física quedan a cargo del proveedor. Las imágenes del repositorio fijan los runtimes. Acadex se distribuye con licencia MIT. [Dockerfile backend](../backend/Dockerfile) · [Dockerfile frontend](../frontend/Dockerfile) · [Dependencias Python](../backend/requirements.txt) · [Frontend](../frontend/package.json) · [CI](../.github/workflows/ci.yml) · [Licencia del proyecto](../LICENSE).

## 1. Pruebas con instalación manual

Prepara las dependencias y variables con [Inicio manual](inicio-manual.md). Para frontend, desde `frontend/`:

```sh
corepack pnpm lint
corepack pnpm build
corepack pnpm test --run
```

Para backend, desde `backend/`, con `.venv` activo y configuración local:

```sh
python -m pytest test tests -q
```

No habilites `ACADEX_RUN_POSTGRES_TESTS` en esta terminal. Sin ese opt-in, las pruebas que requieren PostgreSQL quedan omitidas. Esto coincide con el trabajo de CI «Backend sin PostgreSQL»; no demuestra que las migraciones o consultas reales funcionen.

## 2. Frontend dentro de Docker

Con el stack de desarrollo iniciado, desde la raíz:

```sh
docker compose exec -T frontend pnpm lint
docker compose exec -T frontend pnpm build
docker compose exec -T frontend pnpm test --run
```

## 3. Backend y PostgreSQL en el entorno aislado

Desde la raíz, ejecuta esta secuencia **un comando a la vez**:

```sh
# Suite backend/tests sin habilitar sus pruebas PostgreSQL.
docker compose -f tools/compose/docker-compose.test.yml run --build --rm -e ACADEX_RUN_POSTGRES_TESTS=0 api-tests python -m pytest tests -q

# Suite backend/test de API con PostgreSQL.
docker compose -f tools/compose/docker-compose.test.yml run --build --rm api-tests

# Integración PostgreSQL en un proceso separado.
docker compose -f tools/compose/docker-compose.test.yml run --build --rm integration

# Retira contenedores y red de pruebas al terminar, incluso si una suite falló.
docker compose -f tools/compose/docker-compose.test.yml down
```

Este Compose crea `acadex_test`, aplica Alembic y usa almacenamiento `tmpfs`, una red interna y un marcador exclusivo de los runners. No publica PostgreSQL ni comparte `pgdata` con desarrollo. Incluso el primer comando puede iniciar la base y `migrate` por las dependencias del servicio: no es una comprobación sin operaciones de base de datos.

No mezcles `backend/test/` e integración PostgreSQL en un mismo proceso ni lances esas suites en paralelo sobre este proyecto de pruebas. La colección de pruebas API puede importar la aplicación y su sesión global antes de preparar el destino de integración.

Para comprobar que un segundo `upgrade head` no aplica cambios, antes de `down` puedes ejecutar:

```sh
docker compose -f tools/compose/docker-compose.test.yml run --rm migrate
```

No uses estas pruebas contra Supabase, el Compose habitual o una base compartida. La [guía de datos](../database/README.md#guardas-del-entorno-de-pruebas) explica las barreras y las variables de personalización.

La prueba unitaria de las guardas no necesita PostgreSQL. Con el backend de desarrollo iniciado, desde la raíz:

```sh
docker compose exec -T backend python -m pytest tests/test_postgres_safety.py -q
```

## 4. Comprobar el arranque desde un clon limpio

Esta comprobación crea una base de desarrollo nueva y sí aplica migraciones.
Úsala cuando necesites verificar las instrucciones de instalación:

1. Clona en una carpeta nueva y selecciona el commit aprobado. No copies los archivos de entorno ni los datos de otro ambiente.

   ~~~bash
   git clone https://github.com/brayan11-ga/Acadex.git acadex-ensayo
   cd acadex-ensayo
   git switch --detach '<COMMIT_APROBADO>'
   git rev-parse HEAD
   ~~~

   Confirma el hash y los [requisitos del ensayo](#requisitos-y-capacidad-del-ensayo).
2. Sigue [Inicio con Docker](inicio-docker.md) para preparar las plantillas.
   Si mantienes otro entorno activo, elige puertos libres con las variables
   `ACADEX_*_PORT` y ajusta también las URLs indicadas en esa guía.
3. Usa un nombre de proyecto Compose nuevo. En PowerShell, desde la raíz del
   clon, puedes generar uno así:

   ```powershell
   $acadexPrueba = "acadex-prueba-$([guid]::NewGuid().ToString('N').Substring(0,8))"
   docker compose -p $acadexPrueba up --build -d
   docker compose -p $acadexPrueba ps -a
   docker compose -p $acadexPrueba logs migrate
   ```

   En Bash puedes usar un nombre nuevo explícito.

   ~~~bash
   PROYECTO='<NOMBRE_NUEVO_DEL_ENSAYO>'
   docker compose -p "$PROYECTO" up --build -d
   docker compose -p "$PROYECTO" ps -a
   docker compose -p "$PROYECTO" logs migrate
   ~~~

4. Espera a que `db`, `backend` y `frontend` estén saludables, `migrate` figure como `Exited (0)` y Mailpit siga en ejecución. Si un servicio falla, revisa sus logs antes de continuar. Comprueba PostgreSQL y los objetos de esquema desde la raíz del clon. En Bash:

   ~~~bash
   docker compose -p "$PROYECTO" exec -T db sh -c \
     'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
   docker compose -p "$PROYECTO" exec -T db sh -c \
     'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /database/verify_schema.sql'
   ~~~

   Todas las columnas del catálogo deben devolver `t`. Aplica la [prueba de humo](#prueba-de-humo-y-esquema). Desde la interfaz registra una cuenta sintética, inicia sesión y crea una tarea.
5. Detén y reanuda el mismo proyecto. En PowerShell usa `docker compose -p $acadexPrueba stop` y `docker compose -p $acadexPrueba start`. En Bash, usa el mismo nombre que al iniciar.

   ~~~bash
   docker compose -p "$PROYECTO" stop
   docker compose -p "$PROYECTO" start
   ~~~

   Espera a que los servicios estén sanos y comprueba que la tarea persiste.
6. Retira los contenedores conservando el volumen. Ejecuta `docker compose -p $acadexPrueba down` en PowerShell o `docker compose -p "$PROYECTO" down` en Bash. Si decides eliminar también los datos desechables, verifica el nombre del proyecto antes de añadir `--volumes --remove-orphans`.

Usa siempre el mismo nombre con `-p` en los comandos del ensayo, incluidos logs, comprobaciones y limpieza. El nombre separa contenedores y volumen del entorno habitual. Usa puertos distintos si ambos entornos quedan activos.

## Servicios y dependencias

| Servicio | Dependencia y verificación | Reinicio y logs |
| --- | --- | --- |
| Compose `db` | `pg_isready`. PostgreSQL interno `5432`, publicado en loopback `5433` por defecto. | Consulta `docker compose logs db`. |
| Compose `migrate` | Espera a `db` saludable, aplica `python -m alembic upgrade head` y termina con código 0. | Tarea de una sola ejecución por arranque de la secuencia. Conserva sus logs del ensayo. |
| Compose `backend` | Espera migración exitosa y Mailpit iniciado. `/health/ready` en `8000`. | Revisa logs de Uvicorn. |
| Compose `frontend` y `mailpit` | Vite verifica respuesta en `5173`. Mailpit publica interfaz `8025` y SMTP `1025`. | Consulta logs por servicio. |
| Cloudflare Pages | Carga HTTPS y navegación al frontend. | Consulta logs de build y el artefacto de Pages. |
| Render | CI aprobada y Pre-Deploy verificado antes del arranque de Uvicorn. | Revisa `Pre-deploy complete!`, estado `Live` y salud de la API. La ruta configurada como check en Render sigue por confirmar. |

Compose carece de política explícita de reinicio y rotación de logs por servicio. Render puede usar un check HTTP si el operador lo configura. [Compose](../docker-compose.yml) · [Chequeos de Render](https://render.com/docs/health-checks).

## Prueba de humo y esquema

Desde una terminal de verificación, sustituye los orígenes por los valores del ambiente de ensayo o del despliegue aprobado. Para Compose con puertos predeterminados usa `http://localhost:5173` y `http://localhost:8000`. En el laboratorio usa las direcciones de su ficha de red.

~~~bash
FRONTEND='<ORIGEN_FRONTEND>'
API='<ORIGEN_API>'
curl -fsS -o /dev/null -w 'HTTP %{http_code}\n' "$FRONTEND/"
curl -fsS -o /dev/null -w 'HTTP %{http_code}\n' "$FRONTEND/iniciarSesion"
curl -fsS "$API/health/live"
curl -fsS "$API/health/ready"
curl -fsSi -X OPTIONS "$API/api/v1" \
  -H "Origin: $FRONTEND" -H 'Access-Control-Request-Method: GET' \
  -H 'Access-Control-Request-Headers: Authorization, Content-Type'
~~~

**Verificación esperada:** ambas páginas y ambas rutas de salud devuelven HTTP 200. Los endpoints de salud responden `{"status":"ok"}`. La consulta previa del navegador, llamada *preflight*, incluye `Access-Control-Allow-Origin` para el origen indicado. Confirma una petición real a la API desde el navegador. `/health/live` comprueba el proceso. `/health/ready` consulta PostgreSQL, objetos concretos y el bucket cuando corresponde. Devuelve `503` si alguna dependencia falla. En una sesión autorizada de datos, verifica por separado la revisión aplicada: ejecuta `python -m alembic current` desde `backend/`. Con [los parámetros `PG*`](respaldo-y-restauracion.md#conexión-y-huella-reproducible) dirigidos al mismo destino autorizado, ejecuta desde la raíz `psql -X -W -v ON_ERROR_STOP=1 -f database/verify_schema.sql`. Todas las columnas deben devolver `t`. [Salud de la API](../backend/app/main.py) · [SQL de verificación](../database/verify_schema.sql).

Registra el resultado de los [casos de aceptación](plan-implantacion.md#casos-de-aceptación). Para la práctica de red y carga, usa las [fichas del laboratorio](laboratorio-implantacion.md). Para el cierre de una entrega, verifica también HEAD en `/health/live` y `/health/ready`.

La suite HTTP entró en `develop` con el [PR #118](https://github.com/brayan11-ga/Acadex/pull/118). Usa la [guía de Smoke local](smoke-aceptacion.md#ejecutar-local) para reproducir las comprobaciones en aislamiento. Las consultas a producción se conservan como referencia histórica tras el [retiro del ambiente](retiro-produccion.md). Acuerda por separado el entorno, las cuentas y las operaciones de escritura autorizadas para los casos funcionales.

### Casos funcionales de aceptación

| Caso | Comprobación | Evidencia histórica |
| --- | --- | --- |
| A01 · Cuenta | Registrar una cuenta sintética, iniciar sesión y comprobar cierre y redirección. [RF-001](RF/RF-001.md) · [RF-003](RF/RF-003.md) · [RF-004](RF/RF-004.md) | Alta e ingreso por HTTP en Smoke local. Cierre y redirección verificados en navegador el 02/12. |
| A02 · Tarea | Crear, consultar, modificar y eliminar una tarea. Verificar que persiste tras recargar. [RF-007](RF/RF-007.md) · [RNF-021](RNF/RNF-021.md) | Flujo HTTP y persistencia tras reiniciar la API en Smoke local. Alta, persistencia al recargar y eliminación comprobadas en Chrome y Edge el 02/12. |
| A03 · Asignación | Asignar una tarea como líder y comprobar que el integrante la ve. [RF-046](RF/RF-046.md) · [RF-048](RF/RF-048.md) | Alta y consulta por API confirmadas el 02/12. |
| A04 · Permisos | Verificar el acceso del líder y el rechazo de operaciones reservadas a una cuenta sin privilegios. [RF-063](RF/RF-063.md) · [RF-068](RF/RF-068.md) · [RNF-010](RNF/RNF-010.md) | Rechazo de operaciones de líder y administración en el alcance HTTP local. |
| A05 · Adjuntos | Subir, descargar, comparar bytes y eliminar el adjunto sin borrar la tarea. Verificar que otra cuenta no accede al archivo. [RF-016](RF/RF-016.md) · [RNF-002](RNF/RNF-002.md) | Alcance HTTP validado en laboratorio. La evidencia E05 de producción incluye vista previa. |
| A06 · Disponibilidad | Verificar sondas GET y HEAD y acordar el periodo que se comparará con el 99 % de disponibilidad. [RNF-019](RNF/RNF-019.md) | Incidentes de HEAD resueltos según las capturas. Falta el historial del periodo evaluado. [Monitoreo](despliegue-nube.md#monitoreo) |
| A07 · Respaldo y recuperación | Recuperar PostgreSQL y adjuntos en aislamiento, verificar integridad y contrastar antigüedad y duración con los objetivos acordados. [RNF-020](RNF/RNF-020.md) | Paquete real de R2 restaurado en aislamiento. Conteos, Alembic, referencias y descarga autenticada verificados. [Evidencia y tiempos del ensayo](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) |
| A08 · Rollback | Verificar el artefacto anterior, compatibilidad con el esquema, persistencia y respuesta a las sondas requeridas. | Ensayo ejecutado en Docker. El operador confirmó los dos destinos de retorno sobre `843925c`. `b79c2e5` queda excluido mientras se requiera HEAD. Un ensayo de reversión en proveedores requiere autorización aparte. [Verificación previa del retorno](despliegue-nube.md#verificación-previa-del-retorno) |

### Evidencias transferidas

Los registros provienen del expediente `Acadex-Continuidad-2026-12-02`. `INDICE-EVIDENCIAS.md` relaciona capturas e informes. `SHA256SUMS-AUDITORIA.txt` cubre el expediente actualizado y el manifiesto original se comprueba desde `Originales/Transferencia-inicial/`.

| Fecha y evidencia | Resultado y alcance |
| --- | --- |
| 22/11/2026 · E05 · operación | En producción se verificaron inicio de sesión, alta y consulta de tarea y subida, vista previa, descarga y eliminación de un adjunto. La tarea permaneció tras eliminar el archivo y luego se retiró la tarea de prueba. Ambas sondas respondieron después del Pre-Deploy. [Entrega #82](https://github.com/brayan11-ga/Acadex/pull/82) |
| 02/12/2026 · Smoke local | `Smoke/evidencias-smoke-acadex.zip` conserva 30/30 con datos sintéticos y un primer ensayo público de 9 aprobados y 2 omitidos. `Smoke/merge-118-2244d0e/` conserva otro 30/30 con árbol limpio, idéntico al árbol de `develop` en `2039262`. [PR #118](https://github.com/brayan11-ga/Acadex/pull/118) |
| 02/12/2026 · Smoke de producción | `Smoke/Produccion-aceptada-102001-CO/` registra 11/11 a las 10:20:01 COL, incluidas dos consultas autorizadas de solo lectura. `18572f3` identifica la suite. El SHA servido falta por atribuir. La ejecución precede al despliegue manual de Render de las 13:59:18 COL. [Registro de despliegues](despliegue-nube.md#registro-de-despliegues) |
| 02/12/2026 · Playwright local | `Smoke/Local-T4-843925c/aceptacion.md` registra A02, A03 y acceso sobre `843925c`. En Chrome y Edge se verificaron menú a 390 × 844, inicio de sesión, perfil tras recargar, persistencia de la tarea y redirección tras cerrar sesión. Se retiró el entorno de ensayo. |
| 02/12/2026 · CI | `Calidad/CI/2026-12-02-pr-116-118.json` registra los tres trabajos de CI y Pages aprobados en las puntas de los PR #116 y #118. La consulta de `2039262` registró el check de Pages. [PR #116](https://github.com/brayan11-ga/Acadex/pull/116) · [PR #118](https://github.com/brayan11-ga/Acadex/pull/118) |
| Locust y diagnóstico de landing | El [ensayo de rendimiento](#rendimiento-en-laboratorio) describe la carga en laboratorio. `Landing/diagnostico-landing.json.zip` conserva 11 informes de Lighthouse, CDP y partición de código. |

## Rendimiento en laboratorio

La suite del [PR #116](https://github.com/brayan11-ga/Acadex/pull/116) usa Locust con PostgreSQL aislado y datos sintéticos. `Locust/acadex-rendimiento-7-perfiles.zip`, en el paquete de continuidad, conserva los resultados de siete perfiles en `f9c8c75` y una recuperación adicional en `c8e84c0`. La guarda de readiness detuvo el estrés al llegar a 100 usuarios. En el ensayo adicional, la carga bajó de 60 a 10 usuarios y los objetivos se recuperaron en 13,53 s. La prueba sostenida duró 120 s.

Estas cifras corresponden al laboratorio y a su configuración. Úsalas para comparar ensayos con los requisitos [RNF-001](RNF/RNF-001.md) y [RNF-008](RNF/RNF-008.md). Si se amplía el ensayo, registra recursos, duración y presión del generador junto con latencias y errores. [Guía de Locust](https://github.com/brayan11-ga/Acadex/blob/c8e84c04e741990df5bb4f171536359b0945ccc4/docs/rendimiento.md).

## Qué ejecuta CI

El workflow se activa en PR dirigidos a `develop` o `main` y en pushes a `main`. Define cuatro trabajos:

1. **frontend:** Node.js 22, pnpm 12.11.2, instalación con lockfile, lint, build y Vitest.
2. **backend:** Python 3.14, instalación de `requirements.txt` y `python -m pytest test tests -q`, sin habilitar PostgreSQL.
3. **backend-postgres:** Python 3.14 y PostgreSQL 17. Inicializa la base aislada con `python -m scripts.migrar_bd --allow-empty`, ejecuta las pruebas de API, repite el migrador sin esa opción y ejecuta la suite de integración.
4. **cd-contract:** `python -B -m unittest tools.cd.test_production tools.smoke.test_contract` con proveedores simulados y validación de los workflows de CI y CD con `actionlint`.

Que un check exista no prueba que GitHub lo exija para fusionar. Las reglas comprobadas y pendientes están en [CONTRIBUTING](../CONTRIBUTING.md#8-integra-y-comprueba-el-cierre).

### Advertencias externas de CI

- `google-genai 2.29.0` usa `typing._UnionGenericAlias` en Python 3.14. La versión `2.34.0` corrige ese uso. Valida esa actualización por separado con las pruebas de IA. [Seguimiento de Google](https://github.com/googleapis/python-genai/issues/1640).
- `starlette 1.2.1` advierte cuando `TestClient` usa `httpx`. El candidato `httpx2 2.3.0` se resuelve con las versiones fijadas. `httpx2 2.16.2` requiere `idna>=3.18` y el proyecto fija `idna==3.17`. Valida cualquier cambio de cliente con la suite de API aislada. [Documentación de TestClient](https://starlette.dev/testclient/).
- Los avisos de pip sobre root o caché corresponden a la instalación en el contenedor. El aviso `trust` de `initdb` corresponde a conexiones locales dentro del contenedor efímero de PostgreSQL. Se conserva la configuración del runner de pruebas.

## Qué comprobar según el cambio

| Cambio | Comprobaciones |
| --- | --- |
| Frontend | Lint, build, pruebas afectadas y estados visuales modificados |
| Backend | Pruebas del comportamiento modificado y sus errores |
| Migración o consulta PostgreSQL | Revisión de la migración y suites aisladas |
| Docker o arranque | `docker compose config --quiet` y arranque local cuando esté autorizado |
| Documentación | Enlaces relativos, comandos contra configuración y diff; no requiere migrar una base |

En el PR, anota directorio, comando y resultado real. Si una comprobación falta, explica por qué y qué queda pendiente. No cuentes una prueba omitida como una prueba aprobada.
