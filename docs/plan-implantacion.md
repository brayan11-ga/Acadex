# Plan de implantación de Acadex

Se propone `v0.1.0` como primera versión de desarrollo de alcance limitado. `v1.0.0` se reserva para una futura versión estable. El borrador anterior registró la aprobación de Brayan David García Vera sobre los responsables, la fecha, la ventana y los criterios allí propuestos. Para la próxima implantación quedan pendientes la ratificación del equipo y la autorización formal del paso a producción. El seguimiento queda en la [issue #128](https://github.com/brayan11-ga/Acadex/issues/128).

## 1. Información general del proyecto

| Campo | Implantación histórica | Preparación realizada | Próxima implantación |
| --- | --- | --- | --- |
| Sistema | Acadex, gestión de tareas académicas individuales y grupales | Acadex | Acadex |
| Fecha y ventana | 12/10/2026, fecha aportada para el registro histórico. Ventana sin confirmación documental. | Venció la ventana prevista del 02/12 a las 22:00 al 03/12 a las 00:00 COL (UTC−5). La propuesta posterior de 08:10 a 09:30 COL del 03/12 quedó registrada como antecedente en #128. | Fecha, ventana, T0 estimado y hora límite de rollback pendientes de ratificación. |
| Responsable | Sin registro confirmado | Brayan David García Vera figura como líder en la planificación anterior. | Asignaciones, suplentes y autoridad de rollback pendientes de ratificación. |
| Versión y despliegues | SHA e identificadores del 12/10 por acreditar. El historial registra integraciones en `main` ese día. [Historial del 12/10/2026](https://github.com/brayan11-ga/Acadex/commits/main/?since=2026-10-12&until=2026-10-13) | El 02/12 el operador confirmó `843925c` en Pages y Render y `20261115_01` en Supabase. [Registro de despliegues](despliegue-nube.md#registro-de-despliegues) | SHA, revisión Alembic e IDs del nuevo despliegue por confirmar. Se propone `v0.1.0-rc.1` para el corte y la liberación preliminar `v0.1.0` sobre el mismo SHA tras la aceptación. |

En producción, Cloudflare Pages sirve el frontend y Render ejecuta FastAPI en Docker. Supabase aloja PostgreSQL y los adjuntos privados en Storage. GitHub Actions ejecuta CI y copia PostgreSQL y Storage a Cloudflare R2. UptimeRobot vigila Pages y las dos sondas de la API. [Servicios y orígenes](despliegue-nube.md#servicios-y-orígenes) · [Respaldo y restauración](respaldo-y-restauracion.md#alcance-y-configuración-vigente)

La preparación reúne los ensayos de Smoke y rendimiento, la restauración aislada de un respaldo real, el ensayo local de rollback y las comprobaciones de configuración y retorno del 02/12. Los resultados se conservan con el entorno y la revisión de cada ensayo. La aceptación de `v0.1.0` se registrará sobre el SHA definitivo. [Índice de anexos y evidencias](#índice-de-anexos-y-evidencias)

## 2. Roles y responsables

| Rol | Nombre o equipo | Módulo o área | Contacto |
| --- | --- | --- | --- |
| Líder de Proyecto / Product Owner | Brayan David García Vera | Aprobación con el patrocinador, decisión de continuar o revertir y cierre | Por confirmar |
| Líder Técnico / DevOps | Brayan David García Vera | GitHub Actions, Cloudflare Pages, Render y coordinación técnica de la ventana | Por confirmar |
| Desarrollador Backend / Frontend | Todo el equipo | React, FastAPI, CORS e integraciones incluidas en la entrega | Por confirmar |
| Administrador de BD (DBA) | Juan David Urbano | PostgreSQL y Storage en Supabase, Alembic y recuperación desde R2 | Por confirmar |
| Líder de Control de Calidad (QA) | Santiago Patiño | Smoke crítico, rendimiento y registro de aceptación | Por confirmar |
| Soporte / Nivel 1-2 | Samuel Molina | Avisos a usuarios, UptimeRobot, atención y escalamiento de incidencias | Por confirmar |

Antes de abrir la ventana, el equipo debe ratificar las asignaciones y confirmar los suplentes y canales de contacto. [Soporte y escalamiento](despliegue-nube.md#soporte-y-respuesta)

## 3. Prerrequisitos y checklist previo

| ID | Actividad | Responsable | Estado |
| --- | --- | --- | --- |
| PR-01 | Registrar la ratificación del equipo y la aprobación formal del patrocinador para el alcance, la fecha, la ventana y la autoridad de rollback de `v0.1.0`. | Líder de Proyecto | Pendiente |
| PR-02 | Verificar un respaldo completo de PostgreSQL (`public`) y Storage de producción en R2. Registrar ejecución, punto recuperable, `_SUCCESS`, SHA-256, recuperación aislada, conciliación y descarga de un adjunto desde Acadex. [Ensayo con el paquete real de R2](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) | DBA / DevOps | Restauración verificada para el paquete del ensayo. El respaldo de corte de la próxima implantación sigue pendiente. |
| PR-03 | Antes del despliegue, coordinar la integración a `main` y comprobar que pasó la CI de `push` de su punta protegida. Crear y registrar el tag Git `v0.1.0-rc.1` sobre ese SHA para el CD. Identificar el SHA y los artefactos recuperables de Pages y Render. En el cierre, tras aprobar todos los criterios de la sección 6, crear el tag `v0.1.0` y publicar la GitHub Release como preliminar sobre el mismo SHA aceptado. [CD coordinado](cd-coordinado.md#operar-una-candidata-autorizada) · [Comprobación de publicaciones](despliegue-nube.md#comprobar-las-publicaciones) | Líder Técnico / Desarrollo | Los destinos de retorno quedaron registrados el 02/12. Pendientes su revalidación, la integración a `main`, su CI y el tag candidato. |
| PR-04 | Verificar dominio, DNS y certificados TLS de Pages y Render. Confirmar los orígenes HTTPS, los IDs activos, el modo efectivo de publicación de Pages y la sonda configurada en Render. [Verificación previa del retorno](despliegue-nube.md#verificación-previa-del-retorno) | DevOps | El 02/12 quedaron registrados los IDs, las pausas nativas y cero despliegues en curso en el historial consultado. Revalidar antes de integrar a `main`. |
| PR-05 | Confirmar variables de producción, CORS, TLS en ambos tramos de Supavisor, bucket privado e integraciones habilitadas. Comparar la revisión de origen con el `head` candidato. Cuando haya migraciones, ensayarlas en una copia y validar la API de retorno contra el esquema resultante. [Variables](despliegue-nube.md#variables-por-ambiente) · [TLS de Supabase](DESPLIEGUE_ALEMBIC.md#tls-de-supabase) | DevOps / Desarrollo / DBA | El 02/12 quedaron registrados SSL Enforcement, TLS en ambos tramos, Alembic `20261115_01`, bucket privado, readiness 200 y respaldo posterior al cambio. El operador informó la validación de credenciales por GET y su actualización en `production-cd`. Quedan pendientes la comparación con el `head` candidato y la confirmación del alcance de publicación y del JWT de Smoke. [Alcance de la auditoría GET](cd-coordinado.md#validar-sin-desplegar) |
| PR-06 | Notificar a los usuarios la ventana aprobada, el impacto y el canal de soporte. Guardar constancia del aviso. | Soporte / Líder de Proyecto | Pendiente |

Marca cada control como OK cuando exista evidencia de la entrega. En #128 quedan pendientes las autorizaciones para integrar a `main`, ejecutar el corte, habilitar el CD y reabrir el servicio. La aprobación independiente de `production-cd` también queda pendiente. El Líder de Proyecto autoriza el inicio tras revisar los seis controles. [Registro de la intervención](https://github.com/brayan11-ga/Acadex/issues/128)

## 4. Secuencia de actividades de despliegue

La secuencia se conserva para la próxima ventana. Antes de iniciar, registra en #128 el horario ratificado en COL y el tiempo reservado para verificar el servicio y decidir un retorno. Cada actividad depende del criterio anterior. **T0** es la hora real de reapertura al tráfico público, tras la autorización correspondiente. La observación de dos horas comienza en T0.

### Fase 1. Pre-despliegue (preparación)

| N.º | Momento dentro de la ventana | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Al abrir la ventana autorizada | Activar Maintenance Mode en Render. Dejar terminar las solicitudes admitidas y pausar las escrituras de integraciones, procesos privados y operaciones directas. El DBA registra la hora de suspensión confirmada. [Modo de mantenimiento](https://github.com/brayan11-ga/Acadex/blob/843925cc8864de0f3ada7dd4b31508aed67cdf1a/docs/modo-mantenimiento.md#activar-y-verificar) | DevOps / DBA | La API pública y `/_service/status` devuelven 503 y Pages muestra el aviso. El DBA confirma que terminaron las escrituras en curso y que quedaron suspendidas las de PostgreSQL y Storage antes de iniciar el respaldo. | Pendiente |
| 1.2 | Tras confirmar la suspensión de escrituras | Tomar la copia de corte de PostgreSQL y adjuntos solo tras la confirmación de 1.1. Mantener suspendidas las escrituras operativas durante la copia. Registrar el ID de ejecución y el prefijo del paquete. | DBA / DevOps | Paquete íntegro y accesible en R2 con `_SUCCESS`, volcado, adjuntos y SHA-256 verificado. Punto recuperable registrado. | Pendiente |
| 1.3 | Tras verificar 1.2 y antes de desplegar | Mantener suspendidas las escrituras. Registrar revisión, destinos de retorno y decisión de avanzar. Conservar como antecedente la [validación de TLS](DESPLIEGUE_ALEMBIC.md#tls-de-supabase). | DBA / DevOps | Revisión compatible con el SHA aprobado, respaldo de corte y destinos de retorno verificados. Se conserva el bloqueo durante el despliegue. | Pendiente |

### Fase 2. Ejecución del despliegue

| N.º | Momento dentro de la ventana | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 2.1 | Con los controles previos acreditados | Preparar el despliegue Docker de Render desde el SHA aprobado y coordinar la publicación de Pages. | DevOps | Build de la API correcto, CI del SHA verificada y orden de publicación confirmado. | Pendiente |
| 2.2 | En el Pre-Deploy de Render | Ejecutar el migrador de Alembic en el Pre-Deploy de Render, antes del arranque de FastAPI. Si el esquema ya coincide, registrar la verificación sin revisiones nuevas. [Pre-Deploy](DESPLIEGUE_ALEMBIC.md#pre-deploy-de-render) | DBA / DevOps | `Pre-deploy complete!` y revisión final igual a la aprobada. | Pendiente |
| 2.3 | Tras el Pre-Deploy | Confirmar la salud interna de la API en Render y publicar la interfaz en Cloudflare Pages. Registrar SHA e ID de cada despliegue. [Orden de publicación](despliegue-nube.md#orden-de-instalación-y-publicación) | DevOps / Desarrollo | Render `Live`, salud interna correcta, build de Pages publicado y artefactos del SHA previsto. | Pendiente |
| 2.4 | Después de publicar y antes de reabrir | Verificar conexión de la API a PostgreSQL y Supabase Storage. Validar correo e IA únicamente si la entrega los incluye y el equipo autoriza la comprobación. | Desarrollo / DBA | Dependencias obligatorias disponibles. Integraciones aplicables verificadas con las cuentas y el alcance autorizados. | Pendiente |

### Fase 3. Post-despliegue y verificación

| N.º | Momento dentro de la ventana | Actividad | Responsable | Criterio de éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 3.1 | Antes de reabrir | Verificar salud interna, revisión y dependencias. Ejecutar los casos Smoke accesibles en el entorno autorizado y preparar los que requieren acceso público. | QA / DevOps | Sondas internas sanas, revisión correcta y casos críticos listos para comprobar al reabrir. | Pendiente |
| 3.2 | Antes de reabrir y de T0 a T0 + 2 h | Revisar logs y sondas antes de reabrir. Medir desde T0 en Render y escalar cualquier fallo crítico. [Medición HTTP](despliegue-nube.md#medición-de-errores-http) | DevOps / Soporte | Sin excepciones fatales ni 5xx recurrentes. Total de peticiones, errores inesperados y porcentaje de la API pública registrados para la ventana completa. | Pendiente |
| 3.3 | Tras autorizar la reapertura (T0) | Quitar el mantenimiento en Render tras autorización. Verificar Pages, CORS y GET y HEAD en ambas sondas. Completar el Smoke crítico externo con el alcance autorizado. | DevOps / QA | `/_service/status` y las sondas devuelven HTTP 200. Pasan la ruta interna y todos los casos críticos. Ante un fallo, aplicar la sección 5. | Pendiente |
| 3.4 | Desde T0 + 2 h, con la evidencia completa | Consolidar resultados y registrar cualquier criterio pendiente. Recabar firmas y comunicar el cierre cuando estén las evidencias requeridas. | Líder de Proyecto / QA / Soporte | Acta, evidencias, firmas y comunicado registrados al cumplir los criterios de la sección 6. | Pendiente |

La nueva ventana debe reservar tiempo entre la reapertura prevista y el límite de decisión para resolver fallos inmediatos o decidir la reversión. Si una actividad se retrasa, conserva sus controles y el límite ratificado. [Registro de la intervención](https://github.com/brayan11-ga/Acadex/issues/128)

## 5. Plan de marcha atrás (rollback)

Detén el despliegue ante pérdida o inconsistencia de datos, una migración fallida o inesperada, un fallo crítico de Smoke o una sonda obligatoria fallida. Mantén o restablece el bloqueo si persiste el riesgo. Si queda un fallo crítico pendiente, decide el rollback a más tardar en el límite ratificado en #128, o antes si se alcanzan **45 minutos de caída completa no planificada**. El aviso programado de mantenimiento se registra por separado. Si aparece un fallo crítico después del límite, abre un incidente, protege las escrituras si hay riesgo para los datos y decide de inmediato.

El **RPO es de 24 horas** entre el último punto recuperable y el incidente. El **RTO es de 4 horas** desde la interrupción hasta verificar el restablecimiento del servicio. Son objetivos de recuperación. Los tiempos de laboratorio solo acreditan los ensayos registrados. [Evidencia de recuperación](respaldo-y-restauracion.md#evidencia-de-recuperación)

El rollback de Render y Pages conserva el esquema aplicado. El destino documentado el 02/12, `843925cc8864de0f3ada7dd4b31508aed67cdf1a`, es compatible con `20261115_01` en el entorno observado. El operador confirmó `dep-dc86l1k0916s73aqq6t0` en Render y `9640e0e2-47a0-4525-897b-c5fc81996761` en Pages sobre ese SHA. Revalida ambos IDs y la compatibilidad con el esquema del SHA final. Regístralos en #128. Descarta `b79c2e5` mientras el monitoreo exija HEAD. El ensayo local obtuvo 405 en ambas sondas. Si hace falta recuperar datos, el DBA evalúa el destino y el punto recuperable para que la autoridad acordada decida. [Verificación previa del retorno](despliegue-nube.md#verificación-previa-del-retorno) · [Recuperación de datos](respaldo-y-restauracion.md#restaurar-y-verificar)

| Paso | Momento de decisión o ejecución | Actividad de reversión | Responsable | Validación |
| --- | --- | --- | --- | --- |
| R-01 | Al confirmar un fallo crítico, dentro del límite ratificado | Registrar la orden de abortar, mantener el bloqueo y decidir si basta revertir software o se necesita recuperar datos. | Líder de Proyecto / Líder Técnico | Autorización, hora, causa y alcance registrados. |
| R-02 | Tras ordenar la reversión | Confirmar integridad y compatibilidad de la base. Si hay daño, estimar y ejecutar la restauración autorizada de PostgreSQL y adjuntos en un destino alterno. Solicitar ampliación si la restauración y la conciliación de escrituras requieren más tiempo. | DBA | Revisión e integridad comprobadas. Si se recuperan datos, registrar punto recuperable, permisos, huellas y referencias verificadas y conciliar escrituras antes de cambiar la conexión. |
| R-03 | Tras comprobar o recuperar los datos | Revertir los servicios afectados a los artefactos compatibles de Render y Pages una vez que los datos estén listos. Registrar el estado del despliegue automático de Render. | DevOps | SHA e identificadores coinciden con el retorno aprobado. API e interfaz compatibles con el esquema vigente. |
| R-04 | Tras revertir y antes de reabrir | Verificar salud, revisión, integridad y los flujos críticos accesibles antes de reabrir. | QA / DBA | GET y HEAD pasan en el acceso interno. Revisión e integridad comprobadas y resultados funcionales registrados. |
| R-05 | Tras aprobar R-04 | Autorizar la reapertura tras R-04, quitar mantenimiento y completar las comprobaciones públicas con QA. Comunicar la incidencia. | Líder de Proyecto / DevOps / QA / Soporte | Salud, sesión y operación principal verificadas en la versión recuperada. Informe enviado. Si falla la verificación, restablecer el bloqueo. |

Reserva tiempo para contingencias al ratificar la nueva ventana. Si la recuperación amenaza con superar su fin, el Líder de Proyecto debe autorizar y registrar la ampliación antes del vencimiento, con nueva estimación y estado frente al RTO. Soporte comunica la extensión y la próxima actualización. Mantén el mantenimiento y el bloqueo de escrituras operativas hasta verificar los datos y completar R-04. Reabre solo con autorización.

## 6. Criterios de aceptación y cierre de la implantación

### Casos de aceptación

- **Smoke crítico.** Aprobar el 100 % de los casos acordados, sin fallos ni omisiones. Incluir autenticación (registro, ingreso y salida), navegación, API y base de datos, tarea personal, asignación grupal, permisos y adjuntos. Comprobar CORS y los métodos GET y HEAD en `/health/live` y `/health/ready`. QA registra fecha, entorno, SHA e ID de ambos despliegues. [Casos funcionales](calidad-y-pruebas.md#casos-funcionales-de-aceptación) · [Guía de Smoke](calidad-y-pruebas.md#prueba-de-humo-y-esquema)
- **Estabilidad.** Menos del 1 % de errores HTTP inesperados sobre el total de peticiones de la API pública que registra Render en las dos horas desde T0. Cuenta los `5xx` y los `4xx` inesperados confirmados. Registra el total, los errores, el porcentaje y el intervalo. [Medición HTTP y evidencia preliminar](despliegue-nube.md#medición-de-errores-http)
- **Rendimiento.** Menos de 2 segundos al crear una tarea, unirse a un grupo y subir un archivo. QA acuerda ambiente, carga, muestra y método de medición y adjunta resultados por operación del candidato. [RNF-001](RNF/RNF-001.md) · [Rendimiento en laboratorio](calidad-y-pruebas.md#rendimiento-en-laboratorio)
- **Disponibilidad.** Mínimo 99 % según RNF-009. #128 propone las dos horas posteriores a T0 como periodo de aceptación inicial. Quedan pendientes la ratificación del periodo, el historial con resolución suficiente y el resultado de la medición para ese intervalo. [RNF-009](RNF/RNF-009.md) · [Monitoreo](despliegue-nube.md#monitoreo)

El despliegue histórico del 12/10 y los resultados del 22/11 y del 02/12 quedan como antecedentes. Las comprobaciones de aceptación, las mediciones desde T0 y las firmas de `v0.1.0` siguen pendientes. El cierre requiere registrar el acta y las evidencias del SHA definitivo en #128. [Evidencias transferidas](calidad-y-pruebas.md#evidencias-transferidas)

### Firmas de conformidad

| Rol | Nombre | Firma y fecha |
| --- | --- | --- |
| Líder de Proyecto | Brayan David García Vera | Pendiente |
| Líder Técnico | Brayan David García Vera | Pendiente |
| Responsable QA | Santiago Patiño | Pendiente |

### Índice de anexos y evidencias

| Anexo | Contenido y referencia | Alcance de la evidencia |
| --- | --- | --- |
| A. Implantación histórica y servicios | [Historial del 12/10](https://github.com/brayan11-ga/Acadex/commits/main/?since=2026-10-12&until=2026-10-13) · [Arquitectura](arquitectura.md) · [Registro de despliegues](despliegue-nube.md#registro-de-despliegues) | Antecedentes del 12/10 y registros posteriores del 22/11 y 02/12. SHA e IDs del 12/10 por acreditar. |
| B. Intervención, mantenimiento y CD | [Issue #128](https://github.com/brayan11-ga/Acadex/issues/128) · [Modo de mantenimiento](modo-mantenimiento.md#activar-y-verificar) · [Validación previa de CD](cd-coordinado.md#validar-sin-desplegar) | Procedimiento, ventana anterior y comprobaciones de lectura del 02/12. Fecha, ventana y autorizaciones de la próxima intervención pendientes. |
| C. Datos y recuperación | [TLS de Supabase](DESPLIEGUE_ALEMBIC.md#tls-de-supabase) · [Restauración aislada del paquete real de R2](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) | Configuración observada y ensayo de recuperación. Respaldo de corte pendiente. |
| D. Marcha atrás | [Ensayo de rollback en Docker](despliegue-nube.md#rollback-de-software) · [Destinos de retorno](despliegue-nube.md#verificación-previa-del-retorno) | Ensayo local, compatibilidad observada y artefactos registrados el 02/12. Revalidación pendiente para el corte. |
| E. Calidad, rendimiento y monitoreo | [Smoke, navegador y CI](calidad-y-pruebas.md#evidencias-transferidas) · [Locust](calidad-y-pruebas.md#rendimiento-en-laboratorio) · [Monitoreo](despliegue-nube.md#monitoreo) | Resultados previos y de laboratorio. Pruebas del SHA definitivo y mediciones desde T0 pendientes. |
| F. Documentación complementaria de alcance y deuda técnica | [Matriz de requisitos](matriz-alcance-v0.1.0.md) · [Cobertura](cobertura-v0.1.0.md) · [Brechas y pruebas pendientes por criticidad](cobertura-v0.1.0.md#pruebas-pendientes-por-criticidad) | Documentos del [PR #129](https://github.com/brayan11-ga/Acadex/pull/129). El alcance y la cobertura se siguen en [#32](https://github.com/brayan11-ga/Acadex/issues/32) y [#36](https://github.com/brayan11-ga/Acadex/issues/36). |
| G. Acta y conformidad | [Issue de intervención #128](https://github.com/brayan11-ga/Acadex/issues/128) · [Firmas de conformidad](#firmas-de-conformidad) | Acta, resultados del corte, decisión de cierre y firmas pendientes. |

Las capturas e informes originales se identifican en `INDICE-EVIDENCIAS.md` del expediente `Acadex-Continuidad-2026-12-02`. El índice académico remite a las referencias publicadas y al registro que se completará durante el corte. [Custodia y trazabilidad de la evidencia](calidad-y-pruebas.md#evidencias-transferidas)
