# Informe final de verificación de calidad de Acadex

**Fecha de corte:** 5 de diciembre de 2026 · **Versión registrada:** 0.2.0 · **Revisión de código:** [`9b5dc96`](https://github.com/brayan11-ga/Acadex/commit/9b5dc96a8521d6bd493134485a57aa6808689ffa)

La CI de la revisión integrada mediante el [PR #196](https://github.com/brayan11-ga/Acadex/pull/196) completó sus cuatro trabajos sin fallos. La aceptación operativa de esta revisión no está acreditada: faltan mediciones de producción vinculadas al mismo código, verificación integral de los recorridos críticos y conciliación de datos y adjuntos. El resultado de CI no sustituye la decisión de aceptación.

[Identificación](#1-identificación-de-la-entrega) · [Alcance](#2-alcance-y-responsabilidades) · [Pruebas](#3-resultados-de-pruebas) · [Métricas](#4-métricas-de-calidad) · [Producción](#5-verificación-en-producción) · [Defectos](#6-gestión-de-defectos) · [Requisitos](#7-cumplimiento-de-requisitos) · [Aceptación](#8-evaluación-de-la-entrega) · [Seguimiento](#9-limitaciones-y-acciones-de-mejora)

## 1. Identificación de la entrega

| Campo | Registro |
| --- | --- |
| Referencia de evaluación | [Plan de aseguramiento de calidad](plan-aseguramiento-calidad.md) y [criterios de implantación](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre). |
| Revisión de código | `9b5dc96a8521d6bd493134485a57aa6808689ffa`, rama main, PR #196. |
| Evidencia automatizada | [CI 47548083551](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551), 5 de diciembre de 2026. |
| Referencia anterior | [PR #184](https://github.com/brayan11-ga/Acadex/pull/184) y [CI 47523963665](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665). |
| Entrega a producción | Publicación habitual mediante los automatismos nativos de Render y Cloudflare Pages. No se verificaron los IDs de publicación de la revisión #196 para este informe. |

La versión registrada en el repositorio al integrar #196 era 0.2.0. La revisión de código permite distinguir los cambios incorporados después de la primera publicación de esa versión. Las evidencias de v0.1.0 y del corte anterior de v0.2.0 se conservan como antecedentes; no se atribuyen a #196.

## 2. Alcance y responsabilidades

| Componente | Alcance verificado y limitaciones |
| --- | --- |
| Web | Compilación, análisis estático y pruebas de componentes. Incluye regresiones del panel administrativo, transferencia de liderazgo y tema claro. Falta acreditar el recorrido integrado de la revisión en producción. |
| API y datos | Suites sin PostgreSQL y con PostgreSQL aislado, contratos, permisos y migraciones. La comprobación del esquema aislado no certifica el estado de Supabase. |
| Integraciones | Contratos con proveedores simulados. La recuperación por correo dispone de verificación comunicada en un corte anterior; no se repitió para #196. |
| Operación | CI, antecedentes de Smoke, monitoreo, rendimiento y recuperación. Falta la ventana de observación y conciliación correspondiente a la revisión evaluada. |
| Acadex Mobile | El [README móvil](../../mobile/README.md#pruebas) define pruebas de registro, sesión, panel, perfil y aislamiento. La CI citada no acredita su ejecución en Android o Expo web. La [compatibilidad con Turnstile](../turnstile.md#activación-en-producción) debe comprobarse antes de aceptar el acceso móvil con esa protección habilitada. |

Las responsabilidades previstas en el [plan, sección 2](plan-aseguramiento-calidad.md#2-responsabilidades) corresponden a Brayan David García Vera (líder de proyecto), Samuel Molina (líder técnico), Santiago Patiño (QA funcional) y Juan David Urbano (QA técnico y de datos). El registro no presume la aprobación individual de ninguno de ellos.

## 3. Resultados de pruebas

La ejecución de CI se inició tras integrar #196 en main el 5 de diciembre. Las pruebas de PostgreSQL usan un entorno desechable; las de contratos utilizan proveedores simulados. No se suman subpruebas, suites repetidas ni casos de diferentes entornos como si fueran casos funcionales distintos.

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Lint y compilación web | Oxlint 1.83.0: 0 errores, 0 advertencias. TypeScript y Vite aprobados. | [Frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207313) |
| Pruebas web (Vitest) | 186 aprobadas en 39 archivos. | [Frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207313) |
| Backend sin PostgreSQL (Pytest) | 403 aprobadas, 10 omitidas, 76 subpruebas aprobadas y 3 advertencias. | [Backend](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207459) |
| Backend con PostgreSQL aislado | 2 pruebas de API y 8 de integración aprobadas; 20 subpruebas de integración. Cada ejecución registró 3 advertencias. Pre-Deploy verificó `20261120_01` en base nueva y en base ya migrada. | [PostgreSQL](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207121) |
| Contratos y workflows | 22 pruebas aprobadas; actionlint 1.7.12 verificó los workflows. | [Contratos](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207359) |
| CI | 4 de 4 trabajos aprobados. | [Ejecución completa](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551) |

### Resultados por área

| Área del plan | Resultado y alcance |
| --- | --- |
| Cuenta y sesión | Las suites de la revisión aprobaron. El corte #184 documentó recuperación con Mailpit, rechazo de enlaces vencidos o usados y acceso con contraseña nueva. La comprobación real de correo anterior figura en la sección 5. |
| Tareas y grupos | Se conserva la evidencia de los flujos del corte anterior. #195 incorporó transferencia de liderazgo con comprobación de rol, pertenencia y cambio transaccional; las suites de #196 aprobaron. Falta acreditar la concurrencia de transferencias en PostgreSQL para ese flujo y el recorrido de producción. |
| Permisos y archivos | #177 verificó visitante, miembro y administrador, así como copia del código del grupo. #194 corrigió las URL canónicas de los listados y añadió regresiones. No se certifica aislamiento integral de todos los archivos ni análisis de contenido malicioso. |
| Datos y continuidad | Migraciones comprobadas en PostgreSQL aislado. Recuperación local documentada como antecedente. Falta conciliación de producción y completar los escenarios del cronómetro. |
| Usabilidad y compatibilidad | #192 incorporó cambios del tema claro y pruebas de contexto; quedan ajustes de pantalla y contraste. No consta una matriz completa de dispositivos y navegadores para #196. |
| Rendimiento y mantenimiento | Lint y compilación aprobados; cobertura y rendimiento de la revisión pendientes de medir. |
| Mobile | Procedimientos disponibles, sin resultados de ejecución de Android o Expo web vinculados a esta revisión. |

[Evidencias funcionales anteriores](matriz-cumplimiento.md#evidencias-de-verificación) · [Guía de pruebas](../calidad-y-pruebas.md) · [PR #194](https://github.com/brayan11-ga/Acadex/pull/194) · [PR #195](https://github.com/brayan11-ga/Acadex/pull/195) · [Pendientes del tema claro](../../frontend/docs/tema-claro/pendientes.md)

## 4. Métricas de calidad

Se aplican los objetivos y métodos de la [sección 7 del plan](plan-aseguramiento-calidad.md#7-métricas-de-calidad). Un resultado acreditado requiere revisión, entorno, muestra, ventana y evidencia suficientes. «No calculable» indica que faltan los datos necesarios para obtener el indicador; «no acreditado» indica que la evidencia disponible no demuestra el cumplimiento. Una medición histórica se identifica como tal.

### Indicadores y evaluación

| Indicador | Objetivo | Resultado disponible | Evaluación de #196 | Evidencia |
| --- | --- | --- | --- | --- |
| Cobertura por módulo crítico | ≥ 60 % de líneas por módulo y capa | v0.1.0: 78,38 % backend y 51,72 % web globales; módulos por debajo del umbral. | No acreditado | [Cobertura](../cobertura-v0.1.0.md) |
| AC-01 · Flujos críticos | 100 % aprobados, sin omisiones | CI 4/4; Smoke anterior 9 aprobadas, 2 omitidas. No existe denominador completo de casos críticos de #196. | No calculable para el conjunto crítico | [CI](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551) · [Smoke](../smoke-aceptacion.md) |
| AC-02 · Estabilidad HTTP | < 1 % de errores inesperados durante 2 h desde T0 | Sin conteos completos de solicitudes y errores de la ventana evaluada. | No calculable | [Medición HTTP](../despliegue-nube.md#medición-de-errores-http) |
| AC-03 · Rendimiento | < 2 s por operación | v0.1.0: alta 339 ms; ingreso 274 ms; subida aislada sin medición. | No acreditado | [Rendimiento](../rendimiento.md) |
| AC-04 · Disponibilidad | ≥ 99 % durante 2 h desde T0 | Sondas anteriores HTTP 200; sin ventana de #196 con resolución suficiente. | No acreditado | [Monitoreo](../despliegue-nube.md#monitoreo) |
| AC-05 · Integridad y versión | Coincidencia de revisión, esquema, registros y objetos | Alembic `20261120_01` verificado en laboratorio; revisión publicada y conciliación pendientes. | No acreditado | [CI PostgreSQL](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207121) |
| RPO | ≤ 24 h | Programación diaria y ejecuciones de respaldo documentadas; antigüedad del punto recuperable ante un incidente no evaluada. | No acreditado | [Respaldo](../respaldo-y-restauracion.md) |
| RTO | ≤ 4 h | Ensayo local histórico de 7 min 9 s, sin descarga ni restablecimiento público. | Ensayo parcial | [Restauración](../respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) |

### Indicadores de ejecución de pruebas

| Indicador | Cálculo | Resultado |
| --- | --- | --- |
| Trabajos CI aprobados | 4 / 4 × 100 | 100 % |
| Casos Vitest aprobados | 186 / 186 × 100 | 100 % |
| Casos Pytest sin PostgreSQL aprobados respecto a los registrados | 403 / (403 + 10) × 100 | 97,58 % |
| Omisiones Pytest sin PostgreSQL | 10 / 413 × 100 | 2,42 % |
| Smoke anterior: aprobación sobre casos previstos | 9 / 11 × 100 | 81,82 % |
| Smoke anterior: omisiones | 2 / 11 × 100 | 18,18 % |

Las tasas de pruebas no representan cobertura de código, cumplimiento de requisitos ni porcentaje de flujos críticos. Los dos últimos indicadores corresponden al Smoke del corte #184, no a #196. Las subpruebas se informan aparte.

### Cobertura por módulo

El objetivo es **al menos 60 % de líneas ejecutables por módulo crítico**. Las cifras disponibles proceden de la medición de **v0.1.0** con Coverage.py y el proveedor V8 de Vitest. La CI de v0.2.0 registra resultados de pruebas. Falta medir la cobertura de la revisión #196 por módulo. [Medición y método por módulo](../cobertura-v0.1.0.md) · [Seguimiento #36](https://github.com/brayan11-ga/Acadex/issues/36)

| Medición histórica de v0.1.0 | Backend | Web |
| --- | ---: | ---: |
| Cobertura global de líneas | 78,38 % | 51,72 % |
| Cobertura global de ramas | 64,70 % | 48,49 % |
| Cuenta, sesión y permisos | 81,08 % | 53,76 % |
| Tareas y adjuntos | 73,32 % | 58,06 % |
| Grupos y asignaciones | 80,62 % | 28,52 % |
| Cronómetro | 93,85 % | 44,66 % |
| Estadísticas y prioridad | 58,00 % | 0,00 % |

Las últimas cinco filas muestran cobertura de líneas. El informe histórico incluye el resto de módulos y su denominador. Estadísticas y prioridad en backend y los cinco módulos web de la tabla quedaron por debajo del objetivo.


### Rendimiento por operación

El criterio AC-03 y RNF-012 exigen **menos de 2 s por operación** para crear una tarea, unirse a un grupo y subir un archivo. Los tiempos disponibles son de **v0.1.0**. [RNF-012](../RNF/RNF-012.md) · [Resultados de implantación](../plan-implantacion.md#resultados-de-aceptación)

| Operación | Resultado histórico | Alcance de la medición |
| --- | ---: | --- |
| Crear tarea sin adjunto | 339 ms | Cumplió en la muestra registrada. |
| Unirse a un grupo | 274 ms | Cumplió en la muestra registrada. |
| Crear tarea con PDF | 6,90 s, 16,25 s y 18,27 s. Media de 13,81 s. | Midió creación y subida juntas. |
| Subir un archivo por separado | Sin medición registrada | Falta medir esta operación con tamaño de archivo, carga y muestra definidos. |

Queda medir las operaciones por separado en la revisión evaluada. La guía de Locust describe los perfiles y umbrales provisionales del laboratorio. Los tiempos de la tabla corresponden a las operaciones observadas durante la implantación anterior. [Pruebas con Locust](../rendimiento.md) · [Seguimiento de latencia #131](https://github.com/brayan11-ga/Acadex/issues/131)

El ensayo de restauración local registrado para v0.1.0 tardó aproximadamente 7 min 9 s con el paquete ya descargado. Quedaron fuera la descarga desde R2 y la recuperación del servicio público. [Ensayo de restauración](../respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2)


### Estabilidad y disponibilidad

AC-02 divide los errores HTTP 5xx y 4xx inesperados confirmados entre todas las solicitudes de la ventana, multiplicado por 100. Los rechazos de autorización esperados de una prueba no se clasifican automáticamente como defectos. El antecedente de 587 solicitudes durante cuatro horas incluye mantenimiento y no permite calcular el indicador de dos horas desde T0.

AC-04 divide el tiempo disponible entre el tiempo observado, por monitor. El 99 % en dos horas admite hasta 72 segundos de indisponibilidad. Un intervalo de sondeo de cinco minutos no permite acreditar ese margen. Deben registrarse T0, los periodos sin datos y la resolución efectiva de las sondas.

### Recuperación

El respaldo diario y la restauración aislada comprueban etapas del procedimiento. El RPO requiere determinar la antigüedad del punto recuperable al producirse una interrupción; el RTO incluye descarga, restauración, reapertura y comprobación del servicio. No se acredita el cumplimiento integral a partir del tiempo parcial de restauración.

### Indicadores de seguimiento del ciclo

| Indicador del plan | Método | Resultado |
| --- | --- | --- |
| Defectos por 100 casos | Defectos confirmados / casos distintos ejecutados × 100 | No calculable: falta registro común de casos y defectos. |
| Correcciones verificadas | Correcciones verificadas / correcciones registradas × 100 | No calculable: falta inventario completo de la misma revisión. |
| Distribución de severidad | Conteo por S1, S2, S3 y S4 | No disponible: falta clasificación registrada de todos los defectos. |
| Retrabajo | Horas de corrección y reprueba / horas efectivas del equipo × 100 | No calculable: faltan registros comparables de horas. |
| Frecuencia de fallos y tiempo medio de recuperación | Incidentes comparables por periodo y duración media hasta recuperación | No calculable: falta serie suficiente de incidentes. |

El cierre de issues y el avance del tablero no sustituyen estos indicadores. Los registros corresponden a QA funcional y técnico y al líder del proyecto según el plan.

## 5. Verificación en producción

Las evidencias siguientes pertenecen a revisiones anteriores y se conservan para documentar el proceso. No se realizó un nuevo Smoke ni una prueba con escritura sobre producción al preparar este informe.

| Fecha y revisión | Comprobación | Resultado |
| --- | --- | --- |
| 4 de diciembre, `7b402a5` | CD coordinado y Smoke | 9 aprobadas, 2 fallidas (HTTP 401 en consultas autenticadas). [Registro de incidencia](https://github.com/brayan11-ga/Acadex/issues/162#issuecomment-7429822605) |
| 4 de diciembre, `7b402a5` | Revalidación con JWT autorizado | Operador informó aceptación completa del Smoke. No se comprobó de forma independiente el reporte local ni se acreditó la aceptación integral. [Registro](https://github.com/brayan11-ga/Acadex/issues/162#issuecomment-7429926467) |
| 5 de diciembre, 08:19 COL, corte #184 | Smoke de lectura | 9 aprobadas, 0 fallidas, 2 omitidas por falta de JWT autorizado. Portada, activos, mantenimiento, CORS y sondas GET/HEAD aprobados. |
| Corte #184 | Archivos web y contrato API | HTML, JS y CSS coincidieron con el artefacto de publicación; OpenAPI coincidió con el código integrado. La revisión exacta del backend quedó sin confirmar. |
| 5 de diciembre, 08:46 COL | Recuperación por Gmail SMTP | Operador confirmó la recuperación; faltaba registrar autorización de ensayo, tiempos y revisión del backend. [#166](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393) |
| Revisión #196 | Publicación y verificación operativa | CI aprobada; IDs de despliegue, Smoke de la revisión y ventana de aceptación sin evidencia reunida. |

[Procedimiento Smoke](../smoke-aceptacion.md#ejecutar-en-producción) · [Correo en producción](../despliegue-nube.md#correo-de-recuperación-en-producción) · [Seguimiento #162](https://github.com/brayan11-ga/Acadex/issues/162)

## 6. Gestión de defectos

La clasificación usa S1 (crítico), S2 (mayor), S3 (menor) y S4 (trivial), conforme al [plan, sección 8](plan-aseguramiento-calidad.md#8-gestión-de-defectos). No se asigna una severidad retrospectiva sin registro de QA. El estado de una issue no equivale a la acreditación de sus criterios.

### Correcciones verificadas en el corte anterior

| Actividad completada | Comprobación de cierre |
| --- | --- |
| Retrasos y vencimientos | Conteos por categoría con datos conocidos, ceros e aislamiento entre cuentas. [#121](https://github.com/brayan11-ga/Acadex/issues/121#issuecomment-7439195420) |
| Aviso de dificultad | Preferencia de notificaciones y mínimo de tres tareas medidas. La prueba concurrente dejó un solo aviso. [#122](https://github.com/brayan11-ga/Acadex/issues/122#issuecomment-7439196392) |
| Cálculo de dificultad real | Escala de 1 a 5 y pruebas en los límites. Prioridad y estadísticas usan la dificultad guardada en el historial. [#123](https://github.com/brayan11-ga/Acadex/issues/123#issuecomment-7439197905) |
| Prioridad y desempates | Cinco tramos, ajustes desde tres tareas medidas y desempate por fecha de entrega y dificultad. [#137](https://github.com/brayan11-ga/Acadex/issues/137#issuecomment-7439197184) |
| Administración y código del grupo | Restricción por rol en web y API. La regresión de copia comprobó el código real de la tarjeta. [#177](https://github.com/brayan11-ga/Acadex/issues/177#issuecomment-7439198534) |

La versión también corrige la ruta de notificaciones y permite solicitar otro enlace de recuperación desde el mensaje de enlace vencido, inválido o usado. El cambio de proveedor de correo se confirmó en producción y #166 conserva sus propios criterios de cierre. [Comportamiento y pruebas](matriz-cumplimiento.md#cuenta-notificaciones-y-navegación) · [Criterios de #166](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393)


### Cambios posteriores a #184

| Cambio | Evidencia | Estado técnico |
| --- | --- | --- |
| Listados administrativos bloqueados por contenido mixto | [#193](https://github.com/brayan11-ga/Acadex/pull/193) · [#194](https://github.com/brayan11-ga/Acadex/pull/194) · CI #196 | Corrección integrada y regresiones aprobadas; verificación autenticada de producción no reunida. |
| Control de visibilidad de contraseña | [#190](https://github.com/brayan11-ga/Acadex/pull/190) · [#191](https://github.com/brayan11-ga/Acadex/pull/191) | Integrado; PR registra pruebas focalizadas y comprobaciones visuales. |
| Transferencia de liderazgo | [#89](https://github.com/brayan11-ga/Acadex/issues/89) · [#195](https://github.com/brayan11-ga/Acadex/pull/195) | Issue cerrada; función integrada y suites aprobadas. No se atribuye una prueba concurrente específica de PostgreSQL sin evidencia. |
| Tema claro | [#192](https://github.com/brayan11-ga/Acadex/pull/192) | Integración parcial; pendientes documentados. |

La tabla incluye funcionalidades y correcciones. No se contabilizan todas como defectos confirmados.

## 7. Cumplimiento de requisitos

La [matriz de cumplimiento](matriz-cumplimiento.md) conserva el resultado del corte #184: 55 requisitos completos de 107 aplicables, 28 parciales, 11 pendientes y 13 pendientes de verificación. Corresponde al 51,40 % de requisitos completos en ese corte. No se recalcula el indicador de #196 a partir de issues cerradas, PR integrados o resultados de CI. Deben revisarse los escenarios afectados y actualizar la matriz con evidencia por requisito.

El Product Backlog mide actividades del tablero; no es una métrica de cumplimiento funcional ni de cobertura de pruebas.

## 8. Evaluación de la entrega

| Criterio | Estado de la revisión #196 | Condición para acreditar |
| --- | --- | --- |
| AC-01 | Verificación parcial | Ejecutar y registrar todos los casos críticos, sin omisiones, incluidos recorridos autenticados. |
| AC-02 | No calculable | Obtener el denominador y errores inesperados de la ventana de dos horas. |
| AC-03 | No acreditado | Medir las tres operaciones por separado bajo condiciones registradas. |
| AC-04 | No acreditado | Registrar T0 y disponibilidad de las dos horas con resolución suficiente. |
| AC-05 | Verificación parcial | Identificar revisiones y artefactos desplegados, comprobar Alembic y conciliar registros y objetos. |

**Resultado técnico:** CI aprobada; aceptación operativa no acreditada. La [decisión de liberación](plan-aseguramiento-calidad.md#decisión-de-liberación) requiere evidencia de los criterios críticos, seguridad e integridad y registro de las limitaciones. No se declara aprobación completa ni aceptación con limitaciones en ausencia de esa evidencia y de una decisión registrada del líder.

La publicación de código y el cierre administrativo de #162 no sustituyen la evaluación. El informe no constituye autorización de despliegue ni de reversión.

## 9. Limitaciones y acciones de mejora

| Acción | Responsable según el plan | Seguimiento |
| --- | --- | --- |
| Medir cobertura por módulo y capa en la revisión vigente. | QA técnico | [#36](https://github.com/brayan11-ga/Acadex/issues/36) |
| Medir alta de tarea, ingreso a grupo y subida aislada. | QA técnico | [#131](https://github.com/brayan11-ga/Acadex/issues/131) |
| Completar el recorrido autenticado, la ventana operativa y la conciliación. | QA funcional y QA técnico; decisión del líder | [#162](https://github.com/brayan11-ga/Acadex/issues/162), registro cerrado; requiere evidencia adicional y seguimiento acordado. |
| Verificar resumen individual y regresiones de Estadísticas. | QA funcional | [#119](https://github.com/brayan11-ga/Acadex/issues/119) · [#120](https://github.com/brayan11-ga/Acadex/issues/120) |
| Completar registro de recuperación y comprobación de permisos. | QA funcional y técnico | [#166](https://github.com/brayan11-ga/Acadex/issues/166) · [#173](https://github.com/brayan11-ga/Acadex/issues/173), cerradas; el cierre no acredita la evidencia faltante. |
| Verificar concurrencia de liderazgo y reglas del cronómetro. | QA técnico y funcional | [#89](https://github.com/brayan11-ga/Acadex/issues/89) · [#99](https://github.com/brayan11-ga/Acadex/issues/99), cerradas; revisar evidencia técnica por criterio. |
| Comprobar búsqueda por nombre y fecha. | QA funcional y técnico | [#170](https://github.com/brayan11-ga/Acadex/issues/170) |
| Verificar Android y Expo web con una API de ensayo compatible. | QA funcional y técnico | [Guía móvil](../../mobile/README.md#pruebas) · [Turnstile](../turnstile.md) |
| Consolidar inventario de casos, defectos, severidad y horas de retrabajo. | QA funcional, QA técnico y líder de proyecto | [Seguimiento del ciclo](plan-aseguramiento-calidad.md#seguimiento-del-ciclo) |

Las responsabilidades proceden del plan; no se registran nuevas asignaciones ni compromisos de fecha en este informe. El equipo debe acordar la siguiente revisión, custodiar las evidencias y actualizar los resultados cuando disponga de mediciones comparables.

[Índice de calidad](README.md) · [Plan de calidad](plan-aseguramiento-calidad.md) · [Guía de pruebas](../calidad-y-pruebas.md) · [Plan de implantación](../plan-implantacion.md)
