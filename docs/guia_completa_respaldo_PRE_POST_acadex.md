# Guía completa de respaldo manual PRE y continuación POST de ACADEX

Este documento reúne los dos procedimientos en el orden solicitado: primero el respaldo manual PRE y, a continuación, la guía POST de restauración y verificación.

---

# Respaldo manual PRE de ACADEX

## Objetivo

Realizar una copia manual de la información de ACADEX antes de continuar
con las demás actividades. Este procedimiento incluye:

-   La base de datos PostgreSQL alojada en Supabase.
-   Los archivos adjuntos guardados en Supabase Storage.
-   La comprobación de que los respaldos se hayan generado y copiado
    correctamente.

> **Alcance:** esta guía documenta únicamente el respaldo manual PRE. No
> incluye el procedimiento de restauración ni el respaldo manual POST
> realizado por el compañero.

------------------------------------------------------------------------

## 1. Preparar la carpeta del respaldo

Abrir PowerShell y ubicarse en la carpeta donde se guardará el respaldo.
En nuestro caso, se utilizó una carpeta con fecha y hora:

``` powershell
$backup = "C:\Users\sena\acadex-backups\2026-12-01_15-22-41"
New-Item -ItemType Directory -Path $backup -Force
```

**¿Qué hace?**

-   `$backup` guarda la ruta donde quedarán los archivos.
-   `New-Item` crea la carpeta.
-   `-ItemType Directory` indica que se creará una carpeta.
-   `-Force` evita errores si la carpeta ya existe.

Usar la ruta real de la carpeta de la sesión que se está realizando.

------------------------------------------------------------------------

## 2. Preparar la conexión con PostgreSQL

Se configuraron las variables de entorno para que las herramientas de
PostgreSQL supieran a qué servidor conectarse:

``` powershell
$env:PGHOST = "aws-0-us-east-1.pooler.supabase.com"
$env:PGPORT = "5432"
$env:PGDATABASE = "postgres"
$env:PGUSER = "postgres.rvzpzfjmcypehwcglijj"
$env:PGSSLMODE = "require"
```

**¿Qué significa cada variable?**

  Variable       Función
  -------------- ------------------------------------------
  `PGHOST`       Dirección del servidor de PostgreSQL.
  `PGPORT`       Puerto utilizado para la conexión.
  `PGDATABASE`   Base de datos a la que nos conectamos.
  `PGUSER`       Usuario de conexión de Supabase.
  `PGSSLMODE`    Exige una conexión cifrada mediante SSL.

La contraseña se solicita de forma interactiva cuando se ejecuta
`psql -W` o `pg_dump -W`. No se debe escribir ni guardar la contraseña
dentro de esta guía.

### Comprobar la conexión

``` powershell
psql -W -c "SELECT current_database(), current_user, version();"
```

-   `psql` inicia el cliente de PostgreSQL.
-   `-W` solicita la contraseña.
-   `-c` ejecuta la instrucción indicada y termina.
-   La consulta muestra la base de datos, el usuario y la versión del
    servidor.

Si aparece la información de PostgreSQL, la conexión funcionó. Si
aparece un error de autenticación, revisar la contraseña y los datos de
conexión antes de continuar.

------------------------------------------------------------------------

## 3. Generar el respaldo de la base de datos

Ejecutar:

``` powershell
pg_dump -W `
    --format=custom `
    --no-owner `
    --no-privileges `
    --schema=public `
    --verbose `
    --file="$backup\acadex.dump"
```

**¿Qué hace cada opción?**

  -----------------------------------------------------------------------
  Opción                              Función
  ----------------------------------- -----------------------------------
  `pg_dump`                           Genera una copia de la base de
                                      datos.

  `-W`                                Solicita la contraseña.

  `--format=custom`                   Guarda el respaldo en formato
                                      personalizado de PostgreSQL.

  `--no-owner`                        No conserva los propietarios
                                      originales de los objetos.

  `--no-privileges`                   No incluye las instrucciones de
                                      permisos originales.

  `--schema=public`                   Respalda el esquema `public`.

  `--verbose`                         Muestra el progreso y los objetos
                                      que se van procesando.

  `--file`                            Indica dónde guardar el archivo
                                      generado.
  -----------------------------------------------------------------------

El resultado es `acadex.dump`, que contiene la estructura y los datos
incluidos en el esquema `public`.

Comprobar que el archivo exista y tenga tamaño:

``` powershell
Get-Item "$backup\acadex.dump"
```

También se puede revisar el contenido del índice del respaldo:

``` powershell
pg_restore --list "$backup\acadex.dump"
```

Este comando muestra los objetos incluidos en el archivo, como tablas,
secuencias, restricciones e índices.

------------------------------------------------------------------------

## 4. Preparar la conexión con Supabase Storage mediante rclone

Para descargar los archivos adjuntos se utilizó `rclone`, configurándolo
con las credenciales S3 de Supabase Storage mediante variables de
entorno.

``` powershell
$env:RCLONE_CONFIG_ACADEX_TYPE = "s3"
$env:RCLONE_CONFIG_ACADEX_PROVIDER = "Other"
$env:RCLONE_CONFIG_ACADEX_ENV_AUTH = "false"
$env:RCLONE_CONFIG_ACADEX_FORCE_PATH_STYLE = "true"
```

Luego se ingresaron los datos de conexión:

``` powershell
$env:RCLONE_CONFIG_ACADEX_ENDPOINT = Read-Host "Endpoint S3"
$env:RCLONE_CONFIG_ACADEX_REGION = Read-Host "Region S3"
$env:RCLONE_CONFIG_ACADEX_ACCESS_KEY_ID = Read-Host "Access Key ID"
```

El endpoint utilizado en este proyecto fue:

``` text
https://rvzpzfjmcypehwcglijj.storage.supabase.co/storage/v1/s3
```

La región utilizada fue:

``` text
us-east-1
```

La clave secreta se solicitó de forma protegida:

``` powershell
$secreto = Read-Host "Secret Access Key" -AsSecureString
if ($null -eq $secreto -or $secreto.Length -eq 0) {
    throw "La clave esta vacia"
}

$credencial = New-Object System.Management.Automation.PSCredential("s3", $secreto)
$env:RCLONE_CONFIG_ACADEX_SECRET_ACCESS_KEY = $credencial.GetNetworkCredential().Password

Remove-Variable secreto, credencial
```

**¿Qué hace este bloque?**

-   `Read-Host` solicita los datos sin escribirlos directamente en el
    script.
-   `-AsSecureString` recibe la clave secreta como texto protegido
    durante su captura.
-   `PSCredential` permite obtener la clave para asignarla a la variable
    que utiliza rclone.
-   `Remove-Variable` elimina las variables temporales de PowerShell.

Las credenciales deben obtenerse desde la configuración S3 de Supabase
Storage. No compartirlas ni incluirlas en archivos del proyecto,
capturas o repositorios.

------------------------------------------------------------------------

## 5. Comprobar el acceso al almacenamiento

Primero, listar los buckets:

``` powershell
rclone lsd acadex:
```

En nuestro caso, apareció el bucket:

``` text
acadex-adjuntos
```

Después, consultar la cantidad y el tamaño de los archivos:

``` powershell
rclone size acadex:acadex-adjuntos
```

El resultado de esta ejecución fue:

-   **Objetos:** 9
-   **Tamaño:** 6.081 MiB (6.376.671 bytes)

Esto permitió comprobar que rclone podía acceder al bucket antes de
descargar su contenido.

------------------------------------------------------------------------

## 6. Descargar los archivos adjuntos

Crear la carpeta local y copiar los archivos:

``` powershell
New-Item -ItemType Directory -Path "$backup\acadex-adjuntos" -Force

rclone copy acadex:acadex-adjuntos "$backup\acadex-adjuntos" --progress

if ($LASTEXITCODE -ne 0) {
    throw "Error al copiar Storage"
}
```

**¿Qué hace cada comando?**

-   `New-Item` crea la carpeta local para los adjuntos.
-   `rclone copy` copia el contenido del bucket hacia esa carpeta.
-   `--progress` muestra el avance de la transferencia.
-   `$LASTEXITCODE` contiene el código de salida del último programa
    ejecutado.
-   Si el código no es `0`, se detiene el procedimiento mostrando un
    error.

La copia final queda dentro de la carpeta `acadex-adjuntos`.

------------------------------------------------------------------------

## 7. Verificar que los archivos se copiaron correctamente

Primero, consultar el tamaño de la copia local:

``` powershell
rclone size "$backup\acadex-adjuntos"
```

Después, comparar el origen con la copia descargada:

``` powershell
rclone check acadex:acadex-adjuntos "$backup\acadex-adjuntos" --download
```

Y comprobar el resultado:

``` powershell
if ($LASTEXITCODE -ne 0) {
    throw "Los archivos no coinciden"
}
```

**¿Qué hace `rclone check`?**

Compara los archivos del bucket con los archivos locales. La opción
`--download` hace que rclone descargue el contenido para realizar la
comprobación, en lugar de depender únicamente de los metadatos
disponibles.

En nuestra ejecución obtuvimos:

``` text
0 differences found
9 matching files
```

Esto indica que los nueve archivos copiados coincidieron con los del
almacenamiento de origen.

------------------------------------------------------------------------

## 8. Generar las huellas SHA-256 y el inventario

Se generó una huella SHA-256 del respaldo de PostgreSQL:

``` powershell
Get-FileHash "$backup\acadex.dump" -Algorithm SHA256 |
    Select-Object Algorithm, Hash |
    Out-File "$backup\sha256.txt" -Encoding utf8
```

También se generaron las huellas de los archivos adjuntos:

``` powershell
rclone hashsum SHA256 "$backup\acadex-adjuntos" |
    Out-File "$backup\sha256-storage.txt" -Encoding utf8
```

**¿Para qué sirven?**

SHA-256 genera una huella digital del contenido de los archivos. Esta
huella permite detectar cambios posteriores si se vuelve a calcular y
comparar con la original.

Se creó además un inventario de los archivos descargados:

``` powershell
rclone lsjson "$backup\acadex-adjuntos" --recursive --files-only |
    Out-File "$backup\inventario-storage.json" -Encoding utf8
```

-   `lsjson` lista los archivos en formato JSON.
-   `--recursive` incluye los archivos de las subcarpetas.
-   `--files-only` excluye las carpetas.
-   `Out-File` guarda el resultado en `inventario-storage.json`.

------------------------------------------------------------------------

## 9. Revisar el contenido de la carpeta del respaldo

Ejecutar:

``` powershell
Get-ChildItem $backup
```

La carpeta debe contener los siguientes elementos:

``` text
2026-12-01_15-22-41/
│
├── acadex.dump
├── acadex-adjuntos/
│   └── (los 9 archivos descargados)
├── sha256.txt
├── sha256-storage.txt
└── inventario-storage.json
```

Para abrir la carpeta en el Explorador de Windows:

``` powershell
explorer.exe $backup
```

------------------------------------------------------------------------

## 10. Comprobar que el dump se puede leer

Como comprobación adicional, ejecutar:

``` powershell
pg_restore --file=NUL "$backup\acadex.dump"
```

Consultar el código de salida:

``` powershell
$LASTEXITCODE
```

Si devuelve `0`, `pg_restore` pudo leer el archivo sin reportar errores.

Esta prueba no restaura la base de datos ni sustituye una restauración
de prueba. Solo comprueba que el archivo de respaldo puede ser leído por
la herramienta.

------------------------------------------------------------------------

## 11. Limpiar las credenciales temporales

Al terminar las comprobaciones, eliminar las variables de entorno
utilizadas por rclone:

``` powershell
Get-ChildItem Env:RCLONE_CONFIG_ACADEX_* |
    Remove-Item
```

Y, si se hubiera utilizado, eliminar también la variable de contraseña
de PostgreSQL:

``` powershell
Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
```

Esto limpia las variables de la sesión actual de PowerShell. No elimina
los archivos de respaldo.

------------------------------------------------------------------------

## Resultado del respaldo manual PRE

En el procedimiento realizado se consiguió:

-   Generar el archivo `acadex.dump` de PostgreSQL.
-   Consultar su contenido mediante `pg_restore --list`.
-   Conectarse a Supabase Storage con rclone.
-   Descargar los nueve archivos adjuntos.
-   Comprobar que no hubiera diferencias entre el origen y la copia
    local.
-   Generar las huellas SHA-256.
-   Crear un inventario JSON de los archivos.
-   Revisar que los archivos del respaldo estuvieran en la carpeta
    local.

**Importante:** el respaldo de la base de datos y la descarga de Storage
son operaciones separadas. Si los datos cambian mientras se ejecutan,
las dos copias podrían no representar exactamente el mismo instante.
Además, las huellas SHA-256 generadas sirven como referencia para
verificaciones posteriores; generarlas por sí solas no demuestra que la
copia sea idéntica al origen.

**Fin de la guía del respaldo manual PRE.**

---

## Continuación: POST — guía de restauración y comprobación de ACADEX

A continuación se presenta el procedimiento complementario elaborado por el compañero. Esta sección continúa la guía después del respaldo manual PRE.

### Guía: respaldo y restauración de la base de datos de Acadex (Supabase)

Resumen de todo lo trabajado hasta ahora: conceptos, preparación, restauración paso a paso (PowerShell y Linux), archivos adjuntos, errores que aparecieron y la teoría para automatizarlo.

> **Regla de oro:** todo esto se hace en un proyecto de Supabase **de práctica**. Nunca se restaura sobre la base real de Acadex.

---

## 1. Conceptos básicos

**Respaldo (backup):** copia de los datos guardada aparte, para recuperarlos si algo sale mal. Analogía: Acadex es un colegio y la base de datos es el archivo con las carpetas de los estudiantes. El respaldo son las fotocopias guardadas en *otro edificio*.

**Regla 3-2-1:** 3 copias, en 2 tipos de lugares distintos, 1 fuera del servidor principal.

**Un respaldo que nunca se ha restaurado es una esperanza.** Por eso se prueba restaurándolo.

| | Manual | Automático |
|---|---|---|
| Quién lo dispara | Una persona, cuando decide | Un programa, con horario |
| Ventaja | Control total (por ejemplo, antes de una migración) | No depende de la memoria |
| Riesgo | Se olvida | Puede fallar en silencio si nadie lo vigila |

**Migraciones vs. respaldo:** las migraciones son los *planos* (crean tablas vacías); el respaldo es la *foto de la casa ya habitada* (tablas y datos). Para restaurar no se necesitan las migraciones: el respaldo ya trae la tabla `alembic_version`.

**Base de datos vs. archivos (Storage):** son dos respaldos que van juntos.
- La base guarda el **catálogo** (la tabla `archivos` con `nombre`, `tipo`, `ruta`...).
- Supabase Storage guarda los **archivos** de verdad, en un almacenamiento aparte.
- `pg_dump` del esquema `public` **no incluye** los archivos de Storage.

---

## 2. Preparación

### 2.1 Proyecto de práctica en Supabase
1. Cuenta nueva en supabase.com (con GitHub). Crear una organización (plan Free).
2. **New project**: nombre (por ejemplo `Pruebas de Respaldo`), contraseña de la base y región.
3. **Contraseña:** solo letras (sin tildes ni ñ) y números, larga. Los símbolos (`@ # / : ? %`) y la ñ rompen la cadena de conexión. Guárdala en un lugar privado.
4. En *Seguridad* se puede desmarcar la API de datos: el backend se conecta directo a PostgreSQL y no la usa.
5. Anota el **project ref** (el código dentro de la URL, antes de `.supabase.co`). Se escribe `[REF]` en esta guía.

### 2.2 Cadena de conexión
Dashboard del proyecto > **Connect** > pestaña **Direct** > método **Session pooler**. Tiene esta forma:

```
postgresql://postgres.[REF]:[CLAVE]@aws-1-us-east-2.pooler.supabase.com:5432/postgres
```

- Usuario: `postgres.[REF]` (con el punto y el código).
- Debe terminar en `:5432/postgres`.
- **No uses Transaction pooler (puerto 6543):** rompe `pg_dump`/`pg_restore`.
- **No uses Direct connection (`db.[REF].supabase.co`)** en redes sin IPv6 (como la del SENA): da `Name or service not known`.
- Guárdala en un lugar privado. No la subas al repo ni la pegues en chats.

### 2.3 Herramientas
Se necesitan `pg_restore` y `psql` (PostgreSQL client tools). No hace falta un servidor local.

- Versión: `pg_restore` debe ser **igual o mayor** que el `pg_dump` que hizo el respaldo (el último respaldo se hizo con 17.12). Sirve 17 o 18.
- Windows: instalar PostgreSQL y dejar solo **Command Line Tools**. Al final, si aparece *Stack Builder*, pulsar Cancel.
- Si `pg_restore` no se reconoce, agregar la carpeta `bin` al PATH (por ejemplo `C:\Program Files\PostgreSQL\18\bin`). En PowerShell, solo para esa ventana:
  ```powershell
  $env:Path += ";C:\Program Files\PostgreSQL\18\bin"
  ```
- Verificar: `pg_restore --version`.

### 2.4 Qué trae el respaldo
Una carpeta en Drive con fecha (por ejemplo `2026-11-24_15-19-57`):

| Archivo | Qué es |
|---|---|
| `acadex.dump` | El respaldo de la base (formato custom, solo esquema `public`) |
| `acadex-adjuntos/` | Los archivos físicos, en carpetas numeradas (`2/archivo.docx`, `9/archivo.pdf`...) |
| `sha256.txt` | Sumas de comprobación para verificar la descarga |
| `informacion-backup.txt` | Datos del respaldo (nombre del bucket, conteos) |
| `catalogo-postgresql.txt`, `inventario-storage.json`, `referencias-adjuntos.csv` | Inventarios para verificar |

`acadex_backup.dump` (suelto, fuera de la carpeta con fecha) es el respaldo viejo y **no se usa**.

---

## 3. Restauración paso a paso (Windows, PowerShell)

> **Importante:** todo va en **PowerShell**, no en CMD. El prompt de PowerShell empieza con `PS`. Si ves `C:\Users\sena>` sin `PS`, escribe `powershell` y pulsa Enter.

### Paso 1: bajar y descomprimir
Drive baja la carpeta como `.zip` (a veces partido en varios: `-001`, `-002`).
```powershell
mkdir C:\respaldos
Get-ChildItem "$env:USERPROFILE\Downloads\acadex-backups*.zip" | ForEach-Object { Expand-Archive -Path $_.FullName -DestinationPath C:\respaldos -Force }
Get-ChildItem C:\respaldos -Recurse -Filter acadex.dump | Select-Object -ExpandProperty FullName
```
El último comando muestra la ruta exacta del `acadex.dump`. Si salen dos, usa la carpeta con la fecha más reciente. Define la carpeta (sin el `\acadex.dump` final):
```powershell
$R = "C:\respaldos\RUTA_DE_LA_CARPETA_CON_FECHA"
dir $R
```
Abre `informacion-backup.txt` (`notepad "$R\informacion-backup.txt"`) y anota el **nombre del bucket** y los **conteos por tabla**.

### Paso 2: comprobar que la descarga no se dañó
```powershell
Get-Content "$R\sha256.txt"
Get-FileHash "$R\acadex.dump" -Algorithm SHA256
```
El código del `.dump` debe ser igual al de `sha256.txt`.

### Paso 3: conectar al proyecto de práctica
Comillas **simples**. Después se limpia la pantalla porque la línea muestra la clave.
```powershell
$env:DB_URL = 'postgresql://postgres.[REF]:TU_CLAVE@aws-1-us-east-2.pooler.supabase.com:5432/postgres'
cls
psql "$env:DB_URL" -c "SELECT version();"
```
Debe responder `PostgreSQL 17...`. Eso confirma conexión y contraseña. Si se cuelga, la red bloquea el puerto 5432 (usar el plan B: otro PC o el celular como punto de acceso).

Alternativa sin armar la URL (útil si la clave tiene símbolos):
```powershell
$env:PGPASSWORD = 'TU_CLAVE'
psql -h aws-1-us-east-2.pooler.supabase.com -p 5432 -U postgres.[REF] -d postgres -c "SELECT version();"
```

### Paso 4 (solo si la base ya tiene datos): mostrar el estado "antes"
```powershell
psql "$env:DB_URL" -c "SELECT 'usuarios' AS tabla, count(*) FROM usuarios UNION ALL SELECT 'tareas', count(*) FROM tareas UNION ALL SELECT 'grupos', count(*) FROM grupos UNION ALL SELECT 'archivos', count(*) FROM archivos;"
```

### Paso 5 (solo si ya había datos): vaciar la base
**Esto borra todo `public`.** Confirmar que la cadena tiene el `[REF]` del proyecto de práctica.
```powershell
psql "$env:DB_URL" -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
psql "$env:DB_URL" -c "\dt"
```
El segundo debe decir que no encontró relaciones. La primera vez, con el proyecto recién creado, este paso no hace falta.

### Paso 6: vaciar el bucket de archivos (solo si ya había)
`DROP SCHEMA` **no toca Storage**. En el dashboard: Storage > el bucket > seleccionar las carpetas y borrarlas. Dejar el bucket creado y vacío.

### Paso 7: inspeccionar y restaurar
Ver el contenido sin restaurar nada:
```powershell
pg_restore -l "$R\acadex.dump" | Select-Object -First 15
```
En el encabezado: `Dumped from database version: 17.x`. Luego restaurar:
```powershell
pg_restore --no-owner --no-privileges --verbose -d "$env:DB_URL" "$R\acadex.dump" 2>&1 | Tee-Object -FilePath C:\respaldos\restore.log
Select-String -Path C:\respaldos\restore.log -Pattern "error"
```
- `--no-owner --no-privileges`: ignora dueños y permisos del servidor original, que no existen en el proyecto nuevo.
- En Windows PowerShell **es normal el texto en rojo**: `pg_restore` escribe su progreso por el canal de errores.
- Lo único esperado en el `Select-String` es `schema "public" already exists` (1 error ignorado). Es inofensivo.

### Paso 8: verificar la base
```powershell
psql "$env:DB_URL" -c "SELECT 'usuarios' AS tabla, count(*) FROM usuarios UNION ALL SELECT 'tareas', count(*) FROM tareas UNION ALL SELECT 'grupos', count(*) FROM grupos UNION ALL SELECT 'archivos', count(*) FROM archivos;"
```
Comparar con `informacion-backup.txt`. Si el respaldo es más nuevo que el anterior, los números cambian. Revisar también el **Table Editor** del dashboard (esquema `public`).

Conteo de todas las tablas:
```powershell
psql "$env:DB_URL" -c "SELECT table_name, (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', table_schema, table_name), false, true, '')))[1]::text::int AS filas FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' ORDER BY 1;"
```
Que las tablas coincidan entre sí también es buena señal (por ejemplo, tantos `perfiles` como `usuarios`). Que algunas tablas estén en 0 es normal (`notificaciones`, `tokens_temporales`...).

### Paso 9: cargar los archivos adjuntos
Ver qué rutas espera la base:
```powershell
psql "$env:DB_URL" -c "SELECT id_archivo, id_tarea, tipo, ruta FROM archivos ORDER BY 1;"
```
Las rutas tienen la forma `2/e0fe6d74....docx` (carpeta/nombre). En el dashboard:
1. **Storage > New bucket** con el nombre exacto de `informacion-backup.txt` (en la práctica fue `acadex-adjuntos`) y la **misma visibilidad** (público o privado) que el original.
2. Subir el **contenido** de la carpeta `acadex-adjuntos` (las carpetas `2`, `9`, `10`... directo en la raíz del bucket, sin carpeta extra). Si aparece **Upload folder**, usarlo; si no, arrastrar las carpetas.
3. Verificar: la cantidad de archivos igual a las filas de `archivos`; las rutas coinciden con las de la consulta; abrir dos o tres (un PDF, un JPG, un DOCX).

### Paso 10: limpiar el PC (si es compartido)
```powershell
Remove-Item -Recurse -Force C:\respaldos
```
Cerrar PowerShell (así desaparecen `DB_URL` y la clave), cerrar la sesión de Supabase en el navegador, borrar el `.zip` de Descargas y vaciar la papelera. No guardar la contraseña en DBeaver, el navegador ni notas del equipo. El `.dump` tiene datos reales de usuarios: **nunca va al repositorio** (agregar `*.dump` y `.env` al `.gitignore`).

---

## 4. Equivalencias en Linux

Mismos comandos de `psql` y `pg_restore`; cambia la sintaxis:

| Cosa | Linux (bash) | Windows (PowerShell) |
|---|---|---|
| Variable | `export DB_URL='...'` | `$env:DB_URL = '...'` |
| Usar la variable | `"$DB_URL"` | `"$env:DB_URL"` |
| Ruta del archivo | `~/respaldos/x.dump` | `C:\respaldos\x.dump` |
| Comillas de la cadena | simples | simples |
| Guardar log | `2>&1 \| tee restore.log` | `2>&1 \| Tee-Object -FilePath restore.log` |
| Buscar errores | `grep -i "error" restore.log` | `Select-String -Path restore.log -Pattern "error"` |
| Verificar descarga | `sha256sum -c sha256.txt` | `Get-FileHash ... -Algorithm SHA256` |

Cómo saber si un comando salió bien en Linux (no pinta errores de rojo): si no imprime nada, normalmente salió bien; `echo $?` muestra `0` si fue éxito.

Comprobar que la variable está definida sin mostrar la clave:
```bash
[ -n "$DB_URL" ] && echo "definida" || echo "vacía"
```

DBeaver sirve para **ver** los datos, no para restaurar: nueva conexión PostgreSQL con host `aws-1-us-east-2.pooler.supabase.com`, puerto `5432`, base `postgres`, usuario `postgres.[REF]` y la contraseña. Pestaña **ER Diagram** para ver las relaciones entre tablas.

---

## 5. Cómo se suelen respaldar los archivos de Storage

- **Manual (dashboard):** válido con pocos archivos. Descargar del bucket y volver a subir respetando carpetas y nombres.
- **Profesional (S3):** Supabase Storage expone un endpoint compatible con S3. Se copia con el AWS CLI o `rclone`, y se puede automatizar. Se generan claves S3 en la configuración de Storage del proyecto (son como una contraseña: control total).
  ```powershell
  $env:AWS_ACCESS_KEY_ID = 'TU_ACCESS_KEY'
  $env:AWS_SECRET_ACCESS_KEY = 'TU_SECRET'
  aws s3 sync "$R\acadex-adjuntos" s3://NOMBRE_BUCKET --endpoint-url https://[REF].storage.supabase.co/storage/v1/s3 --region us-east-2
  ```
  Para respaldar es lo mismo con origen y destino invertidos.
- **Consistencia:** hacer el `pg_dump` y la copia de archivos **en la misma corrida**, para que describan el mismo momento.
- **No restaurar `storage.objects` por SQL**; subir los archivos por el dashboard o por S3 y dejar que Supabase cree sus metadatos.

---

## 6. Errores que aparecieron y cómo se resolvieron

| Mensaje o síntoma | Causa | Solución |
|---|---|---|
| `No such file or directory` al usar `file`/`pg_restore` | Nombre o extensión incorrectos (por ejemplo, `.dump`) | `ls -la ~/respaldos` y usar el nombre real |
| `no existe el rol «miguel»` (Linux) | `DB_URL` vacía (terminal nueva); `psql` probó el PostgreSQL local | Volver a definir `DB_URL` y verificar con `[ -n "$DB_URL" ]` |
| `pg_restore` no se reconoce (Windows) | La carpeta `bin` no está en el PATH | Agregarla al PATH |
| `$env:...`, `$R` o `Expand-Archive` "no se reconoce como comando" | Estás en **CMD**, no en PowerShell | Escribir `powershell` y Enter (el prompt debe decir `PS`) |
| `Name or service not known` | Se usó la cadena **Direct** (solo IPv6) | Usar **Session pooler** (`aws-1-...pooler.supabase.com`, usuario `postgres.[REF]`) |
| `password authentication failed` | Clave con ñ/tildes/símbolos, recién cambiada o mal copiada | Resetear la clave a solo letras y números, esperar un minuto, copiarla directo del botón Copy |
| `schema "public" already exists` | Aviso inofensivo; el esquema ya existía | Ignorar (1 error ignorado) |
| Muchos errores "already exists" | No se vació la base antes de restaurar de nuevo | Paso 5 y repetir |
| `unsupported version (1.16)` | `pg_restore` anterior a 17 | Instalar versión 17 o 18 |
| Se cuelga la conexión | La red bloquea el puerto 5432 | Otro PC, o el celular como punto de acceso |
| `\dt` o la base se ve vacía tras restaurar | Se restauró en otro proyecto, o falló el paso 7 | Revisar `restore.log` y el `[REF]` de la cadena |

---

## 7. Teoría: automatizar la restauración

Automatizar es escribir los pasos manuales en un script que corra solo y siempre igual.

**Un buen script debe ser:** repetible (vaciar antes de restaurar, `sync` para archivos), con frenos de seguridad (se niega a correr si el destino no es el proyecto de práctica) y claro al fallar (se detiene y avisa).

**Dónde puede correr:**

| Opción | A favor | En contra |
|---|---|---|
| Script local (PowerShell `.ps1`) | Simple de entender | Cada PC necesita las herramientas |
| GitHub Actions | No se instala nada; igual para todos | Hay que manejar secretos y YAML |
| Docker | Mismo entorno en cualquier PC | Suele no poder instalarse en PC compartidos del SENA |

**Qué debe estar listo:**
- `pg_restore`/`psql` 17+, y para archivos el AWS CLI o `rclone`.
- Cadena de **Session pooler** (los servidores de GitHub solo usan IPv4; Direct es IPv6) y claves S3 del proyecto de práctica.
- **De dónde se baja el respaldo:** un script no puede iniciar sesión en Drive. Necesita un lugar accesible sin intervención (un bucket S3/R2, o una carpeta local fija).
- Si el compañero usó **Cloudflare R2** para el respaldo: R2 es compatible con S3, así que se lee con las mismas herramientas. Hay que pedirle bucket, endpoint (`https://<account-id>.r2.cloudflarestorage.com`), claves de **solo lectura** limitadas a ese bucket, y la ruta del respaldo. No hace falta cuenta propia de Cloudflare.

**Archivos a crear en el repo** (en una carpeta aparte, por ejemplo `scripts/respaldo/`):

| Archivo | Para qué |
|---|---|
| `restaurar.ps1` | Los pasos (verificar, vaciar, restaurar, subir archivos, verificar) |
| `.env.example` | Plantilla con los **nombres** de las variables, sin valores |
| `.gitignore` (agregar líneas) | Bloquear `.env`, `*.dump` y la carpeta de respaldos |
| `.github/workflows/restaurar.yml` | Solo si se usa Actions |
| `README` corto | Cómo usarlo y que **solo apunta al proyecto de práctica** |

**Secretos:** nunca en el script ni en el repo. En un PC, en un `.env` ignorado por Git. En GitHub Actions, en *Secrets*. Una rama aparte sirve para el código, pero **no protege los datos**: un `.dump` subido a cualquier rama queda en el historial de Git para siempre.

**Truco profesional:** probar la restauración en una base **desechable** (un PostgreSQL que se crea y se destruye en minutos) antes de cargar al proyecto de Supabase.

**Pendiente por decidir:** dónde va a correr (PC con PowerShell o GitHub Actions), de dónde se baja el respaldo, y si el script solo restaura o también verifica los conteos contra `informacion-backup.txt`. Recomendación: empezar con un script de PowerShell local y dejar Actions para una segunda etapa.

---

## 8. Guion corto para la demo en vivo

| Paso | Qué decir |
|---|---|
| Verificar descarga | "Compruebo que el archivo no se dañó al bajarlo" |
| Conectar | "Toco el timbre del proyecto para ver que responde" |
| Vaciar | "Dejo el terreno vacío, solo en el proyecto de práctica, nunca en la base real" |
| Inspeccionar y restaurar | "Primero miro qué trae el respaldo y luego lo restauro" |
| Verificar | "Un respaldo no probado es una esperanza: comparo los conteos con los originales" |
| Archivos | "La base tiene las fichas y los archivos van aparte, porque Storage no entra en el `pg_dump`" |

Antes de la demo: cambiar la contraseña si se expuso en algún lado, ensayar el flujo completo una vez, tener un plan B de red, y no proyectar nunca la línea que muestra la contraseña (usar `cls` después de definirla).
