# Plan de implantación de Acadex

## 1. Información general

Acadex permite organizar tareas académicas individuales y grupales. La interfaz React se publica en Cloudflare Pages. La API FastAPI se ejecuta en Render mediante una imagen Docker y consulta PostgreSQL en Supabase. Supabase Storage guarda los adjuntos en un bucket privado. GitHub Actions copia la base y los adjuntos a Cloudflare R2. [Arquitectura](arquitectura.md) · [Servicios y orígenes](despliegue-nube.md#servicios-y-orígenes).

| Campo | Alcance |
| --- | --- |
| Despliegue inicial | 12 de octubre de 2026, según la fecha aportada para este plan. [Historial de cambios de `main`](https://github.com/brayan11-ga/Acadex/commits/main/?since=2026-10-12&until=2026-10-13). |
| Referencia técnica | Corte del 2 de diciembre de 2026. `main` en `843925c` es la referencia del repositorio. Los SHA servidos por Pages y Render y la revisión aplicada en Supabase requieren confirmación. [Liberación #114](https://github.com/brayan11-ga/Acadex/pull/114). |
| Entornos | Producción en Pages, Render y Supabase. El desarrollo local y los ensayos usan instancias aisladas con datos sintéticos. [Inicio con Docker](inicio-docker.md) · [Inicio manual](inicio-manual.md) · [Práctica de laboratorio](laboratorio-implantacion.md). |

**Estados.** Implementado indica que el mecanismo existe en el código o la configuración documentada. Validado indica un resultado con evidencia, fecha y alcance. Propuesto identifica una condición por acordar. Pendiente indica una comprobación necesaria sin evidencia suficiente.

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
3. Comprueba el estado operativo de Pages y Render y la última copia disponible. El [workflow de respaldo](respaldo-y-restauracion.md#copia-programada-o-bajo-demanda) está implementado en `main`. Empaqueta el volcado de `public` y los objetos de Storage, verifica SHA-256 y escribe `_SUCCESS` al terminar la carga a R2. La retención documentada es de 30 días.

### Ejecución

1. Si el cambio requiere una ventana, activa el mantenimiento en Render según la autorización. Coordina las escrituras en curso y las de procesos privados. Verifica el aviso en una ruta interna de Pages y el estado de `/_service/status`. Las capturas transferidas validan el aviso en `/panel` con mantenimiento activo y el retorno al panel en Brave. [Operación de mantenimiento](https://github.com/brayan11-ga/Acadex/blob/843925cc8864de0f3ada7dd4b31508aed67cdf1a/docs/modo-mantenimiento.md).
2. Si aplica, Render ejecuta `python -m scripts.migrar_bd` en **Pre-Deploy**, antes de iniciar la API. Verifica en los registros la salida y la revisión final. Si difieren de lo previsto, detén el corte y conserva el bloqueo. [Pre-Deploy de Render](DESPLIEGUE_ALEMBIC.md#pre-deploy-de-render).
3. Comprueba que Render sirva la API aprobada y que la publicación de Pages corresponda a la versión compatible. Registra los identificadores de ambos despliegues y sus SHA. [Orden de publicación](despliegue-nube.md#orden-de-instalación-y-publicación).

### Postimplantación

1. Si hubo bloqueo, confirma primero la salud interna de la API. Levanta el mantenimiento cuando corresponda y comprueba que Pages vuelve a estado operativo. Si falla la verificación externa, detén el cierre y aplica [contingencia y rollback](#5-contingencia-y-rollback).
2. Ejecuta Smoke y la revisión visual sobre el entorno autorizado. Comprueba portada, ruta interna, CORS y los métodos GET y HEAD de `/health/live` y `/health/ready`. UptimeRobot monitoriza Pages y ambas sondas. El [PR #114](https://github.com/brayan11-ga/Acadex/pull/114) incorporó HEAD a `main` tras los HTTP 405 del monitor. Las capturas muestran los tres monitores en estado operativo tras el incidente. [Monitoreo](despliegue-nube.md#monitoreo).
3. Guarda los resultados con fecha, ambiente y versión, registra las incidencias y comunica la decisión de cierre a soporte. El rendimiento se documenta en [Calidad y pruebas](calidad-y-pruebas.md#rendimiento-en-laboratorio).

## 5. Contingencia y rollback

Detén el cambio ante un fallo crítico de salud, una revisión inesperada o una copia incompleta. Conserva la evidencia, suspende las escrituras si hay riesgo para los datos y registra quién autoriza el retorno.

| Componente | Procedimiento y comprobación |
| --- | --- |
| Cloudflare Pages | En **Deployments**, selecciona un despliegue anterior de producción exitoso y disponible. Ejecuta **Rollback to this deployment**. Verifica una ruta interna, el origen de la API y una petición desde el navegador. [Rollback de Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/). |
| Render | En **Deploys**, selecciona un despliegue exitoso con artefacto disponible y compatible con la configuración y el esquema vigentes. Ejecuta **Rollback** y registra el despliegue resultante. Verifica ambas sondas y el flujo básico. El rollback desde el panel desactiva el despliegue automático. El DDL aplicado permanece en PostgreSQL. [Rollback de Render](https://render.com/docs/rollbacks). |
| PostgreSQL y adjuntos | Si el esquema impide servir la aplicación, inmoviliza escrituras. El responsable de datos evalúa una corrección compatible o restaura el volcado y los objetos en una base y un bucket privados alternos. Verifica revisión, conteos, permisos, huellas y referencias. Concilia las escrituras posteriores a la copia antes de redirigir la API. Repite el humo antes de reabrir. [Recuperación de Alembic](DESPLIEGUE_ALEMBIC.md#recuperación) · [Restauración](respaldo-y-restauracion.md#restaurar-y-verificar). |

**Objetivos propuestos.** RPO de **24 horas** para la pérdida máxima admisible, medible entre el último punto recuperable y el incidente. RTO de **4 horas** para recuperar el servicio desde la interrupción y superar las comprobaciones de salida. La restauración integral dará la evidencia para contrastar ambos objetivos.

## 6. Criterios de aceptación

La persona responsable registra el ambiente, la versión evaluada, la evidencia y la decisión. Para aceptar una intervención, las comprobaciones aplicables deben pasar y los fallos críticos o que comprometan datos deben quedar resueltos.

### Casos de aceptación

| Comprobación | Criterio | Evidencia disponible |
| --- | --- | --- |
| Publicación y salud | Pages y Render sirven las versiones previstas, Supabase tiene la revisión objetivo y responden sus comprobaciones de salud. | **Validado** el Smoke del 2 de diciembre. **Pendiente** correlacionar los SHA desplegados y la revisión efectiva. |
| A01 · Cuenta ([RF-001](RF/RF-001.md), [RF-023](RF/RF-023.md)) | Registrar una cuenta sintética e iniciar sesión. | **Validado** por HTTP en el Smoke local. |
| A02 · Tarea ([RF-003](RF/RF-003.md), [RNF-017](RNF/RNF-017.md)) | Crear, consultar y modificar una tarea. Verificar al recargar que conserva los cambios y comprobar su eliminación. | **Validado** el flujo HTTP y la persistencia tras reiniciar la API en el Smoke local. El [ensayo del 2 de diciembre](#ensayo-local-del-2-de-diciembre-de-2026) comprobó también la persistencia tras recargar en Chrome y Edge y la eliminación. |
| A03 · Asignación ([RF-036](RF/RF-036.md), [RF-038](RF/RF-038.md)) | Como líder, asignar una tarea. Como integrante, verificar que aparece en sus asignaciones. | **Validado** en la API del [ensayo local](#ensayo-local-del-2-de-diciembre-de-2026). El líder asignó la tarea y el integrante la vio en su listado. |
| A04 · Permisos ([RF-053](RF/RF-053.md), [RF-058](RF/RF-058.md), [RNF-023](RNF/RNF-023.md)) | Verificar el acceso del líder y el rechazo de las operaciones reservadas al usar una cuenta sin privilegios. | **Validado** el rechazo HTTP de operaciones de líder y administración en el Smoke local, dentro de su alcance. |
| A05 · Adjuntos ([RF-002](RF/RF-002.md)) | Subir, descargar y eliminar un adjunto sin borrar la tarea. Verificar sus bytes y el acceso con otra cuenta. | **Validado** el alcance HTTP en laboratorio. El resultado de producción del 22 de noviembre incluye además la vista previa. |
| A06 · Disponibilidad | Registrar el periodo evaluado de UptimeRobot y compararlo con [RNF-009](RNF/RNF-009.md) cuando se evalúe disponibilidad. | **Validado** el funcionamiento de las sondas GET/HEAD. Las capturas acreditan el incidente y la recuperación del monitor. El porcentaje requiere el historial del periodo. |
| A07 · Respaldo y recuperación | Recuperar PostgreSQL y adjuntos en aislamiento, conservar la integridad y comprobar el servicio. Contrastar la antigüedad de la copia y el tiempo de recuperación con los objetivos. [RNF-010](RNF/RNF-010.md). | **Validada** la restauración histórica de `public`, la ejecución del respaldo combinado y la [recuperación local sintética de PostgreSQL y adjuntos](#ensayo-local-del-2-de-diciembre-de-2026). **Pendiente** la recuperación integral a partir de un paquete completo de R2. |

### Evidencia del 22 de noviembre de 2026

| Ficha | Resultado y alcance |
| --- | --- |
| E01 · Publicación | `345ee08` llegó a `main` mediante el [PR #82](https://github.com/brayan11-ga/Acadex/pull/82). Pasaron los trabajos de frontend, backend y PostgreSQL aislado. Render quedó `Live`. |
| E02 · Alembic | El migrador terminó dos veces con salida `0` en PostgreSQL 17.11 aislado. La revisión se mantuvo en `20261018_01`. Render registró `Pre-deploy complete!` con esa misma revisión de entrada y salida. |
| E03 · Restauración | `acadex_2026-11-22_1807.dump` (65.854 bytes) se restauró en PostgreSQL 18.4 local y 17.11 aislado. Se comprobaron 19 tablas, 23 usuarios, 26 tareas, nueve categorías y `20261018_01`. El ejercicio cubrió `public`. |
| E04 · Permisos | La consulta de catálogo encontró RLS activo en las 19 tablas, sin políticas registradas ni aplicación forzada al propietario. Los roles `anon` y `authenticated` carecían de superusuario y de `BYPASSRLS`. |
| E05 · Operación | En producción se comprobó inicio de sesión, alta y consulta de tarea, y subida, vista previa, descarga y eliminación de su adjunto. La tarea permaneció tras eliminar el archivo. Después se eliminó la tarea de prueba. Ambas sondas respondieron después del Pre-Deploy. |

### Evidencias transferidas

Las rutas corresponden a la carpeta externa `Acadex-Continuidad-2026-12-02/`, custodiada fuera de Git. `SHA256SUMS.txt` verifica las 12 entradas inventariadas. Las capturas adicionales se conservan como evidencia visual.

| Evidencia | Resultado |
| --- | --- |
| `Smoke/evidencias-smoke-acadex.zip` | **30/30** comprobaciones locales con datos sintéticos. El ZIP incluye también la primera prueba pública, con 9 aprobadas y 2 omitidas. |
| `Smoke/Produccion-aceptada-102001-CO/resumen.md` y `reporte.json` | **11/11** comprobaciones de producción el 2 de diciembre a las 10:20:01, hora de Colombia, incluidas las dos consultas autorizadas de solo lectura. `18572f3` corresponde a la suite. El SHA desplegado quedó sin confirmar. [PR #118](https://github.com/brayan11-ga/Acadex/pull/118). |
| Capturas del 1 y 2 de diciembre | Render con mantenimiento activo, aviso en Pages, retorno al panel y recuperación de los monitores después de los HTTP 405. Sirven para acreditar esas observaciones. |
| Informes de carga y landing | El ZIP de Locust está referenciado en [Calidad y pruebas](calidad-y-pruebas.md#rendimiento-en-laboratorio). `Landing/diagnostico-landing.json.zip` conserva los informes de la interfaz. |

### Ensayo local del 2 de diciembre de 2026

En Docker Desktop, sobre `main` (`843925c`), se recuperaron 19 tablas de PostgreSQL 17.11 y un adjunto sintético desde un servidor S3 local. Se comprobó `_SUCCESS`, coincidieron las 18 huellas por tabla y el SHA-256 del adjunto, y se conservó `20261018_01`. La restauración verificada del conjunto sintético tomó aproximadamente 1,56 s. La ficha `Restauracion-T4/ensayo.md` del expediente de continuidad delimita ese tiempo y conserva los resultados.

En la copia restaurada, las migraciones `20261110_01` y `20261115_01` conservaron los datos y el migrador terminó con salida `0` en una segunda ejecución sin cambios. Se comprobó la unicidad del cronómetro activo por tarea y usuario, el vencimiento `NULL` de un grupo existente y las cuatro respuestas HTTP 200 de GET y HEAD en las dos sondas de la API local.

La aceptación local comprobó la asignación grupal por HTTP y el recorrido de acceso a 390 × 844 en Chrome y Edge. En ambos navegadores se verificaron la portada, el inicio de sesión, el perfil del panel, la persistencia de la tarea al recargar y la redirección tras cerrar sesión. El expediente de continuidad conserva el detalle y las capturas en `Smoke/Local-T4-843925c/`.

### Comprobaciones imprescindibles pendientes

1. Correlacionar los SHA e identificadores de Pages y Render y la revisión de Supabase con el registro de entrega. Para evaluar RNF-009, usar el historial de UptimeRobot del periodo acordado.
2. Confirmar en R2 la regla de retención de 30 días y una copia reciente completa. Restaurar base y adjuntos en aislamiento, comprobar huellas, referencias y humo, y registrar la antigüedad de la copia y la duración de la recuperación.
