# Plan de implantación de Acadex

**Servicio Nacional de Aprendizaje (SENA) — Análisis y Desarrollo de Software**

Acadex es una aplicación web para organizar tareas académicas individuales y grupales. Este plan establece cómo publicar una nueva versión, proteger la información de los usuarios, verificar el funcionamiento del sistema y recuperar el servicio si se presenta un fallo.

La versión objetivo es **v0.1.0**, primera liberación formal de desarrollo con alcance limitado. Incluye las funcionalidades integradas y verificadas para la entrega. Las funcionalidades todavía en desarrollo y las brechas de calidad se registran en la documentación complementaria. La versión v1.0.0 se reserva para una futura entrega estable.

## 1. Información general del proyecto

| Campo | Descripción |
| --- | --- |
| Nombre del sistema | Acadex — Gestión de tareas académicas |
| Implantación inicial | 12 de octubre de 2026 |
| Fecha prevista de la nueva implantación | 3 de diciembre de 2026, como referencia de planificación |
| Ventana de mantenimiento prevista | 14:00 a 17:00, hora de Colombia (UTC−5) |
| Líder de implantación | Brayan David García Vera |
| Versión / build | v0.1.0-rc.1 durante el despliegue; v0.1.0 como liberación preliminar tras la aceptación |

La ventana anterior venció sin ejecutar la nueva implantación. El horario de este documento es una planificación de referencia, no una intervención autorizada o realizada. Antes del corte se registra la fecha y el horario efectivos; si se reprograma, se conserva la secuencia y se ajustan las horas de decisión y recuperación.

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

| ID | Actividad | Responsable | Estado |
| --- | --- | --- | --- |
| PR-01 | Registrar la autorización formal del paso a producción y la ventana efectiva. | Líder de Proyecto | Pendiente de ejecución |
| PR-02 | Verificar respaldo de la base de datos y los adjuntos. Confirmar que puede recuperarse la información y preparar el respaldo de corte. | DBA / DevOps | Recuperación ensayada; respaldo de corte por generar |
| PR-03 | Identificar la versión candidata, comprobar la integración continua y registrar la versión anterior recuperable. | DevOps | Procedimiento y retorno preparados; verificación de candidata al corte |
| PR-04 | Comprobar dominio, DNS, HTTPS y sondas de salud. Confirmar que no hay publicaciones automáticas competidoras ni despliegues en curso. | DevOps | Verificado el 02/12; revalidar al corte |
| PR-05 | Verificar configuración de producción, permisos de publicación, credenciales de prueba, conexión cifrada, almacenamiento privado y compatibilidad del esquema de datos. | DevOps / DBA / Desarrollo | Configuración y lectura verificadas el 02/12; controles de candidata al corte |
| PR-06 | Informar a los usuarios sobre el horario, el impacto del mantenimiento y el canal de soporte. | Soporte | Pendiente de ejecución |

Los identificadores PR-01 a PR-06 corresponden a los prerrequisitos del plan, no a solicitudes de cambios del repositorio. Los controles se marcan como OK cuando se comprueba su cumplimiento para la entrega. No se inicia el corte si falta una autorización obligatoria o un control de seguridad.

## 4. Secuencia de actividades de despliegue

El cronograma utiliza la ventana de referencia de 14:00 a 17:00. Las horas son estimadas y se ajustan al horario efectivo de intervención. El paso a la actividad siguiente depende del resultado de la anterior, no solo de la hora.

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

Tras la aceptación, se publica v0.1.0 sobre la misma revisión de código de la candidata aprobada y se informa a los usuarios. A la fecha de elaboración del plan, esta nueva implantación no se ha ejecutado.

### Firmas de conformidad

| Rol | Nombre | Firma y fecha |
| --- | --- | --- |
| Líder de Proyecto | Brayan David García Vera | |
| Líder Técnico | Brayan David García Vera | |
| Responsable QA | Santiago Patiño | |

Las firmas se diligencian al cierre de la implantación.

### Índice de anexos y evidencias

Las siguientes referencias contienen los procedimientos detallados y registros técnicos. Los números de seguimiento, revisiones de código e identificadores de publicación se conservan allí y no se repiten en las actividades del plan.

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
