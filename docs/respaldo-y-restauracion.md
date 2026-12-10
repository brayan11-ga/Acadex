# Respaldo y restauración de Acadex

> [!IMPORTANT]
> El workflow de respaldo quedó desactivado tras la ejecución definitiva del 9 de diciembre de 2026. El bucket de R2 se conserva privado y se desactivó la regla de eliminación a los 30 días. Consulta la [recuperación del respaldo definitivo](retiro-produccion.md#6-respaldo-definitivo-y-recuperación) y los [resultados de verificación](retiro-produccion.md#7-resultados-de-verificación). Los pasos de copia automática describen la configuración anterior al retiro.

Un **respaldo** es una copia que se conserva para recuperar datos. Un **volcado lógico** exporta la estructura y los registros de la base a un archivo. Se considera recuperable después de restaurarlo y verificarlo en un destino aislado.

Para recuperar una copia existente, empieza por [Restaurar y verificar](#restaurar-y-verificar). Para preparar una copia manual en un entorno de ensayo, identifica el origen, las herramientas y el destino en [Antes de la copia](#antes-de-la-copia).

## Alcance y configuración histórica

| Elemento | Configuración |
| --- | --- |
| Contenido | `acadex.dump` incluye el esquema `public`, sus registros y la revisión de Alembic. `acadex-adjuntos/` contiene los objetos de Supabase Storage. |
| Frecuencia | Antes del retiro, la copia se programaba desde `main` a las 07:00 UTC (02:00 en Colombia) y admitía ejecuciones manuales. |
| Destino y retención | Bucket privado de Cloudflare R2. Antes del retiro, una regla eliminaba objetos del prefijo de copias después de 30 días. El expediente conserva la captura de esa configuración en `Implantacion/Respaldos/`. |
| Integridad | `sha256.txt` contiene el SHA-256 del volcado y los archivos. `_SUCCESS` se publica al terminar la carga. |
| Evidencia | Una ejecución programada del 30 de noviembre y dos manuales del 1 de diciembre, hora COL, completaron el volcado, la copia de Storage, la verificación de huellas y la carga a R2. La ejecución programada del 1 de diciembre falló en Storage antes de publicar. [Registro de recuperación y tiempos](#evidencia-de-recuperación) · [Fallo programado](https://github.com/brayan11-ga/Acadex/actions/runs/46804524207/job/143199073894) |

El respaldo manual `47032965802` se ejecutó desde `main` sobre `843925c`. El operador confirmó que fue posterior a la activación de SSL Enforcement. Actions registra que terminó con éxito a las 23:08 COL del 02/12/2026 y que completó el volcado, la copia de Storage, las huellas y el paso de carga que publica `_SUCCESS`. El plan exige un respaldo separado para el corte, sobre el SHA candidato y después de la suspensión de escrituras. [Job de respaldo](https://github.com/brayan11-ga/Acadex/actions/runs/47032965802/job/144002080631) · [Registro del cambio TLS](DESPLIEGUE_ALEMBIC.md#tls-de-supabase)

El operador confirmó el paquete del 1 de diciembre de 2026 a las 23:37 COL. La captura de R2 en `Implantacion/Respaldos/` muestra `_SUCCESS`, `acadex.dump`, `acadex-adjuntos/` y `sha256.txt`. El [ensayo aislado](#ensayo-con-el-paquete-real-de-r2) recuperó ese paquete y verificó la descarga desde Acadex.

El paquete cubre `public` y el bucket `acadex-adjuntos`. Los roles, privilegios y ajustes globales se reconstruyen desde el inventario autorizado. El manifiesto comprueba archivos. Para comparar datos por tabla, genera la huella del origen y del destino con el procedimiento de esta guía. El volcado de PostgreSQL y la copia de Storage se hacen en pasos sucesivos. Para un punto de corte común, coordina la suspensión de escrituras y concilia las referencias `archivos.ruta` con los objetos. [Resolución de adjuntos](../backend/app/services/archivo_service.py) · [Copias de Supabase](https://supabase.com/docs/guides/platform/backups) · [Ciclo de vida de R2](https://developers.cloudflare.com/r2/buckets/object-lifecycles/).

## Antes de la copia

1. El responsable de datos identifica el origen, el rol con lectura de todo el alcance y el destino aislado de restauración. Para preparar un paquete de ensayo usa datos sintéticos.
2. El operador verifica herramientas compatibles, espacio privado para archivos temporales y acceso de lectura a la copia. Si también deben recuperarse adjuntos, acuerda cómo conservar los objetos y su manifiesto.
3. El responsable de entrega confirma con el equipo receptor los objetivos de RPO y RTO. Para un respaldo de corte, el DBA registra la hora en que confirma la suspensión de escrituras en PostgreSQL y Storage. Deja terminar las operaciones admitidas y comprueba la pausa de integraciones y procesos privados antes de iniciar el volcado. [Preparación de la ventana](plan-implantacion.md#fase-1-pre-despliegue-preparación)

## Conexión y huella reproducible

Ejecuta los bloques en Bash con `pg_dump`, `pg_restore` y `psql`. Usa una sesión limpia para el destino autorizado. Los clientes de PostgreSQL leen `PG*`. La API y Alembic usan `DB_*`. En cada cambio de destino, ajusta ambos conjuntos si los vas a usar y verifica la identidad. El ejemplo remoto usa `verify-full`. Para la instancia local desechable sin TLS, usa `PGSSLMODE=disable` y omite `PGSSLROOTCERT` después de confirmar el destino local.

~~~bash
set -euo pipefail
umask 077
export PGHOST='<HOST_APROBADO>' PGPORT='<PUERTO_APROBADO>'
export PGDATABASE='<BASE_APROBADA>' PGUSER='<ROL_AUTORIZADO>'
export PGSSLMODE=verify-full PGSSLROOTCERT='<RUTA_CA_APROBADA>'
psql -X -W -v ON_ERROR_STOP=1 \
  -c 'SELECT current_database(), current_user, inet_server_addr(), inet_server_port();' \
  -c 'SHOW server_version;'
~~~

Una huella resume el contenido de cada tabla para compararlo después. Para un traslado o un ensayo, ejecuta el siguiente bloque en origen y destino con la misma versión principal y alcance. Asigna `HUELLA` a un archivo distinto por ejecución. El archivo contiene tabla, conteo y SHA-256 de los hashes de filas ordenados. Excluye el historial de Alembic y verifícalo por separado. El rol debe poder leer todas las filas incluidas. `row_security = off` hace fallar una consulta que filtraría filas. Para tablas grandes, mide el costo de la agregación en el ensayo.

~~~bash
psql -X -W -qAt -F '|' -v ON_ERROR_STOP=1 -o "$HUELLA" <<'SQL'
SET TIME ZONE 'UTC';
SET extra_float_digits = 3;
SET bytea_output = 'hex';
SET row_security = off;
SELECT format($q$
  SELECT %L, count(*), encode(sha256(convert_to(
    coalesce(string_agg(h, '' ORDER BY h COLLATE "C"), ''), 'UTF8')), 'hex')
  FROM (SELECT encode(sha256(convert_to(to_jsonb(t)::text, 'UTF8')), 'hex') h
        FROM ONLY public.%I t) filas
$q$, tablename, tablename)
FROM pg_tables
WHERE schemaname = 'public' AND tablename <> 'alembic_version'
ORDER BY tablename COLLATE "C"
\gexec
SQL
test -s "$HUELLA"
~~~

## Durante la copia

### Copia programada o bajo demanda

**Respaldo diario Acadex** usaba PostgreSQL 17 y rclone. Generaba el volcado en formato custom, comprobaba que `pg_restore` pudiera leerlo y verificaba la copia de Storage con `rclone check --download`. Después generaba y comprobaba `sha256.txt`, cargaba el paquete a R2 en `backups/acadex_<fecha_UTC>_<run_id>_<intento>/` y publicaba `_SUCCESS` al final. En el historial de Actions, el disparador `workflow_dispatch` identifica las ejecuciones iniciadas con **Run workflow** en `main` y `schedule` las programadas. [Configuración versionada](../.github/workflows/backup.yml)

### Copia manual con huellas

Usa estos pasos desde una sesión configurada según [Conexión y huella](#conexión-y-huella-reproducible). Para un ensayo, usa datos sintéticos. Para un traslado, realiza el volcado y las huellas en el mismo corte.

1. En el origen comprobado, con escrituras detenidas para el corte, prepara un directorio de trabajo nuevo, privado y cifrado fuera de Git. Si hay objetos, el administrador exporta los binarios y su manifiesto de claves y SHA-256 al área de copia por el mecanismo autorizado del proyecto. Registra versión, revisión, fecha y alcance sin datos de conexión.

   ~~~bash
   AREA='<DIRECTORIO_CIFRADO_EXISTENTE>'
   COPIA=$(mktemp -d "$AREA/acadex-copia.XXXXXXXX")
   pg_dump -W --format=custom --schema=public --no-owner --no-privileges \
     --file="$COPIA/acadex.dump"
   test -s "$COPIA/acadex.dump"
   pg_restore --list "$COPIA/acadex.dump" > "$COPIA/contenido.txt"
   test -s "$COPIA/contenido.txt"
   HUELLA="$COPIA/huella.txt"
   ~~~

   **Verificación:** ejecuta el bloque de huella de [la verificación de huella](#conexión-y-huella-reproducible) sobre el mismo origen antes de reabrir escrituras. Comprueba que estén el volcado, la huella y el inventario acordado. Si hay adjuntos, incluye su copia y manifiesto en el área protegida. Guarda también la referencia de la revisión obtenida con `alembic current` cuando exista historial.

2. Entrega el paquete con la huella mediante un medio cifrado y acceso de lectura para el equipo receptor. Para una copia adicional con `restic`, inicializa cada repositorio una sola vez si el administrador lo entrega vacío. Sustituye el ID por el obtenido en el primer repositorio. `restic` pide las contraseñas de forma interactiva si la sesión carece de un mecanismo autorizado.

   ~~~bash
   REPO_LOCAL='<REPOSITORIO_LOCAL_ABSOLUTO>'
   REPO_EXTERNO='<REPOSITORIO_EXTERNO_AUTORIZADO>'
   # Solo para repositorios nuevos aprobados.
   restic -r "$REPO_LOCAL" init
   restic -r "$REPO_EXTERNO" init --from-repo "$REPO_LOCAL" --copy-chunker-params
   # Para cada copia.
   (cd "$COPIA" && restic -r "$REPO_LOCAL" backup . --tag acadex)
   restic -r "$REPO_LOCAL" snapshots --tag acadex
   SNAPSHOT_LOCAL='<ID_LOCAL>'
   restic -r "$REPO_EXTERNO" copy --from-repo "$REPO_LOCAL" "$SNAPSHOT_LOCAL"
   restic -r "$REPO_EXTERNO" snapshots --tag acadex
   restic -r "$REPO_LOCAL" check
   restic -r "$REPO_EXTERNO" check
   ~~~

   **Verificación:** registra ambos IDs si usaste `restic` y revisa la retención acordada con el operador. Conserva el manifiesto junto al volcado. Retira los archivos temporales según el procedimiento de custodia. [Verificación en restic](https://restic.readthedocs.io/en/stable/045_working_with_repos.html).

## Después de la copia

1. Registra el origen y alcance, la fecha UTC, la revisión, el prefijo `backups/<paquete>/` o el identificador del paquete manual y el tamaño. Para Actions, conserva el enlace a la ejecución y su disparador.
2. Comprueba en R2 la presencia de `_SUCCESS` y `sha256.txt`, la antigüedad del último paquete completo y la retención. Registra incidencias.
3. Restaura en una base nueva y aislada. Anota tiempos y discrepancias, y conserva las comprobaciones autorizadas por el equipo. Retira los archivos y entornos temporales según el procedimiento de custodia.

## Restaurar y verificar

1. **Antes de restaurar.** En una máquina aislada y una sesión nueva, prepara una instancia compatible con los mismos prerrequisitos de catálogo. Para una copia sintética de PostgreSQL 17, puedes iniciar solo la base de Compose desde la raíz de un clon preparado como en [Clon limpio](calidad-y-pruebas.md#4-comprobar-el-arranque-desde-un-clon-limpio). El nombre de proyecto nuevo aísla el volumen. Usa un puerto libre en loopback.

   ~~~bash
   PROYECTO_RESTAURACION='<PROYECTO_NUEVO_RESTAURACION>'
   export ACADEX_DB_PORT='<PUERTO_LOCAL_LIBRE>'
   docker compose -p "$PROYECTO_RESTAURACION" up -d --wait db
   docker compose -p "$PROYECTO_RESTAURACION" ps db
   ~~~

   En [Conexión y huella](#conexión-y-huella-reproducible) conecta primero a la base de mantenimiento del servidor aislado. Usa `127.0.0.1` y `ACADEX_DB_PORT` para la instancia de Compose. Crea una base vacía con nombre nuevo. Si el volcado contiene políticas que dependen de roles o extensiones externas, prepara esas dependencias desde el inventario autorizado antes de restaurar.

   ~~~bash
   DESTINO_DB='<BASE_NUEVA_DEL_ENSAYO>'
   createdb -W --maintenance-db="$PGDATABASE" --template=template0 "$DESTINO_DB"
   export PGDATABASE="$DESTINO_DB"
   psql -X -W -v ON_ERROR_STOP=1 -c "SELECT current_database(), current_user; SELECT count(*) FROM pg_tables WHERE schemaname = 'public';"
   ~~~

   **Verificación:** base nueva y vacía, versión compatible y sin tráfico de la API. No uses la base original como destino.

   En el equipo de 4 GB, inicia solo PostgreSQL en una versión compatible con el volcado. Usa un único proceso de `pg_restore`. Arranca el almacenamiento aislado y la API para el último control. La descarga mediante el endpoint de Acadex permite comprobar el adjunto sin compilar el frontend.

2. **Durante la restauración.** Prepara un directorio privado en disco cifrado.

   ~~~bash
   AREA='<DIRECTORIO_CIFRADO_EXISTENTE>'
   RESTAURACION=$(mktemp -d "$AREA/acadex-restauracion.XXXXXXXX")
   ~~~

   Para R2, descarga el prefijo completo aprobado con el endpoint S3 y un perfil de solo lectura. Comprueba el marcador y las huellas en la copia descargada antes de restaurar.

   ~~~bash
   PAQUETE='<NOMBRE_DEL_PAQUETE_APROBADO>'
   mkdir -p "$RESTAURACION/acadex-adjuntos" &&
     aws s3 cp "s3://acadex-respaldos/backups/$PAQUETE/" "$RESTAURACION/" \
     --recursive --region auto --endpoint-url '<ENDPOINT_S3_DE_R2>' \
     --profile '<PERFIL_DE_LECTURA>' &&
     (cd "$RESTAURACION" && test -s _SUCCESS && test -s acadex.dump && sha256sum -c sha256.txt) &&
     DUMP="$RESTAURACION/acadex.dump"
   ~~~

   Continúa solo si la descarga y las comprobaciones terminan con salida `0`. Coteja el inventario descargado con el manifiesto. Debe haber una entrada SHA-256 para `acadex.dump` y para cada binario de `acadex-adjuntos/`. Las copias históricas de un solo `.dump` se pueden usar para ensayar la restauración de `public`.

   Para un paquete de ensayo ya entregado, asigna `DUMP` a la ruta de su volcado. Si llegó en `restic`, usa `restic ls` para localizar el archivo y `restic restore --target` con `--verify` para extraerlo al directorio privado. Después asigna `DUMP` a la ruta extraída.

   Comprueba tamaño, formato y destino con un `pg_restore` compatible.

   ~~~bash
   CATALOGO="$RESTAURACION/contenido.txt"
   test -s "$DUMP" && pg_restore --list "$DUMP" > "$CATALOGO" && test -s "$CATALOGO"
   ~~~

   Continúa si el comando anterior termina con salida `0`. En la base nueva y vacía del paso 1, si `public` ya existe y la lista incluye la entrada `SCHEMA - public`, comenta solo esa línea con `;` al inicio para conservar el esquema. Conserva el resto de las entradas. Si `public` no existe, usa el catálogo tal como se generó. El [ensayo local](#evidencia-de-recuperación) verificó las huellas y la revisión restauradas con este procedimiento.

   ~~~bash
   pg_restore -W --exit-on-error --single-transaction --no-owner --no-privileges \
     --use-list="$CATALOGO" --dbname="$PGDATABASE" "$DUMP"
   ~~~

   **Verificación:** registra conteos, esquema y revisión. El bloque consulta solo agregados y el historial en la base restaurada.

   ~~~bash
   psql -X -W -v ON_ERROR_STOP=1 \
      -c "SELECT count(*) AS tablas FROM pg_tables WHERE schemaname = 'public';" \
      -c 'SELECT count(*) AS usuarios FROM public.usuarios;' \
      -c 'SELECT count(*) AS tareas FROM public.tareas;' \
      -c 'SELECT count(*) AS categorias FROM public.categorias;' \
      -c 'SELECT count(*) AS adjuntos FROM public.archivos;' \
      -c 'SELECT version_num FROM public.alembic_version;'
   ~~~

   Si el paquete incluye huellas por tabla, ejecútalas en el destino según [Conexión y huella](#conexión-y-huella-reproducible) y compáralas antes de migrar.

   ~~~bash
   # Tras generar HUELLA en el destino.
   cmp '<HUELLA_DEL_ORIGEN>' "$HUELLA"
   ~~~

3. **Después de restaurar.** Valida la revisión original, el catálogo y los permisos. Restituye propietarios, permisos y roles aprobados porque `--no-owner` y `--no-privileges` delegan esa tarea al administrador. Si el respaldo está en la revisión objetivo, ejecuta el SQL de [Prueba de humo y esquema](calidad-y-pruebas.md#prueba-de-humo-y-esquema). Si requiere migración, verifica primero los datos y aplica [Ensayar la migración](DESPLIEGUE_ALEMBIC.md#2-ensayar-en-una-copia).

   Para recuperar Storage, prepara un bucket privado en un proyecto aislado. Usa el mismo nombre de bucket que aparece en `archivos.ruta` o valida la adaptación de las referencias antes de conectar la API. Copia el contenido de `acadex-adjuntos/` conservando las claves de objeto y verifica la copia contra el directorio con `rclone check --download`. Compara las claves de `archivos.ruta` con el inventario recuperado en ambos sentidos. Registra los conteos de referencias, objetos, referencias sin objeto y objetos sin referencia. Comprueba el tamaño contra `archivos.tamano` cuando esté informado y verifica el SHA-256 contra el manifiesto. Si hay rutas locales históricas, déjalas identificadas como alcance pendiente hasta recuperar sus binarios. Conserva solo los agregados y el resultado de la comparación.

4. Para la prueba de aplicación, conecta el backend a la copia restaurada en el destino aislado. Usa datos sintéticos para ensayar el procedimiento y el paquete de R2 para validar PR-02. El administrador prepara el rol de ensayo y verifica el acceso a tablas y secuencias. Arranca el backend con el entorno Python de [Ensayar la migración](DESPLIEGUE_ALEMBIC.md#2-ensayar-en-una-copia). Introduce la contraseña del rol y una clave de firma nueva mediante entradas ocultas. El bloque siguiente es para una base local. Si el destino de ensayo es remoto, configura TLS según [Variables por ambiente](despliegue-nube.md#variables-por-ambiente).

   ~~~bash
   # Desde backend/, con .venv activo, en una sesión con PGHOST y PGPORT del ensayo.
   export APP_ENV=development DB_SSLMODE=disable
   export DB_HOST="$PGHOST" DB_PORT="$PGPORT" DB_NAME="$DESTINO_DB"
   export DB_USER='<ROL_APP_ENSAYO>' ALGORITHM=HS256 ACCESS_TOKEN_EXPIRE_MINUTES=30
   read -rsp 'Contraseña de la cuenta de ensayo: ' DB_PASSWORD; printf '\n'
   read -rsp 'Clave de firma de ensayo: ' SECRET_KEY; printf '\n'
   export DB_PASSWORD SECRET_KEY
   export ATTACHMENTS_ENABLED=false PASSWORD_RESET_ENABLED=false
   export CORS_ORIGINS=http://localhost:5173 FRONTEND_URL=http://localhost:5173
   python -m uvicorn app.main:app --host localhost --port 8000
   ~~~

   Si el alcance incluye una comprobación de interfaz, usa el frontend ya preparado o arráncalo desde `frontend/` con `VITE_API_URL=http://localhost:8000 pnpm dev --host localhost --port 5173 --strictPort`. Reserva puertos libres y comprueba un dato restaurado con la cuenta de ensayo. [Prueba de humo y esquema](calidad-y-pruebas.md#prueba-de-humo-y-esquema)

   La configuración anterior comprueba PostgreSQL. Para verificar adjuntos restaurados, usa también la [configuración de Storage de ensayo](despliegue-nube.md#variables-por-ambiente), con credenciales y destino aislados. Desde una cuenta de ensayo autorizada para el adjunto, descarga uno de los objetos restaurados a través de Acadex. Registra HTTP 200 y comprueba que el SHA-256 de la descarga coincide con el manifiesto. Comprueba el rechazo del acceso desde otra cuenta. Conserva el resultado sin adjuntar el archivo ni datos de la cuenta.

   **Verificación de la recuperación.** Conserva fecha del punto recuperable, inicio y fin, inventario, conteos, huellas y resultado del humo. Detén el corte si difieren las huellas, faltan objetos referenciados o falla una prueba crítica. Para una recuperación real, redirige la API tras conciliar escrituras posteriores y obtener autorización. [Restauración de PostgreSQL](https://www.postgresql.org/docs/17/app-pgrestore.html) · [Restauración de restic](https://restic.readthedocs.io/en/stable/050_restore.html).

## Evidencia de recuperación

- **E03 · 22/11/2026.** El volcado `acadex_2026-11-22_1807.dump` (65.854 bytes) se restauró en PostgreSQL 18.4 local y PostgreSQL 17.11 aislado. La comprobación de `public` registró 19 tablas, 23 usuarios, 26 tareas, nueve categorías y la revisión `20261018_01`. [Entrega #82](https://github.com/brayan11-ga/Acadex/pull/82)
- **02/12/2026 · ensayo sintético.** Con `843925c` en Docker, se recuperaron 19 tablas y un adjunto desde S3 local. Se comprobó `_SUCCESS`, coincidieron 18 huellas por tabla y el SHA-256 del adjunto y se conservó `20261018_01`. La referencia de `archivos.ruta` coincidió con el único objeto de la muestra. El intento exitoso tomó 1,555 s desde la lectura de `_SUCCESS` hasta verificar los datos y el adjunto. Ese tiempo excluye preparación, intento fallido, migración y arranque de la API. El registro está en `Restauracion-T4/ensayo.md` del expediente de continuidad. [Resultado de migración](DESPLIEGUE_ALEMBIC.md#pre-deploy-de-render)
- **02/12/2026 UTC · paquete real publicado.** La captura de R2 muestra el prefijo privado `backups/acadex_2026-12-02_043711_46811126827_1/` con `_SUCCESS`, `sha256.txt`, `acadex.dump` y `acadex-adjuntos/`. El job confirmó la lectura del volcado, la copia de nueve objetos (6.376.671 bytes en total), la verificación SHA-256 del paquete antes de cargarlo y la publicación del marcador. El workflow tomó 36 s y concluyó a las 04:37:28 UTC. La ejecución carece de un artefacto descargable en Actions. [Job de publicación](https://github.com/brayan11-ga/Acadex/actions/runs/46811126827/job/143221321503) · [Artefactos del workflow](https://github.com/brayan11-ga/Acadex/actions/runs/46811126827)
- **Inventario local.** `acadex_dev.backup` es un volcado de 49.733 bytes. El catálogo se abrió con `pg_restore` 18.4 y listó 15 tablas de `public` exportadas con PostgreSQL 17.11 el 17 de octubre. El archivo local carece del manifiesto y de los objetos del paquete real.

Los logs de `backup.yml` en `main` registran cargas completas a las 19:47:12 UTC del 30/11, a las 19:32:47 UTC del 01/12 y a las 04:37:26 UTC del 02/12. Transcurrieron aproximadamente 23 h 46 min y 9 h 5 min entre publicaciones. Brayan aprobó un **RPO de 24 h** y un **RTO de 4 h**, pendientes de ratificación del equipo. El RPO se comprueba con la antigüedad del punto recuperable al inicio de una interrupción. El RTO se mide desde la interrupción hasta verificar el restablecimiento del servicio. Los tiempos registrados corresponden a la publicación y al ensayo sintético. [Publicación del 30/11](https://github.com/brayan11-ga/Acadex/actions/runs/46498938970/job/142131299731) · [Publicación del 01/12](https://github.com/brayan11-ga/Acadex/actions/runs/46726400948/job/142925510095) · [Objetivos del plan](plan-implantacion.md#5-plan-de-marcha-atrás-rollback)

### Ensayo con el paquete real de R2

El 02/12/2026 COL se ensayó el paquete de la ejecución `46811126827` en el equipo de 4 GB. El operador acreditó BitLocker activo y `rclone check --download` con 12 archivos coincidentes, 6.444.317 bytes y cero diferencias entre R2 y la copia local. El ensayo partió de esa copia.

| Control | Resultado |
| --- | --- |
| Paquete local | Se leyó `_SUCCESS` (`2026-12-02T04:37:24Z`) y coincidieron las 10 huellas SHA-256 del manifiesto, una del volcado y nueve de los adjuntos. El volcado de PostgreSQL 17.11 tenía 66.429 bytes. |
| PostgreSQL | Se restauró `public` en una instancia temporal PostgreSQL 18.4, en loopback, con `shared_buffers=32MB`. Los conteos de las 19 tablas coincidieron con el volcado. Se recuperaron 25 usuarios, 26 tareas, nueve categorías y nueve registros de adjuntos. Se conservó Alembic `20261115_01`. Pasaron las 12 comprobaciones de esquema y no hubo restricciones sin validar ni índices inválidos. |
| Storage y conciliación | Se restauraron nueve objetos (6.376.671 bytes) en almacenamiento local privado servido por HTTP autenticado en loopback. Coincidieron las nueve huellas y las nueve referencias de `archivos.ruta`. Hubo cero referencias sin objeto, objetos sin referencia y diferencias en los tamaños registrados. |
| Descarga desde Acadex | Con el backend de `843925c` y la BD aislada en modo de solo lectura, `/health/ready` devolvió HTTP 200. La ruta autenticada de adjuntos devolvió HTTP 200, 317.482 bytes y el mismo SHA-256 que el manifiesto. Otra cuenta recibió HTTP 403. Se probó la aplicación ASGI en proceso, con el origen de Storage sustituido por el servicio local. |

| Medición | Resultado y alcance |
| --- | --- |
| Verificación inicial del paquete | 0,191 s. |
| Intento exitoso | 14,042 s desde preparar el destino hasta verificar la descarga. PostgreSQL tardó 5,115 s en preparar el destino y 0,598 s en restaurar. La copia y comprobación de los objetos tomó 0,078 s y la prueba HTTP, 1,796 s. |
| RTO de 4 h | El ensayo local completo tomó aproximadamente 7 min 9 s, desde las 02:48:50 hasta las 02:55:59 UTC del 03/12, incluido el reintento por el lanzador de PostgreSQL. La medición comienza con el paquete ya descargado y termina con la API aislada verificada. Quedan fuera la descarga desde R2 y la recuperación del servicio público. |
| RPO de 24 h | El paquete tenía aproximadamente 22 h 12 min al iniciar la validación local, según la hora de preparación del prefijo. La edad se compara con el objetivo como referencia del ensayo. El RPO ante un incidente depende del punto recuperable y de la hora real de interrupción. |

Al terminar se detuvo PostgreSQL y se retiraron la instancia, los objetos restaurados y el servidor local. El resultado de recuperación de PR-02 corresponde al paquete `46811126827`.

### Respaldo de corte de v0.1.0

El [respaldo manual 47171924375](https://github.com/brayan11-ga/Acadex/actions/runs/47171924375) se ejecutó después de la suspensión de escrituras del 03/12/2026 a las 13:15:33 COL. El workflow publicó el paquete y `_SUCCESS` en R2. El operador registró nueve adjuntos, cero diferencias y diez archivos verificados mediante SHA-256. El CD usó este respaldo como punto de recuperación y la intervención terminó sin rollback. [Registro del respaldo en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7387925813) · [Registro de ejecución](plan-implantacion.md#ejecución-del-03122026)

## Traslado a otra instancia

Para un traslado de instancia, conserva los datos de `public`, sus referencias y el historial de Alembic. En una base existente, aplica las revisiones de esquema por separado. El objetivo de aceptación del traslado es igualdad de conteos y huellas por tabla antes de cambiar el esquema, con referencias de adjuntos resolubles.

| Origen y formato | Destino | Mapeo y regla de rechazo |
| --- | --- | --- |
| PostgreSQL autorizado, esquema `public`, volcado lógico en formato custom | PostgreSQL vacío y aislado para ensayo. En un traslado aprobado, instancia de destino distinta de la de origen. | Identidad de tablas, columnas, claves y datos antes de migrar. Detén el traslado si hay errores de restauración o diferencias de conteo o huella. |
| `public.alembic_version`, si existe | Misma tabla de control | Conserva la revisión original para verificar el traslado. Evalúa la actualización después. Una base con tablas y sin historial requiere adopción explícita. |
| Binarios en bucket privado o almacenamiento local anterior | Bucket privado aprobado y registro de referencias | Conciliar clave de objeto, tamaño y SHA-256. Una referencia sin binario o un objeto con huella distinta bloquea el cambio. |

El administrador de datos inventaría tablas, roles, extensiones, volumen y adjuntos antes de fijar el tiempo de corte. Conserva la base de origen y evita escrituras simultáneas sobre los dos destinos. [Fuente vigente del esquema](../database/README.md#fuente-vigente-y-archivos-históricos).

### Procedimiento de traslado propuesto

1. Identifica origen y destino conforme a [Conexión y huella](#conexión-y-huella-reproducible). Acuerda la ventana y detén las escrituras desde la API, las integraciones y cualquier proceso que modifique tablas u objetos. Captura el volcado, la huella y el inventario de objetos según [Copia manual](#copia-manual-con-huellas). **Verificación:** origen identificado, copia cifrada disponible y manifiestos del mismo corte.
2. Restaura la copia en el destino aislado según [Restauración](#restaurar-y-verificar). Hazlo antes de aplicar cambios de esquema. Si hay adjuntos, restaura los objetos en el bucket privado de ensayo y comprueba el manifiesto desde una terminal autorizada. **Verificación:** huellas y conteos idénticos, revisión conservada y ninguna referencia huérfana.
3. Ensaya [el cambio de esquema](DESPLIEGUE_ALEMBIC.md#aplicar-migraciones-nuevas-en-producción) y las comprobaciones de [humo y esquema](calidad-y-pruebas.md#prueba-de-humo-y-esquema) con datos sintéticos. En el corte aprobado, repite la captura si hubo nuevas escrituras y verifica el destino final antes de redirigir la API. **Verificación:** registra inicio y fin, revisión, comprobaciones de permisos y decisión de activar.
4. Si falla antes de habilitar escrituras en el destino, conserva el origen y vuelve a dirigir la API al origen. Si el destino ya aceptó escrituras, suspéndelas, inventaría el delta y acuerda la conciliación antes de volver. **Verificación:** identifica el destino efectivo y repite el humo antes de reabrir.

| Riesgo | Acción |
| --- | --- |
| Cambios de esquema con bloqueos o tiempos fuera de ventana | Mide sobre la copia. Consulta el caso de la restricción de `tareas` en la [guía de Alembic](DESPLIEGUE_ALEMBIC.md#aplicar-migraciones-nuevas-en-producción). Si el tiempo supera la ventana, pospón el corte. |
| Diferencias de esquema, RLS, propietarios o extensiones | Revisa catálogos y permisos con el rol previsto. Resuelve la causa antes de repetir. |
| Exportación incompleta o escritura durante el corte | Mantén bloqueadas las escrituras durante exportación y huella. Repite ambos si se pierde esa condición. |
