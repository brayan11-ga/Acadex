# Migraciones y adopción de Alembic

Para instalar Acadex por primera vez, usa [Inicio con Docker](inicio-docker.md) o
[Inicio manual](inicio-manual.md). Esta guía es para una intervención de datos
coordinada con el responsable. Supabase es producción; sus comandos no forman
parte del arranque local.

## Alcance

Las migraciones nuevas se aplican con `upgrade`. La adopción se reserva para
bases con tablas y sin historial de Alembic. `stamp` solo escribe el registro
en `alembic_version`, por lo que la adopción exige comparar antes el esquema
completo.

Alembic es el único sistema activo. La entrega `345ee08` tiene siete revisiones
hasta `20261018_01`. Los SQL anteriores se conservan para consulta. [Revisiones](../backend/alembic/versions) · [Historial SQL](../database/historico/README.md).

En el corte de `main` (`843925c`), la cadena continúa con [cronómetro por tarea y usuario, `20261110_01`](https://github.com/brayan11-ga/Acadex/blob/843925cc8864de0f3ada7dd4b31508aed67cdf1a/backend/alembic/versions/20261110_01_sesion_cronometro_por_usuario.py) y [vencimiento del código de grupo, `20261115_01`](https://github.com/brayan11-ga/Acadex/blob/843925cc8864de0f3ada7dd4b31508aed67cdf1a/backend/alembic/versions/20261115_01_grupo_codigo_expiracion.py). La segunda es el `head` del corte. Usa `alembic heads` en el checkout candidato y contrástalo con `alembic current` en el destino autorizado.

No guardes respaldos, archivos `.env`, credenciales ni datos personales dentro
del repositorio. Usa una copia aislada para ensayar el procedimiento.

## Estado informado de Supabase

El 22 de noviembre de 2026 se confirmó PostgreSQL 17.11 en Supabase con la
revisión Alembic `20261018_01` registrada. El 2 de diciembre, el operador
informó que `SELECT version_num FROM public.alembic_version;` devolvió
`20261115_01` en Supabase de producción. La consulta registra la revisión
aplicada en ese corte. [Registro del operador](despliegue-nube.md#registro-de-despliegues).
Antes de una nueva operación en producción, confirma el destino y la revisión
vigente, compara el esquema y revisa los permisos y las políticas RLS aplicables.

### TLS de Supabase durante el corte

El operador confirmó Alembic `20261115_01`, el bucket `acadex-adjuntos` con `public=false` y Render con `APP_ENV=production` y `DB_SSLMODE=require`. La conexión usa Supavisor en modo sesión por el puerto `5432`. El cliente negoció `TLSv1.3` con `TLS_AES_256_GCM_SHA384`. En esa sesión, PostgreSQL devolvió `pg_stat_ssl.ssl=false`. El panel de Supabase mostraba SSL Enforcement desactivado.

Supavisor termina el TLS del cliente y abre una conexión independiente a PostgreSQL. Con SSL Enforcement desactivado, el pooler usa una conexión sin cifrar hacia PostgreSQL. `DB_SSLMODE=require` exige cifrado hasta Supavisor y `pg_stat_ssl` muestra el tramo que llega a PostgreSQL. Supabase documenta que SSL Enforcement cubre ambos tramos del pooler compartido. Su guía de diagnóstico indica que aplicar el ajuste puede reiniciar la base y desconectar a los clientes. [Diagnóstico del pooler](https://supabase.com/kb/troubleshooting/pg_stat_ssl-shows-ssl-false-when-connecting-via-the-connection-pooler-59edc3) · [SSL Enforcement](https://supabase.com/docs/guides/platform/ssl-enforcement)

1. Antes del cambio, comprueba TLS y reconexión para los clientes de PostgreSQL que participan en el corte. Incluye Render, Alembic, `pg_dump` del workflow de respaldo e integraciones habilitadas. Suspende las escrituras según el plan y verifica un respaldo recuperable con `_SUCCESS` y su manifiesto SHA-256.
2. Solo durante la ventana autorizada, el DBA activa **Enforce SSL on incoming connections** en **Database → Settings → SSL Configuration**. Mantén el aviso y las escrituras suspendidas mientras se restablecen las conexiones.
3. Abre una sesión nueva por la misma ruta de Render. Registra versión y cifrado del tramo cliente–Supavisor (por ejemplo, con `\conninfo` en `psql`). En esa sesión, comprueba el tramo Supavisor–PostgreSQL con `SELECT ssl, version, cipher FROM pg_stat_ssl WHERE pid = pg_backend_pid();`. Exige `ssl=true` y conserva los resultados sin credenciales.
4. Comprueba que `/health/ready` devuelva HTTP 200 y `status=ok` desde el acceso interno autorizado durante el mantenimiento. Ejecuta y verifica un respaldo manual posterior al cambio. Confirma volcado, copia de adjuntos, SHA-256, `_SUCCESS` en R2 e ID de ejecución. Si cumple las condiciones del CD, usa ese ID como respaldo de corte. Si falla algún control, conserva el mantenimiento y detén el avance. El DBA y el responsable de la ventana evalúan la recuperación.

## Evidencia histórica de la copia aislada

Los resultados siguientes corresponden a pruebas históricas realizadas en una
copia aislada. No sustituyen la comprobación actual del esquema, los permisos
ni las políticas RLS de Supabase.

El `head` de Alembic debe verificarse antes de cada despliegue. La prueba
de recuperación realizada el 22/11/2026 confirmó 19 tablas y la revisión
`20261018_01` en un respaldo de producción, pero no validó los permisos
del rol de migración en Supabase. [Ficha E03](respaldo-y-restauracion.md#evidencia-de-recuperación).

- La base persistente Docker se respaldó y comparó antes de registrar `20261016_03` y se actualizó a `20261016_06`. Se comprobaron 18 tablas funcionales, nueve categorías y `alembic check` sin operaciones pendientes. [Historial SQL](../database/historico/README.md#secuencia-sql-histórica-convertida-a-revisiones-alembic)
- La copia restaurada tenía las mismas 18 tablas, 110 columnas, 72
  restricciones y 43 índices que una base nueva creada con las migraciones.
- La única diferencia textual en una restricción `CHECK` era el formato de un
  cast entre `VARCHAR` y `TEXT`; la condición resultó equivalente.
- El índice parcial único `uq_sesiones_tarea_activa` coincidía.
- Las 18 tablas de la copia tenían RLS activado y no tenían políticas. El equipo
  decidió conservar RLS como configuración de Supabase, sin una migración para
  las tablas de negocio.
- La copia local se comparó con la referencia y se adoptó en `20261016_06`.
  `current` mostró esa revisión; dos ejecuciones de `upgrade head` no aplicaron
  revisiones nuevas.
- La API local respondió en `/health/ready`; registro, login y creación de una
  tarea sintética pasaron. El usuario local de PostgreSQL era superusuario y
  omite RLS; la prueba no valida políticas ni permisos RLS de Supabase.
- La guardia de `backend/alembic/env.py` solo permite adoptar con
  `ALEMBIC_ALLOW_ADOPT_EXISTING=1`, únicamente para `stamp`, y después de
  verificar las 18 tablas esperadas. `upgrade` sigue bloqueado en una base sin
  historial.

## Aplicar migraciones nuevas en producción

Sigue este orden. No despliegues código que necesite una columna nueva hasta
que la migración y sus verificaciones hayan terminado.

### 1. Crear y comprobar un respaldo

Guarda un respaldo recuperable fuera del repositorio y con acceso restringido. Monta el respaldo en solo lectura y ensaya su restauración en una base aislada. [Respaldo y restauración](respaldo-y-restauracion.md).

### 2. Ensayar en una copia

Usa la misma versión principal de PostgreSQL que producción. Compara tablas, columnas, restricciones e índices contra una base vacía migrada a la revisión objetivo. Evita consultar filas personales.

Desde la raíz del checkout aprobado, instala el entorno de migración. En una sesión limpia, configura `PG*` para el destino aislado conforme a [Conexión y huella](respaldo-y-restauracion.md#conexión-y-huella-reproducible). Indica a Alembic el mismo host, puerto, base y usuario mediante `DB_HOST`, `DB_PORT`, `DB_NAME` y `DB_USER`. Alinea `DB_SSLMODE` y `DB_SSLROOTCERT` con la configuración `PG*`. Carga `DB_PASSWORD` y los campos obligatorios de [Variables por ambiente](despliegue-nube.md#variables-por-ambiente) por el canal protegido del ensayo.

~~~bash
set -euo pipefail
cd backend
python3.14 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python -m alembic heads
python -m alembic current
~~~

**Verificación:** salida de `heads`, revisión inicial e identidad registradas. Si la base ya tiene tablas pero carece de historial, detén `upgrade` y aplica [Adopción de una base](#adopción-de-una-base-sin-historial).

Restaura un respaldo según [Restaurar y verificar](respaldo-y-restauracion.md#restaurar-y-verificar). Con el checkout candidato y la sesión conectada exclusivamente a la copia, ejecuta:

~~~bash
python -m scripts.migrar_bd
python -m scripts.migrar_bd
python -m alembic current
psql -X -W -v ON_ERROR_STOP=1 -f ../database/verify_schema.sql
~~~

**Verificación:** ambos comandos terminan con código `0`, el segundo mantiene la revisión y todas las columnas del SQL devuelven `t`. Contrasta catálogo y conteos con lo esperado. Para una base vacía de ensayo, `python -m scripts.migrar_bd --allow-empty` inicializa el esquema de referencia. Esa opción se rechaza con `APP_ENV=production`.

### 3. Aplicar la migración

Verifica por un canal seguro que la conexión apunta a la base de producción
aprobada y que el respaldo está disponible. El Pre-Deploy de Render ejecuta el
migrador una vez por despliegue aprobado. Evita ejecutar Alembic manualmente en
paralelo o al iniciar cada worker de la API.

### 4. Verificar el resultado

Confirma en los logs de Pre-Deploy que la revisión final coincide con el `head`
del código. Comprueba las columnas, restricciones y conteos definidos para la
migración. Si algo difiere del ensayo, suspende el cierre de la ventana y revisa
la revisión aplicada antes de reintentar.

### 5. Desplegar el backend

Render inicia el backend después de que termine el Pre-Deploy. Comprueba que
el servicio quede `Live`, que `/health/live` y `/health/ready` respondan y que
funcione una operación sintética autorizada. Conserva el respaldo hasta
confirmar la estabilidad.

En `20261018_01`, PostgreSQL 17 puede añadir la columna `max_archivos` con un
valor constante por metadatos, sin reescribir toda la tabla. Validar la nueva
restricción `CHECK` sí requiere recorrer las filas existentes y puede bloquear
operaciones sobre `tareas` mientras se aplica el `ALTER TABLE`. El tiempo real
depende del tamaño de la tabla, la carga y las transacciones activas; mídelo en
el ensayo, no lo supongas. Consulta la documentación de PostgreSQL 17 sobre
[`ALTER TABLE`](https://www.postgresql.org/docs/17/sql-altertable.html) y
[modificación de tablas](https://www.postgresql.org/docs/17/ddl-alter.html).

## Pre-Deploy de Render

Render tiene activo este comando en **Pre-Deploy Command** para la entrega
`345ee08`. El directorio de trabajo de la imagen es `/app`. Uvicorn sigue
siendo el comando de arranque.

```sh
python -m scripts.migrar_bd
```

Desde el repositorio, ejecútalo en `backend/` con Alembic 1.16.5. El comando
registra la revisión aplicada y el único `head` disponible, aplica las
revisiones pendientes y comprueba que `public.alembic_version` tenga exactamente
ese `head`. Un historial ausente, desconocido o inconsistente, o un fallo de
conexión o de migración, devuelve un código distinto de cero. Para probar la
inicialización de una base nueva aislada, usa
`python -m scripts.migrar_bd --allow-empty`. El comando rechaza esa opción con
`APP_ENV=production`.

Antes de publicar una entrega con Pre-Deploy:

1. Completa el PR a `develop` y el PR de liberación a `main`. Exige los checks de
   CI en GitHub, incluido **Backend con PostgreSQL aislado**. El workflow corre
   en los PR y en cada push a `main`. Render usa **After CI Checks Pass**.
   Confirma que los checks ejecutados corresponden al SHA que se
   desplegará. Para un despliegue manual, comprueba ese SHA antes de iniciarlo.
   [Flujo de PR](../CONTRIBUTING.md) · [CI en Render](https://render.com/docs/deploys#integrating-with-ci)
2. Comprueba que los `DB_*` del servicio identifican el destino aprobado, que TLS
   funciona desde Render y que el rol puede leer y actualizar el historial con
   sus reglas RLS, además de ejecutar el DDL previsto.
3. Confirma con el responsable que el respaldo se puede restaurar. Ensaya el
   comando con la imagen candidata en PostgreSQL 17 aislado. Comprueba que la
   API anterior sigue operativa durante el cambio y que la nueva pasa
   `/health/ready` y una operación sintética. Define límites de espera de
   bloqueos y de ejecución según ese ensayo. Coordina un solo proceso migrador
   para evitar que coincida con una ejecución manual.

Cada revisión tiene su propia transacción. Si el proceso falla después de
aplicar alguna, las revisiones ya confirmadas quedan en la base. Revisa la
revisión aplicada y el esquema antes de reintentar. Un rollback de Render
vuelve al código anterior y deja aplicado el DDL.
[Pasos de despliegue](https://render.com/docs/deploys#deploy-steps) ·
[Rollbacks de Render](https://render.com/docs/rollbacks)

**E02 · 22/11/2026.** El migrador terminó dos veces con salida `0` en
PostgreSQL 17.11 aislado. Render registró `Pre-deploy complete!` con
`20261018_01` como revisión de origen y de destino. [Entrega #82](https://github.com/brayan11-ga/Acadex/pull/82)

El 02/12 el migrador aplicó `20261110_01` y `20261115_01` sobre una copia
sintética restaurada. Una segunda ejecución terminó con salida `0` sin aplicar
revisiones. Se comprobó que cada usuario podía tener una sola sesión activa
por tarea, que el grupo existente conservaba el vencimiento `NULL` y que GET
y HEAD devolvían HTTP 200 en ambas sondas. [Ensayo local](respaldo-y-restauracion.md#evidencia-de-recuperación)

## Adopción de una base sin historial

### 1. Crear un respaldo recuperable

Haz un respaldo PostgreSQL antes de cualquier cambio. Guárdalo en una ubicación
segura fuera del repositorio y limita el acceso a quienes administran la base.
Prueba la restauración en una base aislada antes de usar el respaldo para una
recuperación real.

### 2. Preparar una copia aislada

Restaura el respaldo en una base local o de ensayo que no comparta datos ni
volúmenes con producción. Nunca ejecutes la prueba contra Supabase u otro
servicio remoto. Mantén el respaldo montado en solo lectura y no consultes filas
personales; para esta revisión basta con el esquema.

Ejemplo de inspección estructural:

```powershell
pg_dump --schema-only --no-owner --no-privileges --schema=public --dbname=base_aislada --file="$env:TEMP\estructura.sql"
```

Compara también `information_schema`, claves, restricciones `CHECK`, índices,
índices parciales, RLS y políticas, funciones, triggers, vistas y extensiones.
`pg_dump --schema-only` describe objetos; no exporta las filas de las tablas.

### 3. Resolver diferencias antes de marcar la revisión

No uses `stamp` si hay diferencias estructurales sin resolver. Añade una
migración revisada para diferencias que deban pertenecer al esquema. En este
proyecto, RLS de las tablas de negocio se conserva como configuración propia de
Supabase y no se agrega a Alembic.

### 4. Permitir `stamp` de forma controlada

La guardia de `backend/alembic/env.py` bloquea `stamp` si falta la opción
explícita. Solo después de comparar y aprobar el esquema, define
`ALEMBIC_ALLOW_ADOPT_EXISTING=1` en la sesión actual de PowerShell. La variable
no permite `upgrade`, `downgrade` ni otros comandos sobre una base sin historial.

### 5. Registrar y verificar la revisión

Después de aprobar el esquema y habilitar el paso anterior, sustituye
`<REVISION_COMPATIBLE>` por la revisión exacta que coincide con el catálogo.
Ejecuta los comandos desde `backend/` con la conexión dirigida a la base aislada.

En Bash, limita la autorización al comando que registra la revisión.

~~~bash
ALEMBIC_ALLOW_ADOPT_EXISTING=1 python -m alembic stamp '<REVISIÓN_COMPATIBLE>'
python -m alembic current
~~~

Para PowerShell, sigue la [secuencia con comprobación de salida](#c-comparar-adoptar-y-verificar). Si ya preparaste el entorno y configuraste la variable de adopción, el registro y su comprobación son los siguientes.

```powershell
alembic stamp '<REVISION_COMPATIBLE>'
alembic current
```

`current` debe mostrar la revisión compatible aprobada. Si `heads` indica una
revisión posterior, revisa su SQL y aplica el procedimiento de actualización
por separado. Después de completar la actualización prevista, valida
`/health/ready` y ejecuta registro, inicio de sesión y creación de tarea con
datos de prueba sintéticos.

### 6. Activar RLS en la tabla de control de Alembic

Para una tabla de historial recién registrada, aplica RLS si lo exige la
configuración aprobada del destino.

```sql
ALTER TABLE public.alembic_version ENABLE ROW LEVEL SECURITY;
```

El comando se ejecutó correctamente en `acadex_copia`; el catálogo confirmó
RLS activo en `public.alembic_version`. Esa prueba local usó un superusuario,
que omite RLS. Ejecuta el comando con el rol propietario de la tabla y valida
por separado los permisos del rol de migración de Supabase.

## Adopción de una base sin historial desde PowerShell

Usa este procedimiento si la base autorizada requiere adopción. Ensaya primero
en una copia aislada. El respaldo debe quedar fuera del repositorio y con
acceso restringido.

### A. Preparar el entorno y revisar el destino

Desde la raíz del repositorio, conserva `backend/.env` si ya existe. Si falta,
copia la plantilla y configúrala localmente; no la agregues a Git:

```powershell
if (-not (Test-Path backend/.env)) {
    Copy-Item backend/.env.example backend/.env
}
```

Configura `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_NAME` y `DB_PASSWORD` para la
base autorizada. Puedes introducirlos en la sesión actual sin poner la
contraseña en un comando guardado:

```powershell
$env:DB_HOST = Read-Host 'DB_HOST del destino aprobado'
$env:DB_PORT = Read-Host 'DB_PORT del destino aprobado'
$env:DB_USER = Read-Host 'DB_USER del destino aprobado'
$env:DB_NAME = Read-Host 'DB_NAME del destino aprobado'
$claveSegura = Read-Host 'DB_PASSWORD del destino aprobado' -AsSecureString
$punteroClave = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($claveSegura)
try {
    $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($punteroClave)
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($punteroClave)
    Remove-Variable claveSegura, punteroClave
}
```

La contraseña se mantiene en memoria de la sesión para que la lea Alembic; no
la escribas en el historial, en la URL de conexión ni en un archivo versionado.
Las demás opciones requeridas por la aplicación deben estar configuradas en
`backend/.env` o en variables protegidas de esa sesión. Antes de seguir,
confirma por un canal seguro que el host y nombre de base corresponden al
destino aprobado. No imprimas la contraseña ni una URL con credenciales.

### B. Crear y comprobar el respaldo

Elige una carpeta segura fuera del repositorio. `pg_dump` pedirá la contraseña
sin incluirla en el comando:

```powershell
$respaldo = Join-Path $env:USERPROFILE "acadex-antes-alembic-$(Get-Date -Format yyyyMMdd-HHmmss).dump"
pg_dump --host $env:DB_HOST --port $env:DB_PORT --username $env:DB_USER --dbname $env:DB_NAME --password --format=custom --no-owner --no-privileges --schema=public --file $respaldo
if ($LASTEXITCODE -ne 0) { throw 'pg_dump falló; no continúes con stamp.' }
if (-not (Test-Path $respaldo) -or (Get-Item $respaldo).Length -le 0) { throw 'El respaldo no existe o está vacío.' }
```

Guarda el respaldo fuera del repositorio, restringe su acceso y verifica que el
archivo exista y tenga tamaño mayor que cero. Para restaurarlo, usa una base
aislada y sigue la sección de comparación; nunca pruebes la restauración encima
de la base que estás protegiendo.

### C. Comparar, adoptar y verificar

Instala las dependencias del backend según `backend/requirements.txt` y trabaja
desde `backend/`. Si aún no hay un entorno virtual local, créalo. Estos comandos
no cambian archivos versionados:

```powershell
Set-Location backend
if (-not (Test-Path .venv\Scripts\python.exe)) { py -m venv .venv }
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Compara primero la estructura completa de la base objetivo con una referencia
vacía migrada a la revisión compatible. No leas filas personales. Si falta o
difiere un objeto, resuelve la diferencia antes de adoptar.

En la misma sesión de PowerShell, sustituye `<REVISION_COMPATIBLE>` por la
revisión exacta comprobada:

```powershell
$env:ALEMBIC_ALLOW_ADOPT_EXISTING = '1'
.\.venv\Scripts\python.exe -m alembic stamp '<REVISION_COMPATIBLE>'
$resultadoStamp = $LASTEXITCODE
$env:ALEMBIC_ALLOW_ADOPT_EXISTING = $null
if ($resultadoStamp -ne 0) { throw 'stamp falló; detén el procedimiento.' }
.\.venv\Scripts\python.exe -m alembic current
if ($LASTEXITCODE -ne 0) { throw 'No se pudo verificar alembic current.' }
```

`current` debe mostrar la revisión compatible aprobada. Si hay revisiones
posteriores, prepara su actualización por separado. La variable de adopción
se retira al terminar `stamp`.

Si el destino exige RLS en la tabla de historial recién registrada, aplícalo
con el rol propietario. Introduce la contraseña cuando `psql` la solicite.

```powershell
psql --host $env:DB_HOST --port $env:DB_PORT --username $env:DB_USER --dbname $env:DB_NAME --password --command "ALTER TABLE public.alembic_version ENABLE ROW LEVEL SECURITY;"
if ($LASTEXITCODE -ne 0) { throw 'No se pudo activar RLS en alembic_version.' }
psql --host $env:DB_HOST --port $env:DB_PORT --username $env:DB_USER --dbname $env:DB_NAME --password --command "SELECT relrowsecurity FROM pg_catalog.pg_class WHERE oid = 'public.alembic_version'::regclass;"
```

La consulta de verificación lee solo el catálogo de PostgreSQL, no filas de la
aplicación; debe devolver `t`. Comprueba también `/health/ready` y operaciones
de la aplicación en un entorno controlado. La prueba con el usuario superusuario
local no valida los permisos RLS de los roles de Supabase.

### D. Reversión del registro de adopción

Si necesitas retirar solo el registro de Alembic, conéctate a la base correcta
como propietario y ejecuta:

```sql
DROP TABLE public.alembic_version;
```

Esto elimina únicamente la tabla de seguimiento de Alembic. No deshace cambios
de esquema ni borra datos de las tablas Acadex. No uses `CASCADE`. Luego detén
cualquier despliegue y vuelve a comparar el esquema antes de decidir el
siguiente paso. Para revertir cambios de una migración, evalúa esa migración por
separado o restaura el respaldo; borrar `alembic_version` no la revierte.
Al terminar o abortar, cierra esta sesión de PowerShell para retirar las
credenciales temporales de su entorno.

## Recuperación

Detén el despliegue si falla una comparación o una verificación. `stamp` cambia
el historial de Alembic, no revierte ni repara el esquema. Para volver a un
estado conocido, restaura el respaldo previo en una base nueva, verifica su
esquema y disponibilidad, y sigue el procedimiento aprobado para dirigir la
aplicación a esa base. No uses `alembic downgrade` como reversión automática de
un `stamp`: no deshace los cambios de esquema que pudieran existir antes.

Si ya se ejecutó una migración con cambios de esquema, evalúa por separado si
es seguro revertirla; puede haber datos nuevos que se perderían. Prefiere
restaurar el respaldo o preparar una migración correctiva revisada.

## Glosario

- **Migración:** instrucciones versionadas que cambian el esquema de una base.
- **Revisión (`revision`):** identificador de una migración.
- **Head:** última revisión disponible en la cadena de migraciones.
- **`stamp`:** registra una revisión como aplicada sin ejecutar sus cambios SQL.
- **`upgrade`:** ejecuta los cambios pendientes hasta una revisión.
- **RLS:** seguridad por filas de PostgreSQL; limita qué filas puede leer o
  cambiar cada rol.
- **Idempotente:** operación que se puede repetir sin causar un segundo cambio
  ni fallar porque el objeto ya existe.
- **DDL:** sentencias SQL que describen o cambian la estructura de la base.
- **Trigger:** acción automática que PostgreSQL ejecuta ante ciertos cambios.
