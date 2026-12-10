# Plan de implantación — Acadex

> [!NOTE]
> Este documento registra el plan y la ejecución de la implantación de Acadex v0.1.0. El proyecto se desarrolló en el SENA. El [informe de retiro de producción](retiro-produccion.md) registra el estado de los servicios al cierre del 9 de diciembre de 2026.

## 1. Información general del proyecto

- **Nombre del Sistema:** Acadex — Sistema de Gestión de Tareas Académicas.
- **Fecha de Implantación:** 03/12/2026.
- **Ventana de Mantenimiento / Despliegue:** 13:15–16:15 COL.
- **Líder de Implantación:** Brayan David García Vera.
- **Versión / Build:** v0.1.0 — Liberación preliminar.

La implantación inicial fue el 12/10/2026. La ventana original de referencia para v0.1.0 era de 14:00 a 17:00 COL. La ventana efectiva corresponde al segundo intento del 03/12/2026. El [informe de ejecución](#informe-de-ejecución-de-la-implantación) recoge los horarios reales. Las horas de este documento se expresan en hora de Colombia (UTC−5).

### Objetivo

Implantar una nueva versión de Acadex para la organización y el seguimiento de tareas académicas individuales y grupales. El plan establece cómo proteger los datos, verificar las funciones incluidas y restablecer el servicio si se presenta un fallo.

### Alcance

- Registro e inicio de sesión, gestión de cuentas y administración de tareas personales.
- Creación de grupos, incorporación mediante códigos, asignación de tareas y consulta de asignaciones.
- Subida y descarga de adjuntos, funciones básicas del cronómetro y resumen individual de estadísticas.
- Pruebas automatizadas, despliegue coordinado, mantenimiento, monitoreo, respaldo y recuperación.

La matriz de requisitos recoge el nivel de implementación y verificación de cada función. En el corte de esta implantación quedaron por resolver la unidad del límite de adjuntos, la obligatoriedad de la descripción de grupos y la aplicación al historial personal de algunas funciones del cronómetro. [Matriz de requisitos y cobertura](#f-matriz-de-requisitos-y-cobertura)

### Fuera del alcance de esta entrega

Las mejoras de estadísticas del PR #105 y de cronómetro del PR #59 se aplazaron. También quedaron pendientes la prioridad automática, la entrega de avisos y los agregados de estadísticas grupales. El cumplimiento completo de los requisitos y la liberación estable v1.0.0 corresponden a entregas posteriores.

### Infraestructura tecnológica

| Componente | Tecnología o plataforma |
| --- | --- |
| Frontend | React y TypeScript en Cloudflare Pages |
| Backend | FastAPI y Docker en Render |
| Base de datos | PostgreSQL en Supabase |
| Almacenamiento de adjuntos | Supabase Storage, con acceso privado |
| Control de versiones | Git y GitHub |
| Automatización | GitHub Actions |
| Almacenamiento de respaldos | Cloudflare R2 |
| Monitoreo | UptimeRobot |

<a name="2-roles-y-responsables"></a>

## 2. Roles y responsabilidades

Esta distribución se aplica a la continuidad del proyecto y a las próximas implantaciones. El informe y el registro de conformidad conservan las actuaciones y los roles del 03/12/2026.

| Rol | Responsable | Funciones principales |
| --- | --- | --- |
| Líder de proyecto | Brayan David García Vera | Coordinar el cronograma, las comunicaciones y los riesgos. Autorizar el corte, la reapertura y la decisión de continuar o revertir. |
| Líder técnico | Samuel Molina | Coordinar la preparación técnica, la infraestructura y los despliegues. Informar el estado de los servicios y atender incidencias. |
| Responsable QA funcional | Santiago Patiño | Verificar los requisitos y flujos críticos. Registrar los resultados y las incidencias de las pruebas funcionales. |
| Responsable QA técnico y de datos | Juan David Urbano | Verificar los respaldos, las migraciones y la integridad de los datos. Revisar el rendimiento, el monitoreo y los resultados técnicos. |

Todos los integrantes apoyan el desarrollo, la documentación y la resolución de incidencias según las necesidades del proyecto. Un integrante distinto de quien inicia el despliegue debe aprobar su ejecución en producción.

## 3. Prerrequisitos y checklist previo

| ID | Actividad | Responsable |
| --- | --- | --- |
| PR-01 | Registrar la autorización formal del corte y la ventana efectiva. | Líder de proyecto |
| PR-02 | Verificar que el respaldo de datos y adjuntos es recuperable y preparar el respaldo de corte. | Líder técnico y QA técnico |
| PR-03 | Confirmar la versión candidata, la CI y la versión de retorno. | Líder técnico |
| PR-04 | Comprobar DNS, HTTPS y sondas de salud. Revisar si hay publicaciones automáticas competidoras o despliegues en curso. | Líder técnico |
| PR-05 | Verificar los accesos, permisos, credenciales de prueba, conexión cifrada, almacenamiento privado y compatibilidad de la base de datos. | Líder técnico y QA técnico |
| PR-06 | Informar a los usuarios el horario, el impacto del mantenimiento y el canal de soporte. | Líder de proyecto |
| PR-07 | Verificar los flujos funcionales críticos en el entorno de pruebas. | QA funcional |

PR-07 se incorpora para próximas implantaciones. El corte requiere las autorizaciones obligatorias y la verificación previa de los controles de seguridad.

## 4. Secuencia de actividades de despliegue

El cronograma conserva las horas de referencia originales, de 14:00 a 17:00 COL, con los responsables actuales. T0 es la hora efectiva de reapertura. La observación dura dos horas completas desde T0.

<a name="fase-1-pre-despliegue-preparación"></a>

### Fase 1. Preparación

| Horario previsto | Actividad | Responsable |
| --- | --- | --- |
| 14:00–14:10 | Activar el mantenimiento. Esperar las operaciones en curso, suspender las escrituras de la aplicación y los procesos privados, y comprobar el aviso y la respuesta HTTP 503. | Líder técnico y QA técnico |
| 14:10–14:25 | Generar el respaldo de corte después de la suspensión. Verificar su acceso, integridad y marcador de finalización. | Líder técnico y QA técnico |
| 14:25–14:30 | Confirmar la versión candidata, la compatibilidad del esquema y el destino de retorno. | Líder técnico y QA técnico |

### Fase 2. Ejecución

| Horario previsto | Actividad | Responsable |
| --- | --- | --- |
| 14:30–14:40 | Iniciar el despliegue coordinado con la versión candidata, el respaldo de corte y la aprobación independiente. | Líder técnico |
| 14:40–14:55 | Ejecutar las migraciones antes del arranque del backend. Si el esquema se mantiene, verificar su revisión. | Líder técnico y QA técnico |
| 14:55–15:20 | Publicar el backend, comprobar su salud interna y publicar el frontend desde la misma revisión. | Líder técnico |
| 15:20–15:25 | Verificar las conexiones con la base de datos, el almacenamiento de archivos y las integraciones incluidas. | QA técnico |

### Fase 3. Verificación y estabilización

| Horario previsto | Actividad | Responsable |
| --- | --- | --- |
| 15:25–15:35 | Comprobar la salud interna, los datos y los flujos accesibles. Mantener suspendidas las escrituras hasta que se autorice la reapertura. | Líder técnico, QA técnico y QA funcional |
| 15:35–15:45 (T0 previsto: 15:35) | Desactivar el mantenimiento con autorización y completar las pruebas públicas de aceptación. | Líder técnico y QA funcional |
| Antes de T0 y durante las dos horas siguientes | Revisar disponibilidad, errores HTTP y resultados de rendimiento. | Líder técnico y QA técnico |
| Desde las 17:35, o T0 + 2 h | Consolidar resultados, registrar la conformidad y, según la decisión de cierre, publicar la versión preliminar y comunicar el resultado. | Líder de proyecto, QA funcional y QA técnico |

### Gestión de la comunicación

| Momento | Comunicación prevista |
| --- | --- |
| Antes del corte | Informar a los usuarios sobre la ventana, las interrupciones previstas y el canal de soporte. |
| Durante el corte | Mantener al equipo al tanto del respaldo, el despliegue y las incidencias. Mostrar el aviso de mantenimiento mientras dure el bloqueo. |
| Tras la reapertura | Comunicar el restablecimiento del servicio, el resultado de la entrega y las limitaciones conocidas. |

El líder de proyecto coordina los avisos. El líder técnico informa sobre el estado de los servicios. El equipo registra los hitos en el repositorio y mantiene la coordinación por su canal interno.

<a name="5-plan-de-marcha-atrás-rollback"></a>

## 5. Plan de marcha atrás y gestión de riesgos

La marcha atrás se evalúa ante pérdida o inconsistencia de datos, migraciones fallidas o inesperadas, fallos críticos en las pruebas de humo o fallos en sondas obligatorias. También se evalúa si una caída completa no planificada supera los 45 minutos sin solución. El horario original fija el límite de decisión a las 15:50. El líder de proyecto puede decidir antes si el riesgo lo exige. Los fallos críticos posteriores se atienden como incidentes.

| Paso | Hora máxima de referencia | Actividad | Responsable |
| --- | --- | --- | --- |
| R-01 | 15:50 | Decidir la reversión, mantener el bloqueo de escrituras y registrar la causa y el alcance. | Líder de proyecto y líder técnico |
| R-02 | 16:05 | Comprobar la integridad y compatibilidad de los datos. Si hay pérdida o corrupción, evaluar la recuperación y ejecutarla en un destino aislado cuando se autorice. | Líder técnico y QA técnico |
| R-03 | 16:25 | Restablecer las versiones anteriores compatibles del frontend y backend. | Líder técnico |
| R-04 | 16:45 | Verificar sondas, esquema, integridad de los datos y flujos críticos. | QA funcional y QA técnico |
| R-05 | 16:50 | Autorizar la reapertura, restablecer el acceso y comunicar el resultado. | Líder de proyecto y líder técnico |

La planificación reserva hasta las 17:00 para contingencias. Estos tiempos corresponden a una reversión de software con datos íntegros. Antes de recuperar datos, el equipo verifica las escrituras posteriores a la copia y concilia registros y adjuntos. Si el trabajo exige más tiempo, el líder de proyecto registra y comunica la nueva estimación.

El **RPO es de 24 horas** y limita la antigüedad del punto recuperable ante un incidente. El **RTO es de 4 horas** para restablecer el servicio y comprobar su funcionamiento. El respaldo diario aporta puntos periódicos de recuperación. El respaldo de corte conserva el estado posterior a la suspensión de escrituras. El ensayo aislado verificó la restauración local. La recuperación completa de producción sigue pendiente de acreditación. [Datos, respaldo y retorno](#c-respaldo-restauración-y-recuperación)

### Matriz de riesgos

| Riesgo | Impacto | Control |
| --- | --- | --- |
| Pérdida o inconsistencia entre la base de datos y los adjuntos | Alto | Suspender escrituras, verificar el respaldo de corte y ensayar la restauración. |
| Fallo de despliegue o versiones distintas entre proveedores | Alto | Comprobar los automatismos, publicar la misma revisión y conservar una versión compatible de retorno. |
| Interrupción del servicio o fallo de un flujo crítico | Alto | Comprobar sondas y flujos, vigilar la reapertura y aplicar el plan de marcha atrás si procede. |
| Medición insuficiente de disponibilidad o errores | Alto | Conservar los registros del intervalo exacto y aumentar la frecuencia de sondeo en futuras entregas. |
| Demora en la creación de tareas con PDF | Medio | Medir la petición combinada y la subida aislada para orientar la optimización. |

<a name="6-criterios-de-aceptación-y-cierre-de-la-implantación"></a>
<a name="casos-de-aceptación"></a>

## 6. Criterios de aceptación y cierre

| ID | Indicador | Criterio de aceptación | Evidencia prevista |
| --- | --- | --- | --- |
| AC-01 | Pruebas funcionales y de humo | 100 % de los flujos críticos aprobados, sin omisiones. | Registro, inicio y cierre de sesión, navegación, API y base de datos, tareas personales y grupales, permisos y adjuntos. Verificación de CORS y GET/HEAD de ambas sondas. |
| AC-02 | Estabilidad HTTP | Menos del 1 % de errores HTTP inesperados en las dos primeras horas desde T0. | Total de solicitudes, errores 5xx y 4xx inesperados, porcentaje e intervalo medido. |
| AC-03 | Rendimiento | Menos de 2 segundos al crear una tarea, unirse a un grupo y subir un archivo. | Mediciones por operación, con ambiente, carga y muestra. |
| AC-04 | Disponibilidad | Al menos 99 % durante el intervalo inicial de dos horas desde T0. | Historial de la interfaz y de las sondas de la API con resolución suficiente para el umbral. |
| AC-05 | Integridad y versión | Datos consistentes y frontend y backend correspondientes a la misma revisión de código. | Registro de publicaciones, revisión de base de datos y verificación de adjuntos. |

QA funcional y QA técnico registran los resultados y las incidencias. El líder de proyecto decide la aceptación y registra las limitaciones. El alcance funcional y la cobertura de módulos críticos se revisan por separado de estos cinco criterios.

## Informe de ejecución de la implantación

<a name="ejecución-del-03122026"></a>

### Cronograma real

El despliegue se completó en el segundo intento del 03/12/2026, dentro de la ventana de **13:15–16:15 COL**.

| Hora (COL) | Actividad | Resultado |
| --- | --- | --- |
| 10:24:33 | Finalización de la CI de la versión candidata | Cuatro trabajos aprobados. |
| 13:15:33 | Suspensión de escrituras del segundo intento | Registrada por el operador. |
| 13:17:06 | Finalización del respaldo de corte | Respaldo verificado y almacenado. |
| 13:22:57 | Verificación de la publicación del frontend y backend | Publicación confirmada en Render y Cloudflare Pages. |
| 13:30:24 | Reapertura del servicio (T0) | Registrada por el operador. El Smoke automático de lectura aprobó. |
| 15:30:24 | Fin de la observación | Se completaron las dos horas previstas. |
| 15:43:19 | Publicación de v0.1.0 en GitHub | Liberación preliminar publicada sobre la revisión desplegada. |

Samuel Molina (`Samu432`) dio la aprobación técnica independiente del CD. La intervención finalizó sin ejecutar la marcha atrás. [Registros de integración y despliegue](#b-integración-y-despliegue)

### Resultados de aceptación

| ID | Indicador | Resultado obtenido | Estado |
| --- | --- | --- | --- |
| AC-01 | Pruebas funcionales y de humo | Smoke automático de lectura aprobado. El operador informó pruebas funcionales satisfactorias. Falta el registro completo de los casos críticos y sus comprobaciones. | cumple |
| AC-02 | Estabilidad HTTP | Observación favorable según el operador. Las 587 solicitudes de Render corresponden a cuatro horas que incluyen mantenimiento. Faltan los conteos de solicitudes y errores de las dos horas desde T0. | cumple parcialmente |
| AC-03 | Crear una tarea sin adjunto | 339 ms. | Cumple |
| AC-03 | Unirse a un grupo | 274 ms. | Cumple |
| AC-03 | Crear una tarea con PDF | 6,90 s, 16,25 s y 18,27 s. Promedio de 13,81 s. | No cumple |
| AC-03 | Subir un archivo como operación aislada | Sin medición específica. | No acreditado |
| AC-04 | Disponibilidad | Los tres monitores terminaron operativos y el operador no reportó incidentes nuevos. El intervalo de cinco minutos supera el margen de 72 segundos de indisponibilidad permitido en dos horas. | cumple |
| AC-05 | Versión | Frontend y backend publicados desde el mismo commit. | Cumple |
| AC-05 | Integridad posterior a la reapertura | El respaldo se verificó. Falta el registro de conciliación posterior de datos y adjuntos. | No aparcialmente |

Las mediciones de producción con PDF corresponden a la creación de una tarea con adjunto. La subida aislada requiere una medición propia. [Rendimiento y monitoreo](#e-rendimiento-y-monitoreo)

### Desviaciones respecto a la planificación

- La referencia original era **14:00–17:00 COL**. La primera programación operativa fue **10:45–13:45 COL**. Tras cancelar el primer CD antes de publicar, se programó la ventana efectiva de **13:15–16:15 COL**, con reapertura estimada a las 14:00 y límite de decisión de reversión a las 14:50. El servicio reabrió a las 13:30:24 COL y se mantuvieron las dos horas de observación.
- Quedaron registradas la aprobación técnica del CD y la autorización de la liberación preliminar. Faltan constancias específicas de las autorizaciones formales del corte y la reapertura, y de los avisos directos a usuarios.
- La cobertura de algunos módulos quedó por debajo del objetivo. Los resultados de rendimiento, estabilidad y disponibilidad se incorporaron a la decisión de aceptar con limitaciones.

### Limitaciones y mejoras pendientes

| Seguimiento | Actividad |
| --- | --- |
| #32 | Completar la definición del alcance y justificar las exclusiones. |
| #36 | Mejorar la cobertura y verificar el objetivo del 60 % por módulo crítico. |
| #131 | Optimizar la creación de tareas con PDF y medir por separado la subida de archivos. |
| Próximas implantaciones | Medir disponibilidad y estabilidad en el intervalo exacto de aceptación y preparar el retorno desde una versión revalidada. |

Las issues #32, #36 y #131 siguen abiertas y asignadas a `brayan11-ga`. [Seguimiento y evidencias](#f-matriz-de-requisitos-y-cobertura)

### Lecciones aprendidas

- Confirmar la disponibilidad de los responsables y registrar las autorizaciones y los avisos cuando se emitan.
- Mantener identificada la versión de retorno. Si se reprograma el corte, documentar la cancelación y generar otro respaldo después de suspender las escrituras.
- Para las próximas implantaciones, usar sondeos externos cada 10 segundos desde una estación autorizada durante las dos horas desde T0. Guardar las horas, respuestas e interrupciones y exportar los conteos HTTP del mismo intervalo. La propuesta usa los endpoints existentes.
- Registrar el resultado de cada flujo crítico y la conciliación de datos al reabrir. Medir por separado la creación de tareas y la subida de archivos, con tamaños y carga documentados.

### Resultado final

La implantación técnica de v0.1.0 terminó con éxito. Brayan David García Vera autorizó mantener el servicio operativo y publicar la versión preliminar con las limitaciones registradas. El cierre de #128 dejó constancia de una aceptación parcial.

<a name="7-registro-de-conformidad"></a>

## Registro de conformidad

El PR #141 documenta la aceptación nominal según los roles vigentes el 03/12/2026. La aceptación de QA fue comunicada por el líder de proyecto. [Registro de implantación y publicación](#g-registro-de-implantación-y-publicación)

| Rol durante la implantación | Responsable | Conformidad | Fecha de registro |
| --- | --- | --- | --- |
| Líder de Proyecto | Brayan David García Vera | Aceptado con limitaciones | 03/12/2026 |
| Líder Técnico | Brayan David García Vera | Aceptado con limitaciones | 03/12/2026 |
| Responsable QA | Santiago Patiño | Aceptado con limitaciones | 03/12/2026 |

<a name="anexos"></a>

## Anexos y evidencias

### A. Arquitectura e infraestructura

[Repositorio](https://github.com/brayan11-ga/Acadex) · [Arquitectura](arquitectura.md) · [Registro de despliegues](despliegue-nube.md#registro-de-despliegues) · [Historial del 12/10/2026](https://github.com/brayan11-ga/Acadex/commits/main/?since=2026-10-12&until=2026-10-13) · [Modo de mantenimiento](modo-mantenimiento.md)

### B. Integración y despliegue

| Registro | Datos de referencia |
| --- | --- |
| Candidata y versión publicada | `v0.1.0-rc.1` y `v0.1.0` apuntan a `a34067c1b45c471c4ec2e28bd080e2102fc1dbe1`. [PR #130](https://github.com/brayan11-ga/Acadex/pull/130) · [CI 47138016933](https://github.com/brayan11-ga/Acadex/actions/runs/47138016933) |
| Primer intento | El CD se ejecutó de 10:43:49 a 13:02:01 COL y terminó cancelado antes de publicar. El T0 previsto era 11:55 y el límite de decisión de rollback de esa programación era 12:15. [CD 47142047017](https://github.com/brayan11-ga/Acadex/actions/runs/47142047017) · [Primera programación](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7383317834) · [Reprogramación](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7387848118) |
| Segundo intento | El CD se ejecutó de 13:19:24 a 13:30:24 COL. Render publicó `dep-dc8r6h3rjlhs73faucl0` y Cloudflare Pages publicó `ff8bf53c-8917-440a-8b12-18b69f233780`. El paso de publicación terminó a las 13:22:57 COL. [CD 47172468522 y artefactos](https://github.com/brayan11-ga/Acadex/actions/runs/47172468522) · [Registro de publicación](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7388327903) |
| Aprobación independiente | Samuel Molina (`Samu432`) aprobó la ejecución en `production-cd` con el comentario «Despliegue revisado y autorizado». [Historial de aprobación del CD](https://api.github.com/repos/brayan11-ga/Acadex/actions/runs/47172468522/approvals) |

[CD coordinado](cd-coordinado.md) · [Validación previa de proveedores](cd-coordinado.md#validar-sin-desplegar)

### C. Respaldo, restauración y recuperación

| Registro | Datos de referencia |
| --- | --- |
| Respaldo diario y de corte | El respaldo diario se programó a las 02:00 COL. Ambos cubren el esquema `public` y los adjuntos. Los roles, propietarios, privilegios y ajustes globales se gestionan por separado. [Alcance del respaldo](respaldo-y-restauracion.md#alcance-y-configuración-histórica) |
| Respaldo del primer intento | El operador registró la suspensión a las 10:36:06 COL. El respaldo terminó a las 10:39:40 COL. [Respaldo 47141100857](https://github.com/brayan11-ga/Acadex/actions/runs/47141100857) · [Registro de la suspensión](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7383557432) |
| Respaldo del segundo intento | Se ejecutó de 13:16:31 a 13:17:06 COL. El registro indica nueve adjuntos, cero diferencias y diez archivos verificados mediante SHA-256. El paquete y `_SUCCESS` se guardaron bajo `backups/acadex_2026-12-03_181657_47171924375_1/`. [Respaldo 47171924375](https://github.com/brayan11-ga/Acadex/actions/runs/47171924375) · [Registro del segundo corte](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7387925813) · [Guía de respaldo de corte](respaldo-y-restauracion.md#respaldo-de-corte-de-v010) |
| Ensayo de recuperación | Se restauró en local el paquete `46811126827`. Se verificaron 19 tablas, nueve adjuntos y una descarga autenticada. El ensayo duró unos 7 min 9 s desde que el paquete estaba descargado. Quedaron fuera la descarga desde R2 y la recuperación del servicio público. [Ensayo con el paquete real de R2](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) |
| Referencia de retorno | Para este corte se previó `843925cc8864de0f3ada7dd4b31508aed67cdf1a` (Render `dep-dc86l1k0916s73aqq6t0` y Pages `9640e0e2-47a0-4525-897b-c5fc81996761`). Para preparar próximos retornos, v0.1.0 sirve como referencia sujeta a revalidar la revisión, los artefactos, el esquema y las sondas. La revisión Alembic de referencia era `20261115_01`. [Migraciones y TLS](DESPLIEGUE_ALEMBIC.md) · [Ensayo de rollback](despliegue-nube.md#rollback-de-software) · [Verificación previa del retorno](despliegue-nube.md#verificación-previa-del-retorno) |

### D. Resultados de pruebas funcionales y automatizadas

[Pruebas y evidencias](calidad-y-pruebas.md#evidencias-transferidas) · [Informe final del operador](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391461916) · [CD y evidencia del Smoke](https://github.com/brayan11-ga/Acadex/actions/runs/47172468522)

### E. Rendimiento y monitoreo

El operador midió las peticiones en Chrome DevTools. Las tres creaciones con PDF devolvieron HTTP 201. El registro carece del tamaño de los archivos, la carga concurrente y la medición de subida aislada. Locust usó un laboratorio aislado con datos sintéticos.

[Mediciones y optimización en #131](https://github.com/brayan11-ga/Acadex/issues/131) · [Laboratorio de rendimiento](rendimiento.md) · [Monitoreo](despliegue-nube.md#monitoreo) · [RNF-001](RNF/RNF-001.md) · [RNF-009](RNF/RNF-009.md)

### F. Matriz de requisitos y cobertura

La matriz y la medición histórica de cobertura se hicieron sobre `2d962f631df57543a1374b45d123f1b15fe19950`. El código de la interfaz y de la API coincide con la versión publicada. La cobertura global de líneas fue de 78,38 % en backend y 51,72 % en frontend. El módulo de estadísticas y prioridad obtuvo 58,00 % en backend. En frontend, disponibilidad y configuración fue el único módulo crítico que alcanzó la meta del 60 %.

[Matriz de alcance](matriz-alcance-v0.1.0.md) · [Comparación de revisiones](https://github.com/brayan11-ga/Acadex/compare/2d962f631df57543a1374b45d123f1b15fe19950...a34067c1b45c471c4ec2e28bd080e2102fc1dbe1) · [Informe de cobertura](cobertura-v0.1.0.md) · [Revisión #129](https://github.com/brayan11-ga/Acadex/pull/129) · [Alcance #32](https://github.com/brayan11-ga/Acadex/issues/32) · [Cobertura #36](https://github.com/brayan11-ga/Acadex/issues/36) · [Estadísticas #105](https://github.com/brayan11-ga/Acadex/pull/105) · [Cronómetro #59](https://github.com/brayan11-ga/Acadex/pull/59)

### G. Registro de implantación y publicación

[Issue #128](https://github.com/brayan11-ga/Acadex/issues/128) · [Autorización de la liberación preliminar](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391528732) · [Release v0.1.0](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0) · [Cierre de la intervención](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7396609647) · [Cierre documental en PR #140](https://github.com/brayan11-ga/Acadex/pull/140) · [Conformidad en PR #141](https://github.com/brayan11-ga/Acadex/pull/141) · [Estructura del plan en PR #144](https://github.com/brayan11-ga/Acadex/pull/144)

### Glosario técnico

| Término | Significado |
| --- | --- |
| SENA / ADSO | Servicio Nacional de Aprendizaje / Análisis y Desarrollo de Software. |
| API / frontend / backend | Interfaz de programación que expone operaciones, interfaz web de usuario y servicio que procesa las operaciones, respectivamente. |
| CI / CD | Integración continua y despliegue continuo. El CD coordinado de producción se inicia manualmente. |
| DBA / QA / DevOps | Administración de base de datos, aseguramiento de calidad y operación técnica de la entrega. |
| PR / commit / SHA / tag / RC | Solicitud de integración, revisión registrada, identificador de la revisión, etiqueta de versión y candidata a liberación. SHA-256 se utiliza para verificar las huellas de los archivos. |
| RF / RNF | Requisito funcional y requisito no funcional. |
| COL / UTC / T0 | Hora de Colombia, tiempo universal coordinado y momento real de reapertura pública. |
| DNS / HTTP / HTTPS | Sistema de nombres de dominio, protocolo de transferencia web y versión protegida por TLS. |
| TLS / CORS | Protocolo de seguridad de transporte y mecanismo que regula el acceso del navegador entre orígenes. |
| GET / HEAD / sonda | Métodos de consulta HTTP con y sin cuerpo de respuesta. Una sonda consulta un endpoint para comprobar el estado de un servicio. |
| Smoke / Alembic | Prueba de humo de flujos esenciales y herramienta de control de versiones del esquema de PostgreSQL. |
| Storage / R2 / `_SUCCESS` | Almacenamiento de adjuntos de Supabase, almacenamiento de respaldos de Cloudflare y marcador de que terminó la carga del respaldo. |
| RPO / RTO / rollback | Objetivo del punto de recuperación, objetivo del tiempo de recuperación y reversión a una versión anterior. |
| PDF / ms | Formato de documento portátil y milisegundos. |
