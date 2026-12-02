# Respaldo y restauración de Acadex

Un **respaldo** es una copia que se conserva para recuperar datos. Un **volcado lógico** exporta la estructura y los registros de la base a un archivo. Se considera recuperable después de restaurarlo y verificarlo en un destino aislado.

## Alcance y configuración vigente

| Elemento | Configuración |
| --- | --- |
| Contenido | Esquema `public` en formato custom de PostgreSQL, incluida la revisión de Alembic y las referencias a adjuntos. |
| Frecuencia | El workflow está programado a las 07:00 UTC (02:00 en Colombia). También admite ejecución manual desde Actions. |
| Destino y retención | Bucket privado `acadex-respaldos` de Cloudflare R2, prefijo `backups/`. La regla de ciclo de vida elimina objetos después de 30 días. |
| Evidencia | La ejecución manual y la restauración del 22 de noviembre están registradas en el [plan](plan-implantacion.md#evidencia-del-22-de-noviembre-de-2026). Falta observar una ejecución programada. |

**Límite:** el volcado de `public` no contiene los binarios de Supabase Storage ni todos los roles o configuraciones globales de PostgreSQL. El workflow tampoco genera huellas por tabla. Para recuperar adjuntos se necesitan los objetos, la configuración del bucket y la correspondencia con `archivos.ruta`. Para un destino aislado, conserva el nombre de bucket que aparece en las referencias, o planifica y prueba su adaptación. Confirma el método disponible antes de depender de copias administradas o de restauración a un punto en el tiempo. [Resolución de adjuntos](../backend/app/services/archivo_service.py) · [Copias de Supabase](https://supabase.com/docs/guides/platform/backups) · [Ciclo de vida de R2](https://developers.cloudflare.com/r2/buckets/object-lifecycles/).

## Antes de la copia

1. El responsable de datos identifica el origen, el rol con lectura de todo el alcance y el destino aislado de restauración. Para el laboratorio y el simulacro usa datos sintéticos.
2. El operador verifica herramientas compatibles, espacio privado para archivos temporales y acceso de lectura a la copia. Si también deben recuperarse adjuntos, acuerda cómo conservar los objetos y su manifiesto.
3. El responsable de entrega acuerda con el equipo receptor la pérdida admisible de datos (RPO) y el tiempo de recuperación (RTO). Para un traslado, acuerda la ventana y quién detiene las escrituras de API, integraciones y otros procesos.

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

Una huella resume el contenido de cada tabla para compararlo después. Para un traslado o el simulacro, ejecuta el siguiente bloque en ambos destinos con la misma versión principal y alcance. Asigna `HUELLA` a un archivo distinto por ejecución. El archivo contiene tabla, conteo y SHA-256 de los hashes de filas ordenados. Excluye el historial de Alembic y verifícalo por separado. El rol debe poder leer todas las filas incluidas. `row_security = off` hace fallar una consulta que filtraría filas. Para tablas grandes, mide el costo de la agregación en el ensayo.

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

El workflow instala el cliente PostgreSQL 17, ejecuta `pg_dump --format=custom --schema=public --no-owner --no-privileges` con la conexión protegida y sube el archivo no vacío a R2. Para una copia bajo demanda de producción, el operador autorizado selecciona **Respaldo diario BD**, **Run workflow** y `main`. Para una copia programada, revisa que el disparador de la ejecución observada sea el horario. [Workflow](../.github/workflows/backup.yml).

### Copia manual con huellas

Usa estos pasos desde una sesión configurada según [Conexión y huella](#conexión-y-huella-reproducible). Para el laboratorio o el simulacro, usa datos sintéticos. Para un traslado, realiza el volcado y las huellas en el mismo corte.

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

1. Registra el origen y alcance, la fecha UTC, la revisión, la clave `backups/<archivo>` o el identificador del paquete manual y el tamaño. Para Actions, conserva el enlace a la ejecución y su disparador.
2. Comprueba el estado del workflow y la antigüedad de la última copia. Registra incidencias y revisa la retención.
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

2. **Durante la restauración.** Prepara un directorio privado en disco cifrado.

   ~~~bash
   AREA='<DIRECTORIO_CIFRADO_EXISTENTE>'
   RESTAURACION=$(mktemp -d "$AREA/acadex-restauracion.XXXXXXXX")
   ~~~

   Elige el método de entrega. Para R2, descarga el objeto aprobado de `backups/` desde el panel o usa AWS CLI con el endpoint S3 y un perfil de solo lectura. En el panel, guarda el archivo en `RESTAURACION` y asigna `DUMP` a su ruta. Con CLI, usa lo siguiente.

   ~~~bash
   ARCHIVO='<NOMBRE_DEL_DUMP_APROBADO>'
   DUMP="$RESTAURACION/$ARCHIVO"
   aws s3 cp "s3://acadex-respaldos/backups/$ARCHIVO" "$DUMP" \
     --region auto --endpoint-url '<ENDPOINT_S3_DE_R2>' --profile '<PERFIL_DE_LECTURA>'
   ~~~

   Para un paquete de ensayo ya entregado, asigna `DUMP` a la ruta de su volcado. Si llegó en `restic`, usa `restic ls` para localizar el archivo y `restic restore --target` con `--verify` para extraerlo al directorio privado. Después asigna `DUMP` a la ruta extraída.

   Comprueba tamaño, formato y destino antes de restaurar. Usa `pg_restore` compatible con el archivo y la instancia aislada.

   ~~~bash
   test -s "$DUMP"
   pg_restore --list "$DUMP" > "$RESTAURACION/contenido.txt"
   pg_restore -W --exit-on-error --single-transaction --no-owner --no-privileges \
     --dbname="$PGDATABASE" "$DUMP"
   ~~~

   **Verificación:** registra conteos, esquema y revisión. El bloque consulta solo agregados y el historial en la base restaurada.

   ~~~bash
   psql -X -W -v ON_ERROR_STOP=1 \
      -c "SELECT count(*) AS tablas FROM pg_tables WHERE schemaname = 'public';" \
      -c 'SELECT count(*) AS usuarios FROM public.usuarios;' \
      -c 'SELECT count(*) AS tareas FROM public.tareas;' \
      -c 'SELECT count(*) AS categorias FROM public.categorias;' \
      -c 'SELECT version_num FROM public.alembic_version;'
   ~~~

   Para el simulacro, el paquete debe incluir la huella de origen preparada según [Copia manual con huellas](#copia-manual-con-huellas). Ejecuta el bloque de [Conexión y huella](#conexión-y-huella-reproducible) en el destino y compara las huellas antes de aplicar cambios.

   ~~~bash
   # Tras generar HUELLA en el destino.
   cmp '<HUELLA_DEL_ORIGEN>' "$HUELLA"
   ~~~

3. **Después de restaurar.** Valida la revisión original, el catálogo y los permisos. Restituye propietarios, permisos y roles aprobados porque `--no-owner` y `--no-privileges` delegan esa tarea al administrador. Si el respaldo está en la revisión objetivo, ejecuta el SQL de [Prueba de humo y esquema](calidad-y-pruebas.md#prueba-de-humo-y-esquema). Si requiere migración, verifica primero la huella y después aplica [Ensayar la migración](DESPLIEGUE_ALEMBIC.md#2-ensayar-en-una-copia). Cuando corresponda, restaura el bucket privado de ensayo y concilia el manifiesto con `archivos.ruta`.

4. Para la prueba de aplicación, usa una copia sintética restaurada. El administrador prepara el rol de ensayo y verifica acceso a tablas y secuencias. Arranca el backend con el entorno Python de [Ensayar la migración](DESPLIEGUE_ALEMBIC.md#2-ensayar-en-una-copia). Introduce la contraseña del rol y una clave de firma nueva mediante entradas ocultas. El bloque siguiente es para una base local. Si el destino de ensayo es remoto, configura TLS según [Variables por ambiente](despliegue-nube.md#variables-por-ambiente).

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

   En otra terminal, desde `frontend/` y con los puertos libres, ejecuta `corepack enable`, `pnpm install --frozen-lockfile` y `VITE_API_URL=http://localhost:8000 pnpm dev --host localhost --port 5173 --strictPort`. Si el Compose de instalación usa esos puertos en el mismo host, detenlo primero conservando su volumen. Repite el humo de [Prueba de humo y esquema](calidad-y-pruebas.md#prueba-de-humo-y-esquema) y comprueba un dato sintético restaurado desde la interfaz.

   **Verificación del simulacro:** conserva las dos huellas, conteos, resultado del humo y tiempo exacto. Bloquea la aceptación si difieren las huellas o falla una prueba de salida. Para recuperación real, redirige la API después de la autorización y las verificaciones. [Restauración de PostgreSQL](https://www.postgresql.org/docs/17/app-pgrestore.html) · [Restauración de restic](https://restic.readthedocs.io/en/stable/050_restore.html).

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
