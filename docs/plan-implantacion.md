# Plan de implantación de Acadex

**Servicio Nacional de Aprendizaje (SENA) — Análisis y Desarrollo de Software**

Acadex es una aplicación web para organizar tareas académicas individuales y grupales. Este plan establece cómo publicar una nueva versión, proteger la información de los usuarios, verificar el funcionamiento del sistema y recuperar el servicio si se presenta un fallo.

**v0.1.0** se publicó el 3 de diciembre de 2026 como primera liberación preliminar de desarrollo, con alcance limitado. La versión v1.0.0 se reserva para una futura entrega estable. [Release v0.1.0](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0)

## 1. Información general del proyecto

| Campo | Descripción |
| --- | --- |
| Nombre del sistema | Acadex — Gestión de tareas académicas |
| Implantación inicial | 12 de octubre de 2026 |
| Nueva implantación | 3 de diciembre de 2026 |
| Ventana de referencia del plan | 14:00–17:00 COL (UTC−5) |
| Ventana programada para el segundo intento | 13:15–16:15 COL |
| Líder de implantación | Brayan David García Vera |
| Versión / build | `v0.1.0-rc.1` desplegada y `v0.1.0` publicada sobre `a34067c1b45c471c4ec2e28bd080e2102fc1dbe1` |

La [secuencia planificada](#4-secuencia-de-actividades-de-despliegue) conserva el horario de referencia. El [registro de ejecución](#ejecución-del-03122026) recoge la reprogramación y las horas registradas en #128.

### Infraestructura

| Componente | Servicio |
| --- | --- |
| Interfaz web (React y TypeScript) | Cloudflare Pages |
| API (FastAPI y Docker) | Render |
| Base de datos PostgreSQL y almacenamiento privado de adjuntos | Supabase |
| Integración, despliegue y respaldos automatizados | GitHub Actions |
| Almacenamiento de respaldos | Cloudflare R2 |
| Monitoreo de disponibilidad | UptimeRobot |

La aplicación ya está en producción. Se han realizado ensayos de recuperación de datos, reversión de software, pruebas de humo y rendimiento, además de verificaciones de conectividad, certificados y seguridad. Estas evidencias respaldan la preparación de la implantación, pero no sustituyen la aceptación de la nueva versión.

## 2. Roles y responsables

| Rol | Responsable | Funciones | Canal de contacto |
| --- | --- | --- | --- |
| Líder de Proyecto / Product Owner | Brayan David García Vera | Coordinar la entrega, gestionar autorizaciones y decidir la continuidad o reversión. | Canal del equipo |
| Líder Técnico / DevOps | Brayan David García Vera | Gestionar infraestructura, mantenimiento, despliegue y monitoreo técnico. | Canal del equipo |
| Desarrollo Backend / Frontend | Equipo de Acadex | Corregir incidencias de aplicación y apoyar las verificaciones. | Canal del equipo |
| Administrador de BD (DBA) | Juan David Urbano | Verificar respaldos, migraciones, integridad y recuperación de datos. | Canal del equipo |
| Control de Calidad (QA) | Santiago Patiño | Ejecutar las pruebas de aceptación y registrar resultados. | Canal del equipo |
| Soporte / Nivel 1-2 | Samuel Molina | Comunicar el mantenimiento, atender incidencias y vigilar disponibilidad. | Canal del equipo |

El canal de trabajo es la comunicación interna del equipo y el [repositorio del proyecto](https://github.com/brayan11-ga/Acadex). Los contactos directos se gestionan internamente. El líder de proyecto coordina el inicio y la reapertura; la ejecución automatizada de producción requiere además la aprobación de un revisor distinto de quien la inicia.

## 3. Prerrequisitos y checklist previo

| ID | Actividad | Responsable | Estado al preparar el plan |
| --- | --- | --- | --- |
| PR-01 | Registrar la autorización formal del paso a producción y la ventana efectiva. | Líder de Proyecto | Pendiente de ejecución |
| PR-02 | Verificar respaldo de la base de datos y los adjuntos. Confirmar que puede recuperarse la información y preparar el respaldo de corte. | DBA / DevOps | Recuperación ensayada; respaldo de corte por generar |
| PR-03 | Identificar la versión candidata, comprobar la integración continua y registrar la versión anterior recuperable. | DevOps | Procedimiento y retorno preparados; verificación de candidata al corte |
| PR-04 | Comprobar dominio, DNS, HTTPS y sondas de salud. Confirmar que no hay publicaciones automáticas competidoras ni despliegues en curso. | DevOps | Verificado el 02/12; revalidar al corte |
| PR-05 | Verificar configuración de producción, permisos de publicación, credenciales de prueba, conexión cifrada, almacenamiento privado y compatibilidad del esquema de datos. | DevOps / DBA / Desarrollo | Configuración y lectura verificadas el 02/12; controles de candidata al corte |
| PR-06 | Informar a los usuarios sobre el horario, el impacto del mantenimiento y el canal de soporte. | Soporte | Pendiente de ejecución |

Los identificadores PR-01 a PR-06 corresponden a los prerrequisitos del plan, no a solicitudes de cambios del repositorio. Los controles se marcan como OK cuando se comprueba su cumplimiento para la entrega. No se inicia el corte si falta una autorización obligatoria o un control de seguridad.

## 4. Secuencia de actividades de despliegue

El cronograma conserva las horas estimadas y los estados previos al corte para la ventana de referencia de 14:00 a 17:00 COL. Cada actividad depende del resultado de la anterior.

**T0** es el momento real en que se restablece el acceso público. La observación de estabilidad dura dos horas completas desde T0.

### Fase 1. Pre-despliegue (preparación)

| N.º | Hora estimada (COL) | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 1.1 | 14:00–14:10 | Activar el mantenimiento, dejar terminar las operaciones en curso y suspender las escrituras de la aplicación, integraciones y accesos privados a PostgreSQL y Storage. | DevOps / DBA | Aviso visible, respuesta HTTP 503 y escrituras suspendidas. | Por ejecutar |
| 1.2 | 14:10–14:25 | Generar el respaldo de corte de PostgreSQL y los adjuntos después de confirmar la suspensión de escrituras. Verificar la integridad y el acceso al paquete. | DBA / DevOps | Respaldo completo en R2, marcador de éxito y huellas SHA-256 verificadas. | Por ejecutar |
| 1.3 | 14:25–14:30 | Confirmar compatibilidad del esquema, versión candidata y destino de retorno; mantener suspendidas las escrituras. | DBA / DevOps | Respaldo y retorno identificados; condiciones de publicación verificadas. | Por ejecutar |

La suspensión de escrituras se realiza antes del respaldo para mantener un punto de recuperación coherente.

### Fase 2. Ejecución del despliegue

| N.º | Hora estimada (COL) | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 2.1 | 14:30–14:40 | Iniciar el despliegue coordinado con la versión candidata, el respaldo de corte y la aprobación independiente. Preparar el contenedor del backend. | DevOps | Controles automáticos superados y compilación correcta. | Por ejecutar |
| 2.2 | 14:40–14:55 | Ejecutar el proceso de migración de Alembic antes del arranque del backend. Si no hay cambios de esquema, verificar la revisión existente. | DBA / DevOps | Migración sin errores y revisión de base de datos compatible. | Por ejecutar |
| 2.3 | 14:55–15:20 | Publicar el backend en Render y, después de comprobar su salud interna, el frontend en Cloudflare Pages. | DevOps / Desarrollo | Ambos servicios publicados desde la misma revisión de código. | Por ejecutar |
| 2.4 | 15:20–15:25 | Verificar conexión a PostgreSQL, acceso a Storage e integraciones externas incluidas en la entrega. | Desarrollo / DBA | Dependencias operativas y acceso autorizado. | Por ejecutar |

Las actividades 2.1 a 2.3 forman parte del despliegue automatizado. Sus tiempos son referencias, no duraciones garantizadas. Las escrituras permanecen suspendidas hasta autorizar la reapertura.

### Fase 3. Post-despliegue y verificación

| N.º | Hora estimada (COL) | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 3.1 | 15:25–15:35 | Comprobar internamente la salud de la aplicación, la base de datos y las pruebas de humo accesibles. | QA / DevOps / DBA | Sondas internas correctas, datos íntegros y autorización de reapertura. | Por ejecutar |
| 3.2 | Antes de T0 y durante las dos horas siguientes | Revisar registros de errores, disponibilidad y respuestas HTTP. | DevOps / Soporte | Sin excepciones fatales ni errores recurrentes; mediciones completas. | Por ejecutar |
| 3.3 | 15:35–15:45 (T0 previsto: 15:35) | Desactivar el mantenimiento y completar las pruebas de humo públicas, incluidas las operaciones funcionales autorizadas. | DevOps / QA | Aplicación accesible, sondas HTTP 200 y flujos críticos correctos. | Por ejecutar |
| 3.4 | Desde las 17:35, o T0 + 2 h | Consolidar resultados, registrar firmas, publicar la liberación preliminar y comunicar el cierre si se cumplen los criterios de aceptación. | Líder de Proyecto / QA / Soporte | Evidencias completas y comunicación de cierre registrada. | Por ejecutar |

Se reserva hasta las 15:50 para decidir la reversión ante fallos críticos inmediatos. La observación puede continuar después de la ventana de mantenimiento. Si la reapertura prevista se retrasa, no se omiten controles ni se acorta el periodo de observación.

### Ejecución del 03/12/2026

El [primer horario registrado](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7383317834) preveía una ventana de 10:45–13:45 COL. Según #128, el [primer intento](https://github.com/brayan11-ga/Acadex/actions/runs/47142047017) se canceló por vencimiento de la ventana de intervención antes de iniciar la publicación. Para el segundo intento se programó la ventana de 13:15–16:15 COL, con reapertura estimada a las 14:00 y límite de decisión de rollback a las 14:50. [Reprogramación en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7387848118)

| Hito | Resultado registrado (COL) |
| --- | --- |
| Integración y candidata | [PR #130](https://github.com/brayan11-ga/Acadex/pull/130) integrado en `main`. Los cuatro jobs de la [CI de push 47138016933](https://github.com/brayan11-ga/Acadex/actions/runs/47138016933) aprobaron para el SHA de `v0.1.0-rc.1`. |
| Suspensión de escrituras | Registrada a las 13:15:33 antes del respaldo. [Registro del segundo corte](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7387925813) |
| Respaldo de corte | [Run 47171924375](https://github.com/brayan11-ga/Acadex/actions/runs/47171924375), de 13:16:31 a 13:17:06, sobre el SHA de la candidata. El operador registró nueve adjuntos, cero diferencias y diez archivos verificados mediante SHA-256. El workflow guardó el paquete y `_SUCCESS` bajo el prefijo R2 `backups/acadex_2026-12-03_181657_47171924375_1/`. |
| CD y publicación en proveedores | [Run 47172468522](https://github.com/brayan11-ga/Acadex/actions/runs/47172468522) exitoso, con aprobación independiente de `production-cd`. Render publicó `dep-dc8r6h3rjlhs73faucl0` y Pages publicó `ff8bf53c-8917-440a-8b12-18b69f233780`, ambos sobre el SHA de la candidata. [Registro del despliegue](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7388327903) |
| Reapertura y observación | T0 a las 13:30:24 según el operador. El Smoke automático de lectura aprobó. La observación terminó a las 15:30:24 y no se ejecutó rollback. [Informe final en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391461916) |
| Liberación preliminar | GitHub publicó `v0.1.0` a las 15:43:19, sobre el mismo commit de `v0.1.0-rc.1`. [Release publicada](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0) |

La aprobación independiente del CD consta en su ejecución y la autorización de publicación preliminar, en [la decisión del líder](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391528732). Los comentarios de #128 registran la programación, la suspensión y el T0. Falta allí el registro específico del aviso a usuarios y de las autorizaciones formales del corte y la reapertura.

## 5. Plan de marcha atrás (rollback)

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

La restauración de la base de datos no es automática ni necesaria en todos los rollbacks: se utiliza cuando hay pérdida o corrupción de datos y después de evaluar las escrituras realizadas. No se sustituye la base de producción por una copia antigua sin conciliación.

**Objetivos de recuperación:** RPO de 24 horas (pérdida máxima de datos prevista) y RTO de 4 horas (tiempo objetivo de restablecimiento verificado). Los ensayos anteriores aportan evidencia de recuperación, no una garantía de esos tiempos ante cualquier incidente.

## 6. Criterios de aceptación y cierre de la implantación

### Casos de aceptación

| Criterio | Resultado requerido | Evidencia |
| --- | --- | --- |
| Pruebas de humo | 100 % de los flujos críticos aprobados, sin omisiones. | Registro, inicio y cierre de sesión, navegación, API y base de datos, tareas personales y grupales, permisos y adjuntos. Verificación de CORS y GET/HEAD de ambas sondas. |
| Estabilidad | Menos del 1 % de errores HTTP inesperados en las dos primeras horas desde T0. | Total de solicitudes a la API pública, errores 5xx y 4xx inesperados confirmados, porcentaje e intervalo medido. |
| Rendimiento | Menos de 2 segundos al crear una tarea, unirse a un grupo y subir un archivo. | Medición por operación, ambiente, carga y muestra registrados por QA. |
| Disponibilidad | Al menos 99 % durante el intervalo inicial de dos horas desde T0. | Historial de la interfaz y las sondas de la API con resolución suficiente para comprobar el umbral. No acredita disponibilidad mensual. |
| Integridad y versión | Datos consistentes y frontend y backend correspondientes a la misma revisión de código. | Registro de publicaciones, revisión de base de datos y verificación de adjuntos. |

La aceptación se realiza sobre la versión definitiva. Las pruebas de lectura automatizadas se complementan con los casos funcionales de escritura autorizados. Una medición insuficiente no se registra como aprobada. Las brechas de alcance y cobertura deben conservarse y resolverse formalmente cuando afecten a los criterios de entrega; la versión preliminar no elimina esos controles.

### Resultados de aceptación

Brayan David García Vera autorizó mantener el servicio operativo y publicar `v0.1.0` como liberación preliminar de alcance limitado. La implantación técnica terminó con éxito y la aceptación quedó limitada por los resultados siguientes. [Decisión de liberación en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391528732)

| Criterio | Resultado del 03/12/2026 |
| --- | --- |
| CI, respaldo y CD | Los tres finalizaron con éxito. Render y Pages publicaron el mismo SHA. |
| Pruebas de humo y funcionales | El Smoke automático de lectura aprobó. El operador informó pruebas funcionales satisfactorias. El informe final carece del desglose necesario para acreditar el 100 % de los casos críticos sin omisiones. |
| Estabilidad HTTP | Observación favorable. Render registró 587 solicitudes en una consulta de cuatro horas que incluyó mantenimiento. Falta el conteo exacto de solicitudes y errores inesperados en las dos horas desde T0 para acreditar el umbral de menos del 1 %. |
| Disponibilidad | Los tres monitores de UptimeRobot terminaron operativos y no detectaron nuevos incidentes en la observación. El intervalo de sondeo de cinco minutos no permite comprobar el 99 % en dos horas, cuyo margen de indisponibilidad es de 72 segundos. |
| Rendimiento ([RNF-001](RNF/RNF-001.md)) | Cumplimiento parcial. Crear una tarea sin adjunto tomó 339 ms y unirse a un grupo, 274 ms. Crear una tarea con PDF tomó 6,90 s, 16,25 s y 18,27 s (media de 13,81 s). Quedó pendiente medir la subida aislada. [#131](https://github.com/brayan11-ga/Acadex/issues/131) |
| Cobertura de módulos críticos | La medición de líneas sobre `2d962f6` registró 78,38 % global en backend y 51,72 % en frontend. Algunos módulos críticos quedaron por debajo del 60 %. [Informe de cobertura](cobertura-v0.1.0.md) · [#36](https://github.com/brayan11-ga/Acadex/issues/36) |
| Alcance funcional | La liberación conserva el alcance limitado acordado en #128. La definición completa del alcance y sus exclusiones sigue en [#32](https://github.com/brayan11-ga/Acadex/issues/32). |

El [informe final](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391461916) documenta la observación entre las 13:30:24 y las 15:30:24 COL. Las issues #32, #36 y #131 siguen abiertas.

### Firmas de conformidad

| Rol | Nombre | Conformidad | Fecha de registro |
| --- | --- | --- | --- |
| Líder de Proyecto | Brayan David García Vera | Aceptado con limitaciones | 03/12/2026 |
| Líder Técnico | Brayan David García Vera | Aceptado con limitaciones | 03/12/2026 |
| Responsable QA | Santiago Patiño | Aceptado con limitaciones | 03/12/2026 |

Registro nominal de conformidad con limitaciones, según la autorización del líder en [#128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391528732) y la confirmación de aceptación de QA comunicada por el líder. No corresponde a firmas manuscritas ni certifica el cumplimiento total de los criterios de aceptación.

### Índice de anexos y evidencias

Los anexos enlazan los procedimientos de operación y las evidencias de preparación, ejecución y seguimiento.

| Anexo | Documentación |
| --- | --- |
| A. Arquitectura e implantación histórica | [Arquitectura](arquitectura.md) · [Servicios y registro de despliegues](despliegue-nube.md#registro-de-despliegues) · [Historial de la implantación inicial](https://github.com/brayan11-ga/Acadex/commits/main/?since=2026-10-12&until=2026-10-13) |
| B. Mantenimiento y despliegue | [Modo de mantenimiento](modo-mantenimiento.md) · [CD coordinado](cd-coordinado.md) · [Validación de proveedores](cd-coordinado.md#validar-sin-desplegar) |
| C. Datos y recuperación | [Migraciones y TLS](DESPLIEGUE_ALEMBIC.md) · [Respaldo y restauración real](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) |
| D. Reversión de software | [Ensayo de rollback](despliegue-nube.md#rollback-de-software) · [Identificación y verificación de versiones de retorno](despliegue-nube.md#verificación-previa-del-retorno) |
| E. Calidad y monitoreo | [Pruebas y evidencias](calidad-y-pruebas.md#evidencias-transferidas) · [Rendimiento](rendimiento.md) · [Monitoreo y medición HTTP](despliegue-nube.md#monitoreo) |
| F. Alcance y calidad pendiente | [Matriz de requisitos](matriz-alcance-v0.1.0.md) · [Informe de cobertura](cobertura-v0.1.0.md) · [Registro de alcance](https://github.com/brayan11-ga/Acadex/issues/32) · [Registro de cobertura](https://github.com/brayan11-ga/Acadex/issues/36) · [Revisión documental](https://github.com/brayan11-ga/Acadex/pull/129) |
| G. Registro de intervención y conformidad | [Registro de la intervención](https://github.com/brayan11-ga/Acadex/issues/128) · [Firmas](#firmas-de-conformidad) |

Los resultados de laboratorio, las evidencias históricas y los registros de verificación conservan su fecha y entorno originales. El expediente de continuidad contiene las capturas e informes identificados en su índice de evidencias. El registro de intervención reúne los datos efectivos de la nueva publicación y su aceptación.
