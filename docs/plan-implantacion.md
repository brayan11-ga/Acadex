# Plan de implantación de Acadex

## 1. Información general

Acadex permite organizar tareas académicas individuales y grupales. La interfaz React se publica en Cloudflare Pages. La API FastAPI se ejecuta en Render mediante una imagen Docker y consulta PostgreSQL en Supabase. Supabase Storage guarda los adjuntos en un bucket privado. GitHub Actions copia la base y los adjuntos a Cloudflare R2. [Arquitectura](arquitectura.md) · [Servicios y orígenes](despliegue-nube.md#servicios-y-orígenes).

| Campo | Alcance |
| --- | --- |
| Despliegue inicial | 12 de octubre de 2026, según la fecha aportada para este plan. [Historial de cambios de `main`](https://github.com/brayan11-ga/Acadex/commits/main/?since=2026-10-12&until=2026-10-13). |
| Referencia técnica | Corte del 2 de diciembre de 2026. `main` en `843925c` es la referencia del repositorio. El operador confirmó `843925c` en Pages y Render y `20261115_01` en Supabase de producción. [Registro del corte](#confirmaciones-del-operador-y-evidencia-capturada) · [Liberación #114](https://github.com/brayan11-ga/Acadex/pull/114). |
| Entornos | Producción en Pages, Render y Supabase. El desarrollo local y los ensayos usan instancias aisladas con datos sintéticos. [Inicio con Docker](inicio-docker.md) · [Inicio manual](inicio-manual.md) · [Práctica de laboratorio](laboratorio-implantacion.md). |

**Estados.** Implementado indica que el mecanismo existe en el código o la configuración. Validado indica un resultado con evidencia, fecha y alcance. Confirmado por el operador identifica una observación manual informada para este corte. Propuesto identifica una condición por acordar. Pendiente indica una comprobación necesaria sin evidencia suficiente.

## 2. Roles y responsabilidades

| Rol | Responsabilidad |
| --- | --- |
| Responsable de implantación | Define el alcance, asigna responsables y decide si procede el cambio, la reapertura o la reversión. Autoriza la ventana y registra la decisión. |
| Operación de plataforma | Identifica los despliegues de Pages y Render, coordina el mantenimiento, registra versiones y comprueba el servicio después del cambio. |
| Administración de datos | Confirma el destino y la revisión de Alembic. Verifica la copia, ejecuta el procedimiento de datos autorizado y valida la recuperación. |
| Pruebas y soporte | Ejecuta las comprobaciones aplicables, registra resultados y comunica incidencias a operación o datos. |

Registra quién asume cada rol para la intervención. Gestiona accesos y secretos por los canales autorizados. [Permisos y custodia](despliegue-nube.md#seguridad-usuarios-y-permisos) · [Soporte](despliegue-nube.md#soporte-y-respuesta).

## 3. Prerrequisitos

| Control | Condición antes de intervenir |
| --- | --- |
| Versión y accesos | Identificar el SHA candidato, los despliegues recuperables, la revisión objetivo y los accesos por rol. Comprobar CI del SHA candidato. [Publicaciones](despliegue-nube.md#comprobar-las-publicaciones). |
| Configuración | Confirmar origen de la API, CORS, TLS y bucket privado. Preparar un destino aislado si se van a ensayar cambios de datos. [Variables](despliegue-nube.md#variables-por-ambiente) · [Requisitos del ensayo](calidad-y-pruebas.md#requisitos-y-capacidad-del-ensayo). |
| Esquema | En el checkout candidato, comparar `alembic heads` con la revisión del destino. En `main`, a `20261018_01` le siguen `20261110_01` (cronómetro activo por tarea y usuario) y `20261115_01` (vencimiento del código de grupo y `head` del corte). [Revisiones y ensayo](DESPLIEGUE_ALEMBIC.md#alcance). |
| Copia recuperable | Identificar una copia de PostgreSQL y Storage en R2 que cubra el cambio. Comprobar acceso de lectura, `_SUCCESS` y SHA-256. Si se exige un mismo punto de corte, coordinar la suspensión de escrituras. [Alcance y recuperación](respaldo-y-restauracion.md). |
| Ventana | **Propuesta:** 22:00 a 00:00, hora de Colombia. Acordar fecha y hora límite para decidir si se revierte. Avisar antes de bloquear el acceso. [Modo de mantenimiento](https://github.com/brayan11-ga/Acadex/blob/843925cc8864de0f3ada7dd4b31508aed67cdf1a/docs/modo-mantenimiento.md). |

## 4. Procedimiento de implantación

### Preimplantación

1. Completa los prerrequisitos y registra los despliegues a recuperar, el punto de respaldo y la persona que decide el retorno.
2. Si el cambio incluye migraciones, prueba el paso desde la revisión de origen en una copia aislada. Comprueba los permisos, el resultado del DDL y la compatibilidad de la API anterior con el esquema resultante. [Ensayo de Alembic](DESPLIEGUE_ALEMBIC.md#2-ensayar-en-una-copia).
3. Comprueba el estado operativo de Pages y Render y la última copia disponible. El [workflow de respaldo](respaldo-y-restauracion.md#copia-programada-o-bajo-demanda) está implementado en `main`. Empaqueta el volcado de `public` y los objetos de Storage, verifica SHA-256 y escribe `_SUCCESS` al terminar la carga a R2. El operador confirmó la retención de 30 días. [Registro de R2](#confirmaciones-del-operador-y-evidencia-capturada).

### Ejecución

1. Si el cambio requiere una ventana, activa el mantenimiento en Render según la autorización. Coordina las escrituras en curso y las de procesos privados. Verifica el aviso en una ruta interna de Pages y el estado de `/_service/status`. Las capturas transferidas validan el aviso en `/panel` con mantenimiento activo y el retorno al panel en Brave. [Operación de mantenimiento](https://github.com/brayan11-ga/Acadex/blob/843925cc8864de0f3ada7dd4b31508aed67cdf1a/docs/modo-mantenimiento.md).
2. Si aplica, Render ejecuta `python -m scripts.migrar_bd` en **Pre-Deploy**, antes de iniciar la API. Verifica en los registros la salida y la revisión final. Si difieren de lo previsto, detén el corte y conserva el bloqueo. [Pre-Deploy de Render](DESPLIEGUE_ALEMBIC.md#pre-deploy-de-render).
3. Comprueba que Render sirva la API aprobada y que la publicación de Pages corresponda a la versión compatible. Registra los identificadores de ambos despliegues y sus SHA. [Orden de publicación](despliegue-nube.md#orden-de-instalación-y-publicación).

### Postimplantación

1. Si hubo bloqueo, confirma primero la salud interna de la API. Levanta el mantenimiento cuando corresponda y comprueba que Pages vuelve a estado operativo. Si falla la verificación externa, detén el cierre y aplica [contingencia y rollback](#5-contingencia-y-rollback).
2. Ejecuta Smoke y la revisión visual sobre el entorno autorizado. Comprueba portada, ruta interna, CORS y los métodos GET y HEAD de `/health/live` y `/health/ready`. Consulta el [registro de UptimeRobot](#monitoreo-de-uptimerobot) para el corte y la [guía de monitoreo](despliegue-nube.md#monitoreo) para el procedimiento operativo.
3. Guarda los resultados con fecha, ambiente y versión, registra las incidencias y comunica la decisión de cierre a soporte. El rendimiento se documenta en [Calidad y pruebas](calidad-y-pruebas.md#rendimiento-en-laboratorio).

## 5. Contingencia y rollback

Detén el cambio ante un fallo crítico de salud, una revisión inesperada o una copia incompleta. Conserva la evidencia, suspende las escrituras si hay riesgo para los datos y registra quién autoriza el retorno.

El rollback de software vuelve a servir una versión anterior de la aplicación sobre el esquema y los datos vigentes. La restauración de datos recupera PostgreSQL y adjuntos desde una copia en un destino alterno. Cada procedimiento requiere su propia verificación y decisión de reapertura.

Antes de elegir un despliegue anterior, cruza sus SHA e identificadores con la revisión de Alembic vigente. Comprueba que el frontend y la API sean compatibles, que el artefacto siga disponible y que las sondas admitan los métodos configurados en el monitoreo. Después de revertir, verifica las sondas GET y HEAD y el flujo de sesión y tareas antes de reabrir. Si falla una sonda requerida, conserva el bloqueo y registra el resultado.

| Componente | Procedimiento y comprobación |
| --- | --- |
| Cloudflare Pages | En **Deployments**, selecciona un despliegue anterior de producción exitoso y disponible. Ejecuta **Rollback to this deployment**. Verifica una ruta interna, el origen de la API y una petición desde el navegador. [Rollback de Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/). |
| Render | En **Deploys**, selecciona un despliegue exitoso con artefacto disponible. Comprueba los valores y grupos de entorno y la ruta de salud que usará ese despliegue. Ejecuta **Rollback**, registra el despliegue resultante y comprueba la salud y el flujo básico. El rollback desde el panel desactiva el despliegue automático. El DDL aplicado permanece en PostgreSQL. [Rollback de Render](https://render.com/docs/rollbacks). |
| PostgreSQL y adjuntos | Si el esquema impide servir la aplicación, inmoviliza escrituras. El responsable de datos evalúa una corrección compatible o restaura el volcado y los objetos en una base y un bucket privados alternos. Verifica revisión, conteos, permisos, huellas y referencias. Concilia las escrituras posteriores a la copia antes de redirigir la API. Repite el humo antes de reabrir. [Recuperación de Alembic](DESPLIEGUE_ALEMBIC.md#recuperación) · [Restauración](respaldo-y-restauracion.md#restaurar-y-verificar). |

**Objetivos propuestos.** RPO de **24 horas** para la pérdida máxima admisible, medible entre el último punto recuperable y el incidente. RTO de **4 horas** para recuperar el servicio desde la interrupción y superar las comprobaciones de salida. La restauración integral dará la evidencia para contrastar ambos objetivos.

### Ensayo de rollback en Docker

El 2 de diciembre de 2026 se ensayaron tres liberaciones consecutivas de `main`, en una red Docker interna sin puertos publicados y con datos sintéticos. Las tres declararon la revisión `20261115_01`. PostgreSQL 17.11 conservó el mismo contenedor y volumen durante ambos cambios. Coincidieron las huellas SHA-256 del esquema `public` y de la muestra de usuarios, consentimientos y tareas antes y después de cada cambio, antes de escribir datos de prueba adicionales.

| Reversión | Resultado local | Tiempo hasta `healthy` / fin de las comprobaciones HTTP |
| --- | --- | --- |
| `b79c2e5` a `1b452b9` · API y frontend | **Compatible en el laboratorio.** Pasaron GET en ambas sondas, la entrega del HTML, el inicio de sesión, la lectura de las tareas previas y la escritura de una edición. HEAD devolvió 405 en ambas versiones, acorde con su contrato histórico. | 3,039 s / 3,482 s |
| `843925c` a `b79c2e5` · API, con frontend idéntico | **Incompatible con el monitoreo por HEAD.** La aplicación siguió respondiendo a GET y permitió iniciar sesión y leer la tarea existente. HEAD pasó de 200 a 405 con `Allow: GET` en `/health/live` y `/health/ready`. Excluye `b79c2e5` como destino mientras el monitoreo requiera HEAD. | 2,130 s / 2,581 s |

Los tiempos se midieron desde la orden de detener los contenedores hasta que Docker marcó los servicios `healthy` y hasta terminar las comprobaciones HTTP. Las imágenes estaban construidas. Los tiempos corresponden a la muestra local. El expediente `Acadex-Continuidad-2026-12-02/Implantacion/Rollback-Docker/` conserva comandos, horarios y resultados. Quedan pendientes la verificación en navegador durante una reversión, los adjuntos y el ensayo autorizado de rollback en Render y Pages.

## 6. Criterios de aceptación

La persona responsable registra el ambiente, la versión evaluada, la evidencia y la decisión. Para aceptar una intervención, las comprobaciones aplicables deben pasar y los fallos críticos o que comprometan datos deben quedar resueltos.

### Casos de aceptación

| Comprobación | Criterio | Evidencia disponible |
| --- | --- | --- |
| Publicación y salud | Pages y Render sirven las versiones previstas, Supabase tiene la revisión objetivo y responden sus comprobaciones de salud. | **Confirmado por el operador** `843925c` en Pages y Render y `20261115_01` en Supabase. El Smoke de las 10:20:01 COL registró **11/11** y dejó el SHA objetivo sin registrar. |
| A01 · Cuenta ([RF-001](RF/RF-001.md), [RF-023](RF/RF-023.md)) | Registrar una cuenta sintética e iniciar sesión. | **Validado** por HTTP en el Smoke local. |
| A02 · Tarea ([RF-003](RF/RF-003.md), [RNF-017](RNF/RNF-017.md)) | Crear, consultar y modificar una tarea. Verificar al recargar que conserva los cambios y comprobar su eliminación. | **Validado** el flujo HTTP y la persistencia tras reiniciar la API en el Smoke local. El [ensayo del 2 de diciembre](#ensayo-local-del-2-de-diciembre-de-2026) comprobó también la persistencia tras recargar en Chrome y Edge y la eliminación. |
| A03 · Asignación ([RF-036](RF/RF-036.md), [RF-038](RF/RF-038.md)) | Como líder, asignar una tarea. Como integrante, verificar que aparece en sus asignaciones. | **Validado** en la API del [ensayo local](#ensayo-local-del-2-de-diciembre-de-2026). El líder asignó la tarea y el integrante la vio en su listado. |
| A04 · Permisos ([RF-053](RF/RF-053.md), [RF-058](RF/RF-058.md), [RNF-023](RNF/RNF-023.md)) | Verificar el acceso del líder y el rechazo de las operaciones reservadas al usar una cuenta sin privilegios. | **Validado** el rechazo HTTP de operaciones de líder y administración en el Smoke local, dentro de su alcance. |
| A05 · Adjuntos ([RF-002](RF/RF-002.md)) | Subir, descargar y eliminar un adjunto sin borrar la tarea. Verificar sus bytes y el acceso con otra cuenta. | **Validado** el alcance HTTP en laboratorio. El resultado de producción del 22 de noviembre incluye además la vista previa. |
| A06 · Disponibilidad | Registrar el periodo evaluado de UptimeRobot y compararlo con [RNF-009](RNF/RNF-009.md) cuando se evalúe disponibilidad. | Las sondas GET/HEAD pasaron en el Smoke anterior. Las capturas del [registro de UptimeRobot](#monitoreo-de-uptimerobot) muestran los incidentes HTTP 405 resueltos. La evaluación de disponibilidad requiere el historial del periodo acordado. |
| A07 · Respaldo y recuperación | Recuperar PostgreSQL y adjuntos en aislamiento, conservar la integridad y comprobar el servicio. Contrastar la antigüedad de la copia y el tiempo de recuperación con los objetivos. [RNF-010](RNF/RNF-010.md). | **Confirmados por el operador** la retención y el paquete de R2. **Validadas** la restauración histórica de `public` y la [recuperación local sintética de PostgreSQL y adjuntos](#ensayo-local-del-2-de-diciembre-de-2026). **Pendiente** la recuperación integral a partir de un paquete real de R2. |
| A08 · Rollback de software | Confirmar la versión anterior, la compatibilidad con el esquema vigente, la persistencia de datos y la respuesta a los métodos requeridos por el monitoreo. | **Validado en Docker** para el flujo básico y el contrato histórico del par `b79c2e5` a `1b452b9`. **Bloqueado por HEAD** para `843925c` a `b79c2e5` con el contrato del corte. **Pendiente** en Render y Pages. [Resultados del ensayo](#ensayo-de-rollback-en-docker). |

### Evidencia del 22 de noviembre de 2026

| Ficha | Resultado y alcance |
| --- | --- |
| E01 · Publicación | `345ee08` llegó a `main` mediante el [PR #82](https://github.com/brayan11-ga/Acadex/pull/82). Pasaron los trabajos de frontend, backend y PostgreSQL aislado. Render quedó `Live`. |
| E02 · Alembic | El migrador terminó dos veces con salida `0` en PostgreSQL 17.11 aislado. La revisión se mantuvo en `20261018_01`. Render registró `Pre-deploy complete!` con esa misma revisión de entrada y salida. |
| E03 · Restauración | `acadex_2026-11-22_1807.dump` (65.854 bytes) se restauró en PostgreSQL 18.4 local y 17.11 aislado. Se comprobaron 19 tablas, 23 usuarios, 26 tareas, nueve categorías y `20261018_01`. El ejercicio cubrió `public`. |
| E04 · Permisos | La consulta de catálogo encontró RLS activo en las 19 tablas, sin políticas registradas ni aplicación forzada al propietario. Los roles `anon` y `authenticated` carecían de superusuario y de `BYPASSRLS`. |
| E05 · Operación | En producción se comprobó inicio de sesión, alta y consulta de tarea, y subida, vista previa, descarga y eliminación de su adjunto. La tarea permaneció tras eliminar el archivo. Después se eliminó la tarea de prueba. Ambas sondas respondieron después del Pre-Deploy. |

### Confirmaciones del operador y evidencia capturada

Registro de producción al 2 de diciembre de 2026. Las capturas se conservan en el expediente de continuidad fuera de Git.

| Componente | Confirmación del operador | Evidencia disponible |
| --- | --- | --- |
| Cloudflare Pages | `843925c` en producción. | La captura del panel muestra `main`, `843925c` y el despliegue exitoso. |
| Render | `843925c` en producción. | La captura del panel muestra el despliegue manual exitoso en estado `Live` el 2 de diciembre a las 13:59:18 COL. |
| Supabase | `SELECT version_num FROM public.alembic_version;` devolvió `20261115_01`. | Resultado informado por el operador. La [guía de Alembic](DESPLIEGUE_ALEMBIC.md#estado-informado-de-supabase) registra el alcance de la consulta. |
| R2 · Retención | Regla `eliminar-respaldos-antiguos` habilitada para `backups/`, con eliminación a los 30 días. | La captura conserva el formulario de la regla. El estado guardado quedó confirmado por el operador. |
| R2 · Paquete | Copia del 1 de diciembre de 2026 a las 23:37 COL con `_SUCCESS`, `acadex.dump`, `acadex-adjuntos/` y `sha256.txt`. | La captura lista los cuatro componentes. La [ejecución de GitHub Actions](https://github.com/brayan11-ga/Acadex/actions/runs/46811126827/job/143221321503) registra la copia y la carga. |

### Evidencias transferidas

La carpeta `Acadex-Continuidad-2026-12-02/` se custodia fuera de Git. Su `INDICE-EVIDENCIAS.md` identifica las capturas y su procedencia. El manifiesto original se verifica desde `Originales/Transferencia-inicial/`. `SHA256SUMS-AUDITORIA.txt` cubre el expediente actualizado.

| Evidencia | Resultado |
| --- | --- |
| `Smoke/evidencias-smoke-acadex.zip` | **30/30** comprobaciones locales con datos sintéticos. El ZIP incluye también la primera prueba pública, con 9 aprobadas y 2 omitidas. |
| `Smoke/Produccion-aceptada-102001-CO/resumen.md` y `reporte.json` | **11/11** comprobaciones de producción el 2 de diciembre a las 10:20:01, hora de Colombia, incluidas las dos consultas autorizadas de solo lectura. `18572f3` corresponde a la suite. El informe deja `target_commit` vacío y precede al despliegue de Render capturado a las 13:59:18 COL. El SHA servido durante el Smoke queda sin atribuir hasta cotejar los historiales de Pages y Render a esa hora. [PR #118](https://github.com/brayan11-ga/Acadex/pull/118). |
| Capturas del 1 y 2 de diciembre | Render con mantenimiento activo, aviso en Pages y retorno al panel. Las capturas de salud están en el [registro de UptimeRobot](#monitoreo-de-uptimerobot). |
| `Implantacion/Rollback-Docker/ensayo.md` | Dos cambios de versión en Docker con la misma base sintética y el resultado separado para GET y HEAD. [Resumen en el plan](#ensayo-de-rollback-en-docker). |
| Informes de carga y landing | El ZIP de Locust está referenciado en [Calidad y pruebas](calidad-y-pruebas.md#rendimiento-en-laboratorio). `Landing/diagnostico-landing.json.zip` conserva los informes de la interfaz. |

### Monitoreo de UptimeRobot

El operador informó estas lecturas el 2 de diciembre de 2026. Los tres monitores estaban `Up` y verificaban cada 5 minutos. El periodo de estas cifras no quedó especificado.

| Monitor | Disponibilidad informada | Tiempo de respuesta informado | Incidentes informados |
| --- | ---: | ---: | --- |
| Frontend | 100 % | 433 ms | 0 |
| Backend (`/health/live`) | 43,149 % | 76 ms | 1, de 8 h 24 min 19 s |
| Readiness (`/health/ready`) | 43,775 % | 466 ms | 1, de 8 h 23 min 44 s |

La captura histórica muestra que `HEAD /health/live` recibió HTTP 405 y `Allow: GET`. UptimeRobot registró el mismo 405 en Readiness. El [PR #113](https://github.com/brayan11-ga/Acadex/pull/113) habilitó HEAD junto a GET en ambas sondas en `develop`. El [PR #114](https://github.com/brayan11-ga/Acadex/pull/114) llevó la corrección a `main` en `843925c`. Los detalles posteriores muestran ambos incidentes resueltos y las sondas en `Up`.

La duración de los incidentes corresponde al fallo de la sonda. El HTTP 405 acredita el rechazo del método. Para establecer la disponibilidad real de la aplicación, incluso durante el incidente, hace falta evidencia del periodo evaluado. Las cifras del tablero no acreditan 30 días completos ni permiten concluir cumplimiento de [RNF-009](RNF/RNF-009.md) o de un SLA.

El índice del expediente local, `INDICE-EVIDENCIAS.md`, enlaza la vista general, el HTTP 405 y los detalles de Backend y Readiness bajo `Implantacion/Monitoreo/`. Las cifras leídas de las capturas conservan sus ventanas de medición y su fuente. Frontend aparece en la vista general. Su detalle de latencia e incidentes queda pendiente.

### Ensayo local del 2 de diciembre de 2026

En Docker Desktop, sobre `main` (`843925c`), se recuperaron 19 tablas de PostgreSQL 17.11 y un adjunto sintético desde un servidor S3 local. Se comprobó `_SUCCESS`, coincidieron las 18 huellas por tabla y el SHA-256 del adjunto, y se conservó `20261018_01`. La restauración verificada del conjunto sintético tomó aproximadamente 1,56 s. La ficha `Restauracion-T4/ensayo.md` del expediente de continuidad delimita ese tiempo y conserva los resultados.

En la copia restaurada, las migraciones `20261110_01` y `20261115_01` conservaron los datos y el migrador terminó con salida `0` en una segunda ejecución sin cambios. Se comprobó la unicidad del cronómetro activo por tarea y usuario, el vencimiento `NULL` de un grupo existente y las cuatro respuestas HTTP 200 de GET y HEAD en las dos sondas de la API local.

La aceptación local comprobó la asignación grupal por HTTP y el recorrido de acceso a 390 × 844 en Chrome y Edge. En ambos navegadores se verificaron la portada, el inicio de sesión, el perfil del panel, la persistencia de la tarea al recargar y la redirección tras cerrar sesión. El expediente de continuidad conserva el detalle y las capturas en `Smoke/Local-T4-843925c/`.

### Comprobaciones imprescindibles pendientes

1. Completar los identificadores de despliegue en el registro de entrega. Si se requiere atribuir el SHA al Smoke de las 10:20:01 COL, cotejar los historiales de Pages y Render a esa hora. Para evaluar RNF-009, usar el historial de UptimeRobot del periodo acordado.
2. Restaurar un paquete real de R2 en aislamiento, comprobar huellas, referencias y humo, y registrar la antigüedad de la copia y la duración de la recuperación.
3. Confirmar en un entorno autorizado la disponibilidad de los artefactos de rollback, su configuración y la compatibilidad con los métodos del monitoreo. Ejecutar allí las verificaciones de salida de Pages y Render.
