# Plan de implantación de Acadex

**Servicio Nacional de Aprendizaje (SENA) — Análisis y Desarrollo de Software**

Acadex es una aplicación web para organizar tareas académicas individuales y grupales. El 03/12/2026 finalizó la implantación de la primera liberación preliminar de desarrollo, `v0.1.0`. El cierre de #128 registró una aceptación con limitaciones. [Cierre de #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7396609647) · [Release v0.1.0](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0)

[Planificación original](#parte-i-planificación-de-la-implantación) · [Informe de ejecución](#parte-ii-informe-de-ejecución-de-acadex-v010) · [Anexos](#anexos)

## Parte I. Planificación de la implantación

Esta parte conserva las actividades, los horarios y los criterios de la planificación original. Las horas se expresan en hora de Colombia (COL, UTC−5).

### 1. Información general del proyecto

| Campo | Descripción |
| --- | --- |
| Nombre del sistema | Acadex — Gestión de tareas académicas |
| Implantación inicial | 12 de octubre de 2026 |
| Fecha prevista de la nueva implantación | 3 de diciembre de 2026, como referencia de planificación |
| Ventana de referencia del plan | 14:00–17:00 COL (UTC−5) |
| Líder de implantación | Brayan David García Vera |
| Versión prevista | `v0.1.0-rc.1` para el despliegue y `v0.1.0` para la liberación preliminar tras la aceptación |

#### Infraestructura

| Componente | Servicio |
| --- | --- |
| Interfaz web (React y TypeScript) | Cloudflare Pages |
| API (FastAPI y Docker) | Render |
| Base de datos PostgreSQL y almacenamiento privado de adjuntos | Supabase |
| Integración, despliegue y respaldos automatizados | GitHub Actions |
| Almacenamiento de respaldos | Cloudflare R2 |
| Monitoreo de disponibilidad | UptimeRobot |

Antes del corte, el equipo contaba con ensayos de recuperación de datos, reversión de software, pruebas de humo y rendimiento, y verificaciones de conectividad, certificados y seguridad.

### 2. Roles y responsables

| Rol | Responsable | Funciones | Canal de contacto |
| --- | --- | --- | --- |
| Líder de Proyecto / Product Owner | Brayan David García Vera | Coordinar la entrega, gestionar autorizaciones y decidir la continuidad o reversión. | Canal del equipo |
| Líder Técnico / DevOps | Brayan David García Vera | Gestionar infraestructura, mantenimiento, despliegue y monitoreo técnico. | Canal del equipo |
| Desarrollo Backend / Frontend | Equipo de Acadex | Corregir incidencias de aplicación y apoyar las verificaciones. | Canal del equipo |
| Administrador de BD (DBA) | Juan David Urbano | Verificar respaldos, migraciones, integridad y recuperación de datos. | Canal del equipo |
| Control de Calidad (QA) | Santiago Patiño | Ejecutar las pruebas de aceptación y registrar resultados. | Canal del equipo |
| Soporte / Nivel 1-2 | Samuel Molina | Comunicar el mantenimiento, atender incidencias y vigilar disponibilidad. | Canal del equipo |

El equipo usa su comunicación interna y el [repositorio del proyecto](https://github.com/brayan11-ga/Acadex). El líder de proyecto coordina el inicio y la reapertura. La ejecución automatizada de producción requiere además la aprobación de un revisor distinto de quien la inicia.

### 3. Prerrequisitos y checklist previo

| ID | Actividad | Responsable | Estado al preparar el plan |
| --- | --- | --- | --- |
| PR-01 | Registrar la autorización formal del paso a producción y la ventana efectiva. | Líder de Proyecto | Pendiente de ejecución |
| PR-02 | Verificar respaldo de la base de datos y los adjuntos. Confirmar que puede recuperarse la información y preparar el respaldo de corte. | DBA / DevOps | Recuperación ensayada; respaldo de corte por generar |
| PR-03 | Identificar la versión candidata, comprobar la integración continua y registrar la versión anterior recuperable. | DevOps | Procedimiento y retorno preparados; verificación de candidata al corte |
| PR-04 | Comprobar dominio, DNS, HTTPS y sondas de salud. Confirmar que no hay publicaciones automáticas competidoras ni despliegues en curso. | DevOps | Verificado el 02/12; revalidar al corte |
| PR-05 | Verificar configuración de producción, permisos de publicación, credenciales de prueba, conexión cifrada, almacenamiento privado y compatibilidad del esquema de datos. | DevOps / DBA / Desarrollo | Configuración y lectura verificadas el 02/12; controles de candidata al corte |
| PR-06 | Informar a los usuarios sobre el horario, el impacto del mantenimiento y el canal de soporte. | Soporte | Pendiente de ejecución |

Los identificadores PR-01 a PR-06 corresponden a los prerrequisitos. El plan exige verificar los controles y tener registradas las autorizaciones obligatorias antes de iniciar el corte.

### 4. Secuencia de actividades de despliegue

La ventana de referencia va de 14:00 a 17:00 COL. Cada actividad depende del resultado de la anterior.

**T0** es el momento real en que se restablece el acceso público. La observación de estabilidad dura dos horas completas desde T0.

#### Fase 1. Pre-despliegue (preparación)

| N.º | Hora estimada (COL) | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 1.1 | 14:00–14:10 | Activar el mantenimiento, dejar terminar las operaciones en curso y suspender las escrituras de la aplicación, integraciones y accesos privados a PostgreSQL y Storage. | DevOps / DBA | Aviso visible, respuesta HTTP 503 y escrituras suspendidas. | Por ejecutar |
| 1.2 | 14:10–14:25 | Generar el respaldo de corte de PostgreSQL y los adjuntos después de confirmar la suspensión de escrituras. Verificar la integridad y el acceso al paquete. | DBA / DevOps | Respaldo completo en R2, marcador de éxito y huellas SHA-256 verificadas. | Por ejecutar |
| 1.3 | 14:25–14:30 | Confirmar compatibilidad del esquema, versión candidata y destino de retorno; mantener suspendidas las escrituras. | DBA / DevOps | Respaldo y retorno identificados; condiciones de publicación verificadas. | Por ejecutar |

La suspensión de escrituras se realiza antes del respaldo para mantener un punto de recuperación coherente.

#### Fase 2. Ejecución del despliegue

| N.º | Hora estimada (COL) | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 2.1 | 14:30–14:40 | Iniciar el despliegue coordinado con la versión candidata, el respaldo de corte y la aprobación independiente. Preparar el contenedor del backend. | DevOps | Controles automáticos superados y compilación correcta. | Por ejecutar |
| 2.2 | 14:40–14:55 | Ejecutar el proceso de migración de Alembic antes del arranque del backend. Si no hay cambios de esquema, verificar la revisión existente. | DBA / DevOps | Migración sin errores y revisión de base de datos compatible. | Por ejecutar |
| 2.3 | 14:55–15:20 | Publicar el backend en Render y, después de comprobar su salud interna, el frontend en Cloudflare Pages. | DevOps / Desarrollo | Ambos servicios publicados desde la misma revisión de código. | Por ejecutar |
| 2.4 | 15:20–15:25 | Verificar conexión a PostgreSQL, acceso a Storage e integraciones externas incluidas en la entrega. | Desarrollo / DBA | Dependencias operativas y acceso autorizado. | Por ejecutar |

Las actividades 2.1 a 2.3 forman parte del despliegue automatizado. Sus tiempos son referencias, no duraciones garantizadas. Las escrituras permanecen suspendidas hasta autorizar la reapertura.

#### Fase 3. Post-despliegue y verificación

| N.º | Hora estimada (COL) | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 3.1 | 15:25–15:35 | Comprobar internamente la salud de la aplicación, la base de datos y las pruebas de humo accesibles. | QA / DevOps / DBA | Sondas internas correctas, datos íntegros y autorización de reapertura. | Por ejecutar |
| 3.2 | Antes de T0 y durante las dos horas siguientes | Revisar registros de errores, disponibilidad y respuestas HTTP. | DevOps / Soporte | Sin excepciones fatales ni errores recurrentes; mediciones completas. | Por ejecutar |
| 3.3 | 15:35–15:45 (T0 previsto: 15:35) | Desactivar el mantenimiento y completar las pruebas de humo públicas, incluidas las operaciones funcionales autorizadas. | DevOps / QA | Aplicación accesible, sondas HTTP 200 y flujos críticos correctos. | Por ejecutar |
| 3.4 | Desde las 17:35, o T0 + 2 h | Consolidar resultados, registrar firmas, publicar la liberación preliminar y comunicar el cierre si se cumplen los criterios de aceptación. | Líder de Proyecto / QA / Soporte | Evidencias completas y comunicación de cierre registrada. | Por ejecutar |

Se reserva hasta las 15:50 para decidir la reversión ante fallos críticos inmediatos. La observación puede continuar después de la ventana de mantenimiento. Si la reapertura prevista se retrasa, no se omiten controles ni se acorta el periodo de observación.

### 5. Plan de marcha atrás (rollback)

La reversión consiste en recuperar una versión anterior que funcione correctamente y sea compatible con los datos disponibles.

Se activa ante pérdida o inconsistencia de datos, una migración fallida o inesperada, fallos críticos en las pruebas de humo, sondas obligatorias fallidas o una caída completa no planificada sin solución en 45 minutos. Durante el corte, la decisión debe tomarse como máximo a las 15:50 en el horario de referencia, o antes si el riesgo lo exige. Los fallos críticos posteriores se tratan como incidentes y se evalúan de inmediato.

| Paso | Hora máxima estimada | Actividad de reversión | Responsable | Criterio de validación |
| --- | --- | --- | --- | --- |
| R-01 | 15:50 | Ordenar la reversión, mantener el bloqueo de escrituras y registrar la causa. | Líder de Proyecto / DevOps | Decisión y alcance de la reversión registrados. |
| R-02 | 16:05 | Comprobar integridad y compatibilidad de la base de datos. Si existe daño, evaluar y ejecutar la recuperación autorizada de datos en un destino alterno. | DBA | Datos comprobados; si se recuperan, huellas, permisos y referencias conciliados. |
| R-03 | 16:25 | Restaurar las versiones anteriores compatibles del backend y frontend. | DevOps | Ambos servicios ejecutan las versiones de retorno identificadas. |
| R-04 | 16:45 | Comprobar la salud, el esquema, la integridad de los datos y los flujos críticos de la versión recuperada. | QA / DBA | Pruebas de recuperación aprobadas. |
| R-05 | 16:50 | Autorizar y restablecer el servicio, completar las comprobaciones públicas y comunicar la incidencia. | Líder de Proyecto / DevOps / QA / Soporte | Aplicación accesible y usuarios informados. |

Se reserva el tiempo restante hasta las 17:00 para contingencias. Estas horas corresponden a una reversión de software con datos íntegros. Si se necesita recuperar datos o extender la ventana, el líder registra la nueva estimación y soporte comunica la extensión. No se reabre hasta comprobar la integridad y el funcionamiento.

El rollback de software recupera el backend y el frontend anteriores con los datos existentes, previa comprobación de compatibilidad. La recuperación de datos requiere una decisión separada ante pérdida o corrupción. Antes de sustituir datos, el DBA evalúa las escrituras posteriores al respaldo y concilia registros y adjuntos.

El plan fijó un RPO de 24 horas para la pérdida máxima de datos medida en tiempo y un RTO de 4 horas para restablecer el servicio y verificar su funcionamiento.

### 6. Criterios de aceptación y cierre de la implantación

#### Casos de aceptación

| ID | Criterio | Resultado requerido | Evidencia |
| --- | --- | --- | --- |
| AC-01 | Pruebas de humo | 100 % de los flujos críticos aprobados, sin omisiones. | Registro, inicio y cierre de sesión, navegación, API y base de datos, tareas personales y grupales, permisos y adjuntos. Verificación de CORS y GET/HEAD de ambas sondas. |
| AC-02 | Estabilidad | Menos del 1 % de errores HTTP inesperados en las dos primeras horas desde T0. | Total de solicitudes a la API pública, errores 5xx y 4xx inesperados confirmados, porcentaje e intervalo medido. |
| AC-03 | Rendimiento ([RNF-001](RNF/RNF-001.md)) | Menos de 2 segundos al crear una tarea, unirse a un grupo y subir un archivo. | Medición por operación, ambiente, carga y muestra registrados por QA. |
| AC-04 | Disponibilidad ([RNF-009](RNF/RNF-009.md)) | Al menos 99 % durante el intervalo inicial de dos horas desde T0. | Historial de la interfaz y las sondas de la API con resolución suficiente para comprobar el umbral. El resultado se limita al periodo observado. |
| AC-05 | Integridad y versión | Datos consistentes y frontend y backend correspondientes a la misma revisión de código. | Registro de publicaciones, revisión de base de datos y verificación de adjuntos. |

La aceptación se planificó sobre la versión definitiva, con pruebas automatizadas de lectura y casos funcionales de escritura autorizados. Las brechas de alcance y cobertura se registran como condiciones complementarias de la entrega. El cierre previsto incluía las firmas, la publicación sobre el mismo commit y el aviso a usuarios, sujetos al cumplimiento de los criterios.

## Parte II. Informe de ejecución de Acadex v0.1.0

### 1. Alcance funcional de la versión publicada

La versión publicada incluye gestión de cuentas, tareas personales y trabajo en grupos. La [matriz de alcance](matriz-alcance-v0.1.0.md) evaluó el commit `2d962f631df57543a1374b45d123f1b15fe19950`. El código de la interfaz y de la API coincide con el publicado. Se conserva el contexto de cada prueba, ya sea de laboratorio, revisión de código o verificación operativa.

| Estado según la matriz | Funciones y límites |
| --- | --- |
| Verificadas | Registro e inicio de sesión, gestión de tareas personales, generación de códigos y entrada a grupos, creación y asignación de tareas grupales, consulta de asignaciones. Se verificaron funciones básicas del cronómetro existente, entre ellas el avance, inicio y pausa del contador. |
| Parcialmente implementadas | Subida y descarga de adjuntos, con la unidad del límite de tamaño por ratificar. Creación de grupos, con la descripción opcional en el código. Registro del tiempo y configuración del cronómetro, con límites en su aplicación al historial personal y en las pausas o ajustes globales. |
| Pendientes | Prioridad automática, entrega de avisos de prioridad y vencimiento, y estadísticas grupales por integrante y categoría. |

Los cambios de estadísticas del [PR #105](https://github.com/brayan11-ga/Acadex/pull/105) y de cronómetro del [PR #59](https://github.com/brayan11-ga/Acadex/pull/59) se aplazaron y quedaron fuera de `v0.1.0`. La versión incluye el cronómetro básico y el resumen individual de estadísticas que ya existían.

### 2. Cronograma real de ejecución

#### Ejecución del 03/12/2026

GitHub Actions registra los estados y horas de las ejecuciones. El operador dejó constancia de la suspensión de escrituras, la reapertura y el periodo observado en #128. Las horas de la tabla están en COL.

| Hora | Hito y resultado |
| --- | --- |
| 10:23:42–10:24:33 | Arrancó y terminó la [CI 47138016933](https://github.com/brayan11-ga/Acadex/actions/runs/47138016933) del commit integrado en `main` mediante el [PR #130](https://github.com/brayan11-ga/Acadex/pull/130). Aprobaron sus cuatro trabajos. |
| 10:36:06 | El operador registró la primera suspensión de escrituras. El [respaldo 47141100857](https://github.com/brayan11-ga/Acadex/actions/runs/47141100857) terminó con éxito a las 10:39:40. [Registro del primer respaldo](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7383557432) |
| 10:43:49–13:02:01 | El [primer intento de CD 47142047017](https://github.com/brayan11-ga/Acadex/actions/runs/47142047017) terminó cancelado. El operador registró que se canceló por vencimiento de la ventana de intervención antes de iniciar la publicación. [Reprogramación en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7387848118) |
| 13:15:33 | El operador registró la suspensión de escrituras del segundo intento. [Registro del segundo corte](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7387925813) |
| 13:16:31–13:17:06 | El [respaldo de corte 47171924375](https://github.com/brayan11-ga/Acadex/actions/runs/47171924375) terminó con éxito. El workflow guardó el paquete y `_SUCCESS` en R2 bajo `backups/acadex_2026-12-03_181657_47171924375_1/`. El operador registró nueve adjuntos, cero diferencias y diez archivos verificados mediante SHA-256. |
| 13:19:24–13:30:24 | El [CD 47172468522](https://github.com/brayan11-ga/Acadex/actions/runs/47172468522) publicó en Render (`dep-dc8r6h3rjlhs73faucl0`) y Cloudflare Pages (`ff8bf53c-8917-440a-8b12-18b69f233780`). Ambos despliegues usaron `a34067c1b45c471c4ec2e28bd080e2102fc1dbe1`. El Smoke automático de lectura aprobó. [Registro de publicación](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7388327903) |
| 13:30:24–15:30:24 | El operador registró la reapertura a las 13:30:24 (T0) y el fin de la observación dos horas después. La intervención terminó sin rollback. [Informe final en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391461916) |
| 15:43:19 | GitHub publicó la liberación preliminar. Los tags `v0.1.0` y `v0.1.0-rc.1` apuntan al commit desplegado. [Release v0.1.0](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0) |

Samuel Molina (`Samu432`) aprobó de forma independiente el CD 47172468522 en el entorno `production-cd`. Dejó el comentario «Despliegue revisado y autorizado». Brayan David García Vera autorizó posteriormente conservar el servicio operativo y publicar la liberación preliminar con limitaciones. [Historial de aprobación del CD](https://api.github.com/repos/brayan11-ga/Acadex/actions/runs/47172468522/approvals) · [Decisión de liberación](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391528732)

<a name="resultados-de-aceptación"></a>

### 3. Resultados de aceptación

Los identificadores AC-01 a AC-05 corresponden a los [criterios originales](#casos-de-aceptación). «Cumple» indica que la evidencia respalda el requisito en el alcance indicado. «No cumple» identifica un resultado fuera del umbral. «No acreditado» indica que la evidencia es insuficiente para emitir un juicio.

| ID | Criterio | Estado | Resultado y alcance de la evidencia |
| --- | --- | --- | --- |
| AC-01 | Pruebas de humo | No acreditado | El Smoke automático de lectura aprobó. El operador informó verificaciones funcionales satisfactorias. Falta el registro caso por caso para acreditar que aprobó el 100 % de los flujos críticos sin omisiones, incluidas las comprobaciones de CORS y GET/HEAD exigidas. |
| AC-02 | Estabilidad HTTP | No acreditado | El operador informó una observación favorable. Render registró 587 solicitudes en una consulta de cuatro horas que incluía mantenimiento. Faltan los conteos de solicitudes y de errores inesperados entre las 13:30:24 y las 15:30:24 para calcular si la tasa fue inferior al 1 %. |
| AC-03 | Rendimiento | No cumple | La creación de una tarea con PDF superó los 2 segundos en las tres muestras. Crear una tarea sin adjunto y unirse a un grupo cumplieron en las muestras registradas. La subida aislada quedó sin acreditar. |
| AC-04 | Disponibilidad | No acreditado | Los tres monitores de UptimeRobot terminaron operativos y el operador no reportó nuevos incidentes en la observación. El margen de indisponibilidad del 1 % en dos horas es de 72 segundos. Un sondeo cada cinco minutos deja 300 segundos entre muestras y puede ocultar cortes que excedan ese margen. |
| AC-05 | Integridad y versión | No acreditado | La versión coincide en ambos proveedores. La revisión Alembic de referencia era `20261115_01` y la entrega conservó las migraciones. El respaldo acreditó la integridad del paquete. Falta un registro de conciliación de datos y adjuntos tras la reapertura para acreditar todo el criterio. |

#### Mediciones de AC-03

| Operación | Tiempo observado | Estado |
| --- | --- | --- |
| Crear una tarea sin adjunto | 339 ms | Cumple en la muestra |
| Unirse a un grupo | 274 ms | Cumple en la muestra |
| Crear una tarea con PDF | 6,90 s, 16,25 s y 18,27 s. Media de 13,81 s. | No cumple |
| Subir un archivo como operación aislada | Sin medición acreditada | No acreditado |

El operador midió las peticiones en la pestaña Network de Chrome DevTools. Las tres peticiones con PDF devolvieron HTTP 201 y midieron la creación de la tarea junto con el adjunto. No se registraron el tamaño de los PDF ni la carga concurrente. Las pruebas de Locust corresponden a un laboratorio aislado con datos sintéticos. [Mediciones de #131](https://github.com/brayan11-ga/Acadex/issues/131) · [Laboratorio de rendimiento](rendimiento.md)

#### Condiciones complementarias de la entrega

| Condición | Resultado |
| --- | --- |
| Alcance funcional | La liberación preliminar se autorizó para un alcance limitado. La definición completa de los requisitos incluidos y las exclusiones sigue pendiente en #32. |
| Cobertura de módulos críticos | No cumple el objetivo del 60 % por módulo crítico en la medición histórica de líneas sobre `2d962f6`. Los valores globales fueron 78,38 % en backend y 51,72 % en frontend. En backend, estadísticas y prioridad obtuvo 58,00 %. En frontend, disponibilidad y configuración fue el único módulo crítico que alcanzó el umbral. [Informe de cobertura](cobertura-v0.1.0.md) |

### 4. Desviaciones respecto al plan original

| Punto del plan | Desviación registrada |
| --- | --- |
| Ventana y reapertura | El plan de referencia preveía 14:00–17:00, T0 a las 15:35 y decisión de rollback hasta las 15:50. La primera programación operativa en #128 fue 10:45–13:45, con T0 estimado a las 11:55 y decisión de rollback hasta las 12:15. La segunda fue 13:15–16:15, con T0 estimado a las 14:00 y decisión de rollback hasta las 14:50. T0 se registró a las 13:30:24 y se mantuvieron las dos horas de observación. [Primera programación](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7383317834) · [Reprogramación](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7387848118) |
| Primer intento del CD | Se canceló antes de publicar en los proveedores. El segundo intento usó un nuevo respaldo, posterior a su propia suspensión de escrituras. |
| Autorizaciones y comunicación | La aprobación técnica del CD y la decisión de publicar la versión preliminar quedaron registradas. Las autorizaciones formales del corte y de la reapertura, y el envío de avisos a usuarios, carecen de evidencia específica en el expediente consultado. Los registros horarios acreditan la secuencia de hitos. |
| Verificación posterior | Las mediciones no bastaron para acreditar los umbrales exactos de estabilidad HTTP y disponibilidad. El rendimiento con PDF incumplió el umbral en las muestras registradas. |
| Cierre de la entrega | El líder autorizó la liberación preliminar y la continuidad operativa con las limitaciones documentadas. La decisión se registró sin declarar conformidad total. |

### 5. Limitaciones y mejoras pendientes

| Seguimiento | Pendiente | Responsable asignado |
| --- | --- | --- |
| [#32](https://github.com/brayan11-ga/Acadex/issues/32) | Completar y justificar el alcance funcional, sus exclusiones y la evidencia por requisito. | `brayan11-ga` |
| [#36](https://github.com/brayan11-ga/Acadex/issues/36) | Verificar y mejorar la cobertura de líneas en los módulos críticos por debajo del 60 %. | `brayan11-ga` |
| [#131](https://github.com/brayan11-ga/Acadex/issues/131) | Diagnosticar y optimizar la creación de tareas con PDF. Medir la subida aislada, tamaños de archivo y concurrencia en condiciones reproducibles. | `brayan11-ga` |

Las tres issues siguen abiertas y sin fecha de resolución documentada en este informe.

#### Respaldo, recuperación y referencia de retorno

- El respaldo diario se programó para las 02:00 COL. El respaldo de corte `47171924375` se ejecutó manualmente después de suspender las escrituras del segundo intento. Ambos cubren el esquema `public` de PostgreSQL y los adjuntos de Supabase Storage. Los roles, privilegios, propietarios y ajustes globales requieren un inventario y un tratamiento separados. [Alcance del respaldo](respaldo-y-restauracion.md#alcance-y-configuración-vigente)
- El ensayo local restauró un paquete real previo, `46811126827`, y verificó las 19 tablas, los nueve adjuntos y una descarga autenticada. La duración de unos 7 min 9 s partió del paquete ya descargado. La recuperación completa de producción sigue sin acreditarse, incluidos el traslado desde R2 y el restablecimiento del servicio público dentro del RTO de 4 horas. El RPO de 24 horas se evalúa con la antigüedad del punto recuperable cuando ocurre un incidente. [Ensayo local](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2)
- La intervención dejó previsto el retorno a `843925cc8864de0f3ada7dd4b31508aed67cdf1a` (Render `dep-dc86l1k0916s73aqq6t0`, Pages `9640e0e2-47a0-4525-897b-c5fc81996761`). Para futuras implantaciones, `v0.1.0` y los despliegues registrados en el cronograma sirven como referencia para preparar el retorno. Antes de adoptarlos como destino, deben revalidarse el SHA, la disponibilidad de los artefactos, la compatibilidad del esquema y las sondas. La decisión de recuperar datos depende además de su integridad y de las escrituras posteriores al respaldo. [Verificación previa del retorno](despliegue-nube.md#verificación-previa-del-retorno)

### 6. Lecciones aprendidas

- Registrar por separado las decisiones de integración, corte, aprobación técnica, reapertura y liberación. Cada registro debe identificar al responsable, la hora y la evidencia vinculada. Si se cancela un intento, dejar constancia de si hubo publicaciones y asociar un nuevo respaldo a la siguiente suspensión de escrituras.
- Para una futura implantación, proponer sondeos externos de la interfaz y las dos sondas de la API cada 10 segundos desde una estación autorizada, durante las dos horas desde T0. Guardar marcas de tiempo, respuestas, inicio y fin de fallos, y huecos de medición. Contrastar el historial con los registros del servicio y cuantificar la incertidumbre antes de acreditar el margen de 72 segundos. La propuesta usa los endpoints existentes y no requiere cambios en la infraestructura actual.
- Exportar del mismo intervalo el total de solicitudes y los errores inesperados para AC-02. Registrar el resultado de cada caso de humo y la conciliación tras reabrir. Para rendimiento, medir por separado la creación de tareas con y sin PDF y la subida aislada, con tamaños y carga documentados.

### 7. Registro de conformidad

| Rol | Nombre | Conformidad | Fecha de registro |
| --- | --- | --- | --- |
| Líder de Proyecto | Brayan David García Vera | Aceptado con limitaciones | 03/12/2026 |
| Líder Técnico | Brayan David García Vera | Aceptado con limitaciones | 03/12/2026 |
| Responsable QA | Santiago Patiño | Aceptado con limitaciones | 03/12/2026 |

El [PR #141](https://github.com/brayan11-ga/Acadex/pull/141) dejó constancia nominal de la aceptación con limitaciones. El registro se basa en la autorización del líder y en la aceptación de QA comunicada por él. Las fechas corresponden al registro nominal. No se aportaron firmas manuscritas. El cierre de #128 se registró tras integrar los PR #140 y #141. [Autorización en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391528732) · [Cierre de la intervención](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7396609647)

## Anexos

### A. Matriz breve de riesgos

| Riesgo | Control previsto o propuesto | Evidencia o estado |
| --- | --- | --- |
| Inconsistencia entre PostgreSQL y los adjuntos | Suspender escrituras antes de copiar y conciliar registros y objetos antes de una recuperación. | El respaldo de corte publicó el paquete y verificó sus archivos. La restauración completa en producción queda sin acreditar. |
| Publicación de versiones distintas o despliegues competidores | Verificar el SHA de ambos proveedores y comprobar los automatismos antes del corte. | El CD registró un solo SHA para Render y Pages. |
| Reapertura con fallos críticos | Verificar sondas y flujos críticos. Mantener disponible un destino compatible de rollback. | El Smoke de lectura aprobó. Sigue faltando el detalle de todos los casos de AC-01. |
| Fallos breves o errores HTTP sin medir | Conservar registros del intervalo exacto y aumentar la resolución de la observación en futuras implantaciones. | AC-02 y AC-04 quedaron sin acreditar. |
| Demora al crear tareas con PDF | Medir la petición combinada y la subida aislada con tamaños y carga registrados. | Las tres muestras con PDF superaron los 2 segundos. Seguimiento en #131. |

### B. Plan de comunicación

El plan original contemplaba el canal interno del equipo, el registro en el repositorio y la página de mantenimiento. Para los avisos directos a usuarios, el registro del canal y del envío queda por documentar.

| Momento | Responsable y destinatario | Mensaje previsto | Evidencia del 03/12/2026 |
| --- | --- | --- | --- |
| Antes del corte | Soporte a usuarios. Líder de Proyecto al equipo. | Horario, impacto del mantenimiento y canal de soporte. | #128 conserva la programación interna. Falta constancia específica del envío a usuarios. |
| Durante la intervención | DevOps y DBA al equipo. Soporte a usuarios. | Suspensión de escrituras, respaldo, estado del CD y aviso durante el mantenimiento. | La suspensión, el respaldo y el CD constan en #128 y en Actions. La guía documenta la página de mantenimiento. Falta evidencia específica de la comunicación a usuarios durante el corte. |
| Reapertura y cierre | Líder de Proyecto y DevOps al equipo. Soporte a usuarios. | Hora de reapertura, estado del servicio, resultado y limitaciones de la versión. | El operador registró T0 en #128. La release y el cierre son públicos. Falta constancia de un aviso directo de reapertura o cierre a usuarios. |

### C. Glosario técnico

| Término | Significado en este plan |
| --- | --- |
| SENA / ADSO | Servicio Nacional de Aprendizaje / Análisis y Desarrollo de Software. |
| API / frontend / backend | Interfaz de programación que expone operaciones, interfaz web de usuario y servicio que procesa las operaciones, respectivamente. |
| CI / CD | Integración continua y despliegue continuo. En Acadex, CI comprueba la revisión y el CD coordinado de producción se inicia manualmente. |
| DBA / QA / DevOps | Administrador de base de datos, responsable de aseguramiento de calidad y función técnica que prepara y opera la entrega. |
| PR / commit / SHA / tag / RC | Solicitud de integración, revisión registrada, identificador de esa revisión, etiqueta de versión y candidata a liberación. SHA-256 identifica la huella usada para verificar archivos del respaldo. |
| RF / RNF | Requisito funcional y requisito no funcional. Un RNF fija, por ejemplo, un umbral de tiempo de respuesta o disponibilidad. |
| COL / UTC / T0 | Hora de Colombia, tiempo universal coordinado y momento real de reapertura pública. |
| DNS / HTTP / HTTPS | Sistema de nombres de dominio, protocolo de transferencia web y versión protegida por TLS. |
| TLS / CORS | Protocolo de seguridad de transporte y mecanismo que regula el acceso del navegador entre orígenes. |
| GET / HEAD y sonda | Métodos de consulta HTTP con y sin cuerpo de respuesta, respectivamente. Una sonda consulta un endpoint para medir la salud del servicio. |
| Smoke / Alembic | Prueba de humo de flujos esenciales y herramienta que versiona el esquema de PostgreSQL. |
| Storage / R2 / `_SUCCESS` | Almacenamiento de adjuntos de Supabase, almacenamiento de respaldos de Cloudflare y marcador de que terminó la carga del respaldo. |
| RPO / RTO / rollback | Objetivo del punto de recuperación, objetivo del tiempo de recuperación y reversión a una versión anterior. |
| PDF / ms | Formato de documento portátil y milisegundos. |

### D. Índice de evidencias

| Tema | Referencias |
| --- | --- |
| Arquitectura e inicio de operación | [Arquitectura](arquitectura.md) · [Servicios y registro de despliegues](despliegue-nube.md#registro-de-despliegues) · [Historial del 12/10/2026](https://github.com/brayan11-ga/Acadex/commits/main/?since=2026-10-12&until=2026-10-13) |
| Preparación y proveedores | [Modo de mantenimiento](modo-mantenimiento.md) · [CD coordinado](cd-coordinado.md) · [Validación previa de proveedores](cd-coordinado.md#validar-sin-desplegar) |
| Ejecución de v0.1.0 | [Issue #128](https://github.com/brayan11-ga/Acadex/issues/128) · [CI 47138016933](https://github.com/brayan11-ga/Acadex/actions/runs/47138016933) · [Respaldo 47171924375](https://github.com/brayan11-ga/Acadex/actions/runs/47171924375) · [CD 47172468522 y artefactos](https://github.com/brayan11-ga/Acadex/actions/runs/47172468522) · [Release v0.1.0](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0) |
| Datos y retorno | [Migraciones y TLS](DESPLIEGUE_ALEMBIC.md) · [Respaldo de corte](respaldo-y-restauracion.md#respaldo-de-corte-de-v010) · [Ensayo con el paquete real de R2](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) · [Ensayo de rollback](despliegue-nube.md#rollback-de-software) |
| Aceptación y mediciones | [Informe final del operador](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391461916) · [Pruebas y evidencias](calidad-y-pruebas.md#evidencias-transferidas) · [Monitoreo](despliegue-nube.md#monitoreo) · [RNF-001](RNF/RNF-001.md) · [RNF-009](RNF/RNF-009.md) |
| Alcance y cobertura | [Matriz de alcance](matriz-alcance-v0.1.0.md) · [Informe de cobertura](cobertura-v0.1.0.md) · [Comparación de la candidata auditada con la publicada](https://github.com/brayan11-ga/Acadex/compare/2d962f631df57543a1374b45d123f1b15fe19950...a34067c1b45c471c4ec2e28bd080e2102fc1dbe1) · [Revisión de alcance y cobertura en #129](https://github.com/brayan11-ga/Acadex/pull/129) |
| Cierre documental y conformidad | [PR #140](https://github.com/brayan11-ga/Acadex/pull/140) · [PR #141](https://github.com/brayan11-ga/Acadex/pull/141) · [Registro de conformidad](#7-registro-de-conformidad) |
