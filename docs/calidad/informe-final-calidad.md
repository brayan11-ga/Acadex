# Informe final de verificación de calidad de Acadex

**Versión del sistema:** 0.2.0  
**Fecha de corte:** 5 de diciembre de 2026 (COL)  
**Revisión evaluada en CI:** [`9b5dc96a8521d6bd493134485a57aa6808689ffa`](https://github.com/brayan11-ga/Acadex/commit/9b5dc96a8521d6bd493134485a57aa6808689ffa)  
**Alcance:** Web, API, datos, integraciones, operación y estado de verificación del cliente móvil.

La integración de los cambios del [PR #196](https://github.com/brayan11-ga/Acadex/pull/196) pasó los cuatro trabajos de CI. Se aprobaron 186 pruebas web y 403 pruebas de backend sin PostgreSQL, además de las suites de PostgreSQL aislado y de contratos de despliegue. Estos resultados acreditan las comprobaciones automatizadas de la revisión indicada. Las mediciones de cobertura, rendimiento, disponibilidad y recuperación integral todavía no acreditan todos los objetivos de aceptación de esa revisión.

El informe sigue el [Plan de aseguramiento de calidad](plan-aseguramiento-calidad.md) y los [criterios de aceptación del plan de implantación](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre). Las evidencias anteriores al último merge se conservan con su revisión o versión de origen.

[Identificación](#1-identificación-de-la-entrega) · [Alcance](#2-alcance-de-la-verificación) · [Pruebas](#3-ejecución-de-pruebas) · [Métricas](#4-métricas-de-calidad) · [Producción](#5-verificación-en-producción) · [Defectos](#6-gestión-de-defectos) · [Requisitos](#7-cumplimiento-de-requisitos) · [Aceptación](#8-evaluación-de-la-entrega) · [Pendientes](#9-limitaciones-y-acciones-de-mejora)

## 1. Identificación de la entrega

| Dato | Registro |
| --- | --- |
| Repositorio | [Acadex](https://github.com/brayan11-ga/Acadex) |
| Versión declarada | [`version.txt` de la revisión evaluada](https://github.com/brayan11-ga/Acadex/blob/9b5dc96a8521d6bd493134485a57aa6808689ffa/version.txt): 0.2.0 |
| Revisión de CI | `9b5dc96a8521d6bd493134485a57aa6808689ffa`, rama `main` |
| Integración | [PR #196](https://github.com/brayan11-ga/Acadex/pull/196), fusionado el 05/12/2026 a las 12:28 COL |
| Ejecución de verificación | [CI 47548083551](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551), cuatro trabajos aprobados |
| Referencias anteriores | [CI del PR #184](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665) y [candidata publicada el 04/12](https://github.com/brayan11-ga/Acadex/actions/runs/47463577930) |
| Entornos | Runners de GitHub Actions, PostgreSQL efímero, laboratorio aislado y comprobaciones históricas de producción |
| Identidad de producción | Pendiente de comprobar los identificadores de despliegue de Pages y Render correspondientes a la última revisión |

La versión declarada en Git y la ejecución de CI identifican el código evaluado. No identifican por sí solas la imagen que atiende las solicitudes en Render ni los recursos servidos por Cloudflare Pages. Las pruebas del cliente móvil no forman parte de los cuatro trabajos de CI de esta revisión.

### Responsabilidades

| Rol según el plan | Responsable | Registro que le corresponde |
| --- | --- | --- |
| Líder de proyecto | Brayan David García Vera | Decisión de aceptación, alcance, riesgos y condiciones de cierre. |
| Líder técnico | Samuel Molina | Revisión, compatibilidad, artefactos y publicación. |
| QA funcional | Santiago Patiño | Recorridos funcionales, compatibilidad y regresiones. |
| QA técnico y de datos | Juan David Urbano | Contratos, datos, cobertura, rendimiento, respaldos y operación. |

Los responsables se toman de la [sección 2 del plan](plan-aseguramiento-calidad.md#2-responsabilidades). La asignación no equivale a una firma ni acredita la ejecución individual de todas las pruebas. La decisión de aceptación de la revisión final requiere un registro del equipo.

## 2. Alcance de la verificación

| Componente previsto en el plan | Comprobación acreditada | Límite de la evidencia |
| --- | --- | --- |
| Web | Análisis estático, compilación, pruebas de componentes y regresiones. Incluye tema claro, control de contraseña y transferencia de liderazgo. | Falta un recorrido funcional completo de la última revisión en los navegadores y dispositivos previstos. |
| API y datos | Pruebas de reglas, autorización, contratos, persistencia e integración con PostgreSQL aislado. | Falta comprobar la revisión y conciliación de producción. Las pruebas aisladas no cubren por sí solas todas las condiciones de concurrencia. |
| Integraciones | Pruebas de recuperación y correo con Mailpit y proveedores simulados; regresiones de Turnstile en web y API. | La confirmación con Gmail SMTP y otras comprobaciones reales corresponden al corte anterior; no se acredita aquí una nueva prueba integral de proveedores. |
| Operación | CI, contratos de Smoke y despliegue, y evidencias históricas de salud, respaldo y restauración. | Faltan las métricas de la ventana operativa de la revisión evaluada. |
| Acadex Mobile | El cliente dispone de un procedimiento de validación y casos automatizados con API simulada. | No se dispone de resultados fechados de ejecución Android y Expo web asociados a esta revisión. |

La gestión de tareas, grupos, calendario y cronómetro pertenece a la web. El alcance móvil comprende registro, sesión, panel y perfil. No se presenta como un cliente con todas las funciones de la web. Véase [cliente móvil](../../mobile/README.md#pruebas) y [Turnstile](../turnstile.md#activación-en-producción).

### Resultados por área de calidad

| Área de la sección 3 del plan | Evidencia de verificación | Estado |
| --- | --- | --- |
| Cuenta y sesión | Pruebas de registro, login, recuperación, rutas protegidas y Turnstile; confirmación anterior de correo real. | Verificación parcial del conjunto de flujos en la última publicación. |
| Tareas y grupos | Suites de tareas, adjuntos, permisos, asignaciones y transferencia de liderazgo. | Pruebas aisladas aprobadas; recorrido integral y concurrencia específica pendientes de acreditar. |
| Permisos y archivos | Regresiones de autorización y de listados administrativos, validación de archivos. | Parcial; falta completar la conciliación y acreditar el control de archivos maliciosos. |
| Datos y continuidad | PostgreSQL aislado, Pre-Deploy y ensayo histórico de restauración. | Parcial; falta verificar datos y adjuntos de la última publicación y el comportamiento completo de ambos cronómetros. |
| Usabilidad y compatibilidad | Pruebas de navegación, formularios, tema y componentes; revisión manual reportada en el PR #196. | Parcial; falta una matriz de navegador, dispositivo y tamaño de pantalla con resultados reproducibles. |
| Rendimiento y mantenimiento | Lint, TypeScript, compilación, pruebas y guías de cobertura y Locust. | Análisis estático aprobado; cobertura y rendimiento de la revisión final no medidos. |

La [matriz de cumplimiento](matriz-cumplimiento.md) conserva la trazabilidad detallada por RF y RNF. La aprobación de las suites no cambia automáticamente el estado de los requisitos.

## 3. Ejecución de pruebas

### Pruebas y análisis estático

Los resultados siguientes proceden de los logs de [CI 47548083551](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551) del 5 de diciembre. Se registran pruebas, subpruebas y advertencias por separado, porque las suites tienen alcances diferentes y pueden repetir escenarios.

| Comprobación | Entorno o herramienta | Resultado | Evidencia |
| --- | --- | --- | --- |
| Análisis estático web | Oxlint 1.83.0 | 0 errores y 0 advertencias | [Frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207313) |
| Tipos y compilación | TypeScript y Vite | Aprobados | [Frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207313) |
| Pruebas web | Vitest y Testing Library | 186 aprobadas en 39 archivos | [Frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207313) |
| Backend sin PostgreSQL | Pytest | 403 aprobadas, 10 omitidas, 3 advertencias; 76 subpruebas aprobadas | [Backend](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207459) |
| API con PostgreSQL | Pytest y PostgreSQL efímero | 2 aprobadas, 3 advertencias | [PostgreSQL](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207121) |
| Integración PostgreSQL | Pytest y PostgreSQL efímero | 8 aprobadas, 20 subpruebas aprobadas, 3 advertencias | [PostgreSQL](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207121) |
| Migraciones | Alembic, Pre-Deploy | Base vacía y base migrada verificadas en `20261120_01` | [PostgreSQL](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207121) |
| Contratos de CD y Smoke | unittest, proveedores simulados | 22 aprobadas | [Contratos](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207359) |
| Análisis de workflows | actionlint 1.7.12 | CI, CD y Release Please aprobados | [Contratos](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551/job/145761207359) |

Los cuatro trabajos finalizaron con estado `success`. Las diez omisiones del backend sin PostgreSQL se mantienen en el resultado; no se contabilizan como aprobadas. Los trabajos con PostgreSQL se ejecutaron por separado y no sustituyen una medición de cobertura de los módulos críticos.

### Regresiones de la última integración

| Cambio | Comprobación registrada |
| --- | --- |
| Listados administrativos por HTTPS | Cinco pruebas de `adminapi.test.ts` verifican las rutas canónicas. [PR #194](https://github.com/brayan11-ga/Acadex/pull/194) · [Pruebas](../../frontend/test/adminapi.test.ts) |
| Transferencia de liderazgo | Siete pruebas web y dieciocho casos de backend verifican intercambio de roles, permisos, rechazos y atomicidad ante fallo de notificación. El propio archivo de backend advierte que SQLite no implementa el bloqueo `FOR UPDATE`; no acredita dos transferencias simultáneas en PostgreSQL. [PR #195](https://github.com/brayan11-ga/Acadex/pull/195) · [Backend](../../backend/tests/test_transferir_liderazgo.py) · [Web](../../frontend/test/Lider.transferir.test.tsx) |
| Tema claro | Cuatro pruebas de contexto de tema; revisión manual reportada por el autor. Se conservan ajustes de interfaz pendientes. [PR #192](https://github.com/brayan11-ga/Acadex/pull/192) · [Pendientes](../../frontend/docs/tema-claro/pendientes.md) |
| Turnstile | Nueve pruebas web de integración del widget; la documentación describe las pruebas de validación con Siteverify simulado. [Pruebas web](../../frontend/test/Turnstile.test.tsx) · [Guía](../turnstile.md) |

### Comparación de ejecuciones

| Medida | CI tras PR #184 | CI tras PR #196 |
| --- | ---: | ---: |
| Trabajos aprobados | 4 de 4 | 4 de 4 |
| Pruebas web aprobadas | 168 | 186 |
| Archivos de pruebas web | 36 | 39 |
| Pruebas backend sin PostgreSQL aprobadas | 385 | 403 |
| Subpruebas backend sin PostgreSQL aprobadas | 75 | 76 |
| Omisiones backend sin PostgreSQL | 10 | 10 |
| Contratos y Smoke simulados | 22 | 22 |

[CI anterior](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665) · [CI actual](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551).

El aumento de pruebas refleja casos añadidos a las suites. No equivale a un aumento de cobertura de líneas ni al cumplimiento del 100 % de los flujos críticos.

### Comprobaciones de Acadex Mobile

La [guía de pruebas de Mobile](../../mobile/README.md#pruebas) establece comprobaciones de tipos, ESLint, Expo Doctor, exportación Android/web y recorridos de registro, sesión, panel, perfil y aislamiento entre cuentas. Distingue las pruebas con API simulada de la prueba física del teclado, SecureStore y gesto de actualización.

No se dispone de un registro de ejecución de esos recorridos para el SHA de este informe. La [guía de Turnstile](../turnstile.md#activación-en-producción) advierte que los clientes móviles que no generan `turnstile_token` reciben HTTP 400 cuando la protección está habilitada en la API. Antes de acreditar la integración móvil con producción, comprobar el contrato de autenticación con una cuenta autorizada y conservar evidencia del dispositivo, compilación, origen de API y resultado. No desactivar la protección de producción para completar la prueba.

## 4. Métricas de calidad

Los objetivos y métodos proceden de la [sección 7 del plan de aseguramiento de calidad](plan-aseguramiento-calidad.md#7-métricas-de-calidad). Cada indicador conserva su contexto de medición. Un resultado histórico se utiliza como antecedente, no como acreditación de la revisión evaluada.

**Cumple** indica que la evidencia satisface el objetivo en la revisión y el entorno requeridos. **No cumple** indica que una medición válida supera el límite o queda por debajo del objetivo. **Parcial** indica que se comprobó parte del alcance. **No acreditado** indica que falta una medición válida o suficiente. **No calculable** indica que faltan los datos necesarios para aplicar la fórmula.

### 4.1. Resultados frente a los objetivos

| Indicador | Objetivo | Resultado disponible | Evaluación para la última revisión | Evidencia |
| --- | --- | --- | --- | --- |
| Cobertura por módulo crítico | ≥ 60 % de líneas ejecutables por módulo y capa | v0.1.0: varios módulos por debajo del objetivo; sin medición actual | No acreditado | [Cobertura histórica](../cobertura-v0.1.0.md) · [#36](https://github.com/brayan11-ga/Acadex/issues/36) |
| AC-01 · Flujos críticos | 100 % aprobados, sin omisiones | Smoke anterior: 9 de 11 previstos, dos omitidos; CI actual: 4 de 4 trabajos aprobados | Parcial; falta el inventario y resultado de todos los casos críticos de la revisión | [Producción](#comprobaciones-en-producción) |
| AC-02 · Estabilidad HTTP | < 1 % de errores inesperados durante las dos horas desde T0 | 587 solicitudes históricas en cuatro horas, sin desglose suficiente de la ventana exigida | No calculable | [Implantación](../plan-implantacion.md#resultados-de-aceptación) |
| AC-03 · Rendimiento | < 2 s por operación: alta de tarea, ingreso a grupo y subida de archivo | v0.1.0: 339 ms, 274 ms; subida aislada sin medición; operación combinada con PDF: 13,81 s de media | No acreditado | [Rendimiento](#rendimiento) · [#131](https://github.com/brayan11-ga/Acadex/issues/131) |
| AC-04 · Disponibilidad | ≥ 99 % por monitor durante dos horas desde T0 | Sondas puntuales satisfactorias en el corte anterior; intervalo histórico de 5 min | No acreditado | [Disponibilidad](#45-disponibilidad-y-estabilidad-http) |
| AC-05 · Integridad y versión | Coincidencia de revisión, esquema, datos y adjuntos | Artefactos y contrato anteriores comprobados; Alembic 20261120_01 en CI actual | Parcial; no acredita la revisión exacta de los dos proveedores ni la conciliación posterior | [Producción](#comprobaciones-en-producción) |
| Recuperación · RPO | ≤ 24 h de antigüedad del punto recuperable | Respaldo diario y publicaciones históricas de paquetes completos | No acreditado ante una interrupción de la revisión actual | [Recuperación](#46-recuperación) |
| Recuperación · RTO | ≤ 4 h hasta restablecer y verificar servicio | Ensayo local de v0.1.0: 7 min 9 s con el paquete ya descargado | Ensayo parcial; recuperación integral no acreditada | [Recuperación](#46-recuperación) |

### 4.2. Métricas complementarias de ejecución

| Indicador | Método | Resultado de CI actual |
| --- | --- | --- |
| Trabajos de CI aprobados | Aprobados / previstos × 100 | 4 / 4 = 100 % |
| Pruebas web aprobadas | Aprobadas / registradas × 100 | 186 / 186 = 100 % |
| Pruebas backend sin PostgreSQL aprobadas | Aprobadas / (aprobadas + omitidas + fallidas) × 100; no incluye subpruebas | 403 / 413 = 97,58 % |
| Omisiones backend sin PostgreSQL | Omitidas / 413 × 100 | 10 / 413 = 2,42 % |
| Análisis estático web | Conteo de diagnósticos de Oxlint | 0 errores, 0 advertencias |
| Smoke público del corte anterior | Aprobadas / previstas × 100 | 9 / 11 = 81,82 %; dos omitidas |

Los porcentajes de ejecución no sustituyen AC-01. Los casos de Smoke son una selección de comprobaciones y el denominador de todos los flujos críticos debe registrarse por separado. El porcentaje de pruebas aprobadas tampoco mide qué proporción del código se ejecutó.

<a name="cobertura"></a>

### 4.3. Cobertura

La medición de v0.1.0 empleó Coverage.py en backend y el proveedor V8 de Vitest en web. El objetivo se aplica a las líneas ejecutables de cada módulo crítico, no al promedio global. El porcentaje de ramas se informa aparte.

| Medición histórica de v0.1.0 | Backend | Web |
| --- | ---: | ---: |
| Cobertura global de líneas | 78,38 % | 51,72 % |
| Cobertura global de ramas | 64,70 % | 48,49 % |
| Cuenta, sesión y permisos | 81,08 % | 53,76 % |
| Tareas y adjuntos | 73,32 % | 58,06 % |
| Grupos y asignaciones | 80,62 % | 28,52 % |
| Cronómetro | 93,85 % | 44,66 % |
| Estadísticas y prioridad | 58,00 % | 0,00 % |

Las últimas cinco filas corresponden a líneas. En esa medición, estadísticas y prioridad en backend y los cinco módulos web de la tabla quedaron por debajo del 60 %. El [informe histórico](../cobertura-v0.1.0.md) conserva los denominadores y el procedimiento. No se ha recuperado una medición equivalente para la revisión final. [Seguimiento #36](https://github.com/brayan11-ga/Acadex/issues/36).

<a name="rendimiento"></a>

### 4.4. Rendimiento

El criterio AC-03 y RNF-012 requieren una medición separada de cada operación. Registra la revisión, el entorno, la carga, la muestra y el tamaño del archivo para poder comparar resultados.

| Operación | Medición histórica de v0.1.0 | Evaluación de la muestra histórica |
| --- | ---: | --- |
| Crear tarea sin adjunto | 339 ms | Cumplió el umbral en la muestra registrada. |
| Unirse a un grupo | 274 ms | Cumplió el umbral en la muestra registrada. |
| Crear tarea con PDF | 6,90 s, 16,25 s y 18,27 s; media 13,81 s | Superó 2 s en las tres mediciones. Es una operación combinada; no permite atribuir el tiempo a la subida por separado. |
| Subir un archivo por separado | Sin medición registrada | No acreditado. |

[Resultados de implantación](../plan-implantacion.md#resultados-de-aceptación) · [RNF-012](../RNF/RNF-012.md) · [Seguimiento #131](https://github.com/brayan11-ga/Acadex/issues/131).

Para Locust, el laboratorio fija como umbrales provisionales p95 inferior a 2 s y menos del 1 % de fallos en una etapa estable con muestra suficiente. El p95 indica el tiempo que no supera el 95 % de las observaciones de la muestra. La [guía de rendimiento](../rendimiento.md#leer-los-resultados) define los perfiles, guardas de seguridad y procedimiento de interpretación. No se adjuntó a este informe un resultado de Locust de la revisión final con sus archivos de muestras, etapas y entorno. Por ello no se declara una capacidad máxima de producción.

### 4.5. Disponibilidad y estabilidad HTTP

| Indicador | Método del plan | Datos disponibles y limitación |
| --- | --- | --- |
| AC-02 · Errores inesperados | (5xx + 4xx inesperados confirmados) / solicitudes totales × 100, durante dos horas desde T0 | La implantación histórica registró 587 solicitudes de Render en cuatro horas que incluyen mantenimiento. No se dispone del numerador ni del denominador de las dos horas exigidas para la última revisión. |
| AC-04 · Disponibilidad | Tiempo disponible / duración de la ventana × 100, por monitor | El 99 % de dos horas permite como máximo 72 s de indisponibilidad. Los checks de cinco minutos no ofrecen por sí solos esa resolución. Las sondas puntuales HTTP 200 no permiten calcular la disponibilidad de toda la ventana. |

La comprobación debe registrar T0, las dos horas completas, los intervalos sin datos y los incidentes. Complementar UptimeRobot con sondas autorizadas cada 10 s cuando sea necesario y contrastar las solicitudes con los registros de Render. [Monitoreo](../despliegue-nube.md#monitoreo) · [Criterios de implantación](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre).

### 4.6. Recuperación

| Medida | Resultado histórico | Límite |
| --- | --- | --- |
| Frecuencia de respaldo | Diario, a las 02:00 COL, y bajo demanda. Retención documentada de 30 días en R2. | La frecuencia no equivale a medir RPO ante una interrupción. |
| Intervalos entre publicaciones de paquetes | 23 h 46 min y 9 h 5 min entre las publicaciones históricas registradas en la guía | No representan la antigüedad exacta del punto recuperable ante un incidente. |
| Integridad del paquete | Volcado PostgreSQL, objetos privados, manifiesto SHA-256 y marcador `_SUCCESS` | Falta conciliar el corte de la revisión final. |
| Restauración local | Aproximadamente 7 min 9 s; 19 tablas, nueve adjuntos y una descarga autenticada comprobados en el ensayo registrado | Excluye descarga desde R2 y recuperación del servicio público. No acredita RTO integral. |

[Respaldo y restauración](../respaldo-y-restauracion.md#evidencia-de-recuperación) · [Ensayo con el paquete real](../respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) · [Historial de backups](https://github.com/brayan11-ga/Acadex/actions/workflows/backup.yml).

### 4.7. Indicadores del ciclo de calidad

La sección de seguimiento del plan define indicadores adicionales. El cierre de issues no permite calcularlos sin distinguir defectos, mejoras y tareas técnicas, ni reemplaza el registro de horas y casos ejecutados.

| Indicador | Método previsto | Resultado del corte |
| --- | --- | --- |
| Defectos por cada 100 casos | Defectos confirmados / casos distintos ejecutados × 100 | No calculable: falta inventario consolidado de defectos y casos comparables. |
| Correcciones verificadas | Correcciones con reprueba satisfactoria / correcciones registradas × 100 | No calculable: falta denominador consolidado de correcciones. |
| Distribución de severidad | Conteo por S1, S2, S3 y S4 | Sin distribución completa registrada; la prioridad de una issue no sustituye su severidad. |
| Retrabajo | Horas de corrección y reprueba / horas efectivas del mismo equipo y periodo × 100 | No calculable: falta registro comparable de horas. |
| Frecuencia de fallos y tiempo medio de recuperación | Incidentes por periodo; suma de tiempos de recuperación / incidentes recuperados | No calculable con las evidencias reunidas para este corte. |
| Defectos antes y después de publicar | Comparación con la misma ventana y criterios de clasificación | No calculable: falta registro comparable de ambos periodos. |

## 5. Verificación en producción

### Comprobaciones en producción

Se conservan por separado las ejecuciones documentadas de la candidata y las comprobaciones anteriores al PR #196. No se atribuyen automáticamente a la última revisión de `main`.

| Fecha y alcance | Resultado | Evidencia y limitación |
| --- | --- | --- |
| 04/12/2026 · Candidata `7b402a5` | Smoke inicial: 9 PASS, 2 FAIL por HTTP 401 en perfil y tareas | [CD coordinado](https://github.com/brayan11-ga/Acadex/actions/runs/47463577930) |
| 04/12/2026, 21:06 COL · Revalidación de la candidata | 11 PASS, 0 FAIL, 0 SKIP tras actualizar el JWT de ensayo, según registro del líder | [Issue #162](https://github.com/brayan11-ga/Acadex/issues/162) · [Revalidación reportada](https://github.com/brayan11-ga/Acadex/issues/162#issuecomment-7429926467). Acredita el alcance del Smoke de lectura reportado, no los cinco criterios completos. |
| 05/12/2026, 08:19 COL · Smoke anterior al PR #196 | 9 PASS, 0 FAIL, 2 SKIP por falta de JWT autorizado; portada, activos, mantenimiento, CORS y sondas GET/HEAD aprobados | [Registro de verificación](matriz-cumplimiento.md#evidencias-de-verificación) · [Procedimiento](../smoke-aceptacion.md#ejecutar-en-producción). |
| Corte anterior al PR #196 · Identidad y contrato | HTML, JS y CSS coincidieron con el artefacto publicado; contrato OpenAPI coincidió con el código integrado; rutas protegidas devolvieron 401 sin sesión | [Matriz de cumplimiento](matriz-cumplimiento.md#evidencias-de-verificación). No se confirmó la revisión exacta de Render. |
| 05/12/2026, 08:46 COL · Recuperación de contraseña | Confirmación del responsable tras configurar Gmail SMTP | [#166](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393). Faltan registro de autorización, tiempos y revisión exacta atendida. |
| 05/12/2026 · Revisión `9b5dc96` | CI aprobada; falta comprobar identidad de artefactos y repetir Smoke posterior a la publicación | [CI actual](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551). No equivale a una prueba de producción. |

### Procedimiento operativo vigente

El [versionamiento](../versionamiento.md#uso-cotidiano) documenta el regreso a los despliegues automáticos de Render y Cloudflare Pages. El CD coordinado queda disponible para una implantación especial con autorización y automatismos nativos controlados. La sección 6 del plan de calidad describe ese procedimiento coordinado; para la publicación rutinaria, verificar por separado los artefactos de ambos proveedores y repetir los controles post-despliegue sin presumir una reapertura simultánea.

Antes de aceptar la revisión evaluada, registrar los identificadores de publicación, la revisión de Alembic, las sondas, el Smoke autenticado autorizado, los recorridos críticos y la conciliación de registros y adjuntos. Custodiar las credenciales y las evidencias sensibles fuera de Git.

## 6. Gestión de defectos

El plan distingue severidad (impacto) de prioridad (orden de atención). Se conserva la referencia a cada issue o PR, la comprobación realizada y la limitación del cierre. Cuando la evidencia no incluye una severidad S1–S4 ratificada, se indica sin clasificar en vez de asignarla retrospectivamente.

### Defectos resueltos

| Registro | Corrección y verificación | Estado de evidencia | Severidad |
| --- | --- | --- | --- |
| [#121](https://github.com/brayan11-ga/Acadex/issues/121#issuecomment-7439195420) | Conteo por categoría de retrasos y vencimientos, ceros y aislamiento entre cuentas. | Verificado en el corte anterior. | No registrada en este informe |
| [#122](https://github.com/brayan11-ga/Acadex/issues/122#issuecomment-7439196392) | Aviso de dificultad con preferencia y tres tareas medidas; prueba concurrente dejó un aviso. | Verificado en el corte anterior. | No registrada |
| [#123](https://github.com/brayan11-ga/Acadex/issues/123#issuecomment-7439197905) | Dificultad real en escala 1–5 y comprobación de límites. | Verificado en el corte anterior. | No registrada |
| [#137](https://github.com/brayan11-ga/Acadex/issues/137#issuecomment-7439197184) | Cinco tramos de prioridad y desempates por entrega y dificultad. | Verificado en el corte anterior. | No registrada |
| [#177](https://github.com/brayan11-ga/Acadex/issues/177#issuecomment-7439198534) | Restricción de administración por rol y copia del código real del grupo. | Verificado en el corte anterior. | No registrada |
| [PR #194](https://github.com/brayan11-ga/Acadex/pull/194) | Corrección de redirecciones HTTP inseguras en listados administrativos; cinco regresiones web aprobadas. | Integrado y verificado en CI actual; repetir listado autenticado en producción. | No registrada |

La versión anterior también corrigió la ruta de notificaciones y la solicitud de un nuevo enlace de recuperación desde el mensaje de enlace inválido. Las regresiones aisladas de recuperación, navegación y permisos se conservan en la [matriz de cumplimiento](matriz-cumplimiento.md#evidencias-de-verificación).

### Verificaciones pendientes y cierres administrativos

| Registro | Situación de verificación al corte | Acción |
| --- | --- | --- |
| [#36](https://github.com/brayan11-ga/Acadex/issues/36) · Abierta | Cobertura por módulo crítico sin nueva medición. | Repetir instrumentación y comparar cada módulo con 60 %. |
| [#119](https://github.com/brayan11-ga/Acadex/issues/119) y [#120](https://github.com/brayan11-ga/Acadex/issues/120) · Abiertas | Resumen individual y tipos: suites y build aprobados; falta recorrido autenticado y contraste del comportamiento. | Documentar resultados y criterios pendientes. |
| [#131](https://github.com/brayan11-ga/Acadex/issues/131) · Abierta | Latencia de PDF sin medición aislada de subida. | Medir operaciones por separado. |
| [#170](https://github.com/brayan11-ga/Acadex/issues/170) · Abierta | Búsqueda por nombre y fecha pendiente. | Implementar y verificar aislamiento y respuesta. |
| [#174](https://github.com/brayan11-ga/Acadex/issues/174) · Abierta | Conciliación y limpieza de adjuntos privados ante borrados o fallos de Storage. | Ensayar fallos, reintentos y ausencia de objetos huérfanos. |
| [#89](https://github.com/brayan11-ga/Acadex/issues/89) · Cerrada | Transferencia integrada; pruebas aisladas aprobadas. | Conservar evidencia del bloqueo concurrente real en PostgreSQL y del recorrido publicado. |
| [#162](https://github.com/brayan11-ga/Acadex/issues/162) · Cerrada | La issue registra éxito operativo de una candidata anterior con limitaciones. | Completar métricas de aceptación, identidad y conciliación de la última revisión. |
| [#166](https://github.com/brayan11-ga/Acadex/issues/166) · Cerrada | Confirmación del correo de recuperación; registro de la issue anterior al cierre conserva datos de prueba pendientes. | Acreditar autorización, tiempos y revisión del backend. |
| [#173](https://github.com/brayan11-ga/Acadex/issues/173), [#99](https://github.com/brayan11-ga/Acadex/issues/99) y [#178](https://github.com/brayan11-ga/Acadex/issues/178) · Cerradas | Los registros anteriores conservan criterios de autorización, cronómetro y validación de archivos sin evidencia completa en este corte. | Revisar los criterios y registrar las pruebas faltantes; no inferir cumplimiento solo por el estado de la issue. |

La tabla recoge estados de issues consultados el 5 de diciembre. No reabre ni reclasifica actividades. El catálogo de defectos debe incluir severidad, requisito, revisión, responsable, resultado esperado, resultado observado y reprueba, conforme a la [sección 8 del plan](plan-aseguramiento-calidad.md#8-gestión-de-defectos).

## 7. Cumplimiento de requisitos

La [matriz de cumplimiento](matriz-cumplimiento.md) registra el resultado del corte del PR #184. Se conserva como antecedente hasta actualizar los escenarios y sus evidencias con las integraciones posteriores.

| Catálogo | Completos | Parciales | Pendientes | Por verificar | Aplicables | Cumplimiento histórico |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| RF | 47 | 17 | 9 | 0 | 73 | 64,38 % |
| RNF | 8 | 11 | 2 | 13 | 34 | 23,53 % |
| Total | 55 | 28 | 11 | 13 | 107 | 51,40 % |

El porcentaje se calcula dividiendo los requisitos completos entre los aplicables. No mide avance de tareas del Product Backlog, cobertura de código ni porcentaje de pruebas aprobadas. La transferencia de liderazgo y otras integraciones posteriores requieren actualizar los escenarios afectados de la matriz; no se presenta un porcentaje nuevo sin esa revisión.

## 8. Evaluación de la entrega

| Condición del plan | Evaluación de la revisión final |
| --- | --- |
| AC-01 · Flujos críticos | Parcial. CI aprobada y Smoke anterior registrado; faltan recorridos críticos completos de esta revisión. |
| AC-02 · Estabilidad HTTP | No calculable con los datos disponibles de la ventana exigida. |
| AC-03 · Rendimiento | No acreditado para las tres operaciones en la revisión final. |
| AC-04 · Disponibilidad | No acreditado con una ventana continua y resolución suficiente. |
| AC-05 · Integridad y versión | Parcial. Migraciones y contratos en CI; falta verificar revisión publicada y conciliar datos y adjuntos. |
| Cobertura por módulo crítico | No acreditado para la revisión final. |
| Defectos críticos y mayores | Falta ratificar la clasificación y verificación completa de S1 y S2. |

### Resultado y decisión de aceptación

La revisión evaluada superó las comprobaciones automatizadas de CI. Existe un registro de éxito operativo con limitaciones para una candidata anterior. No se dispone de evidencia suficiente para acreditar una aprobación completa de la revisión final ni para afirmar que se verificaron todos los casos críticos y defectos S1 exigidos para la aceptación con limitaciones.

**Estado de verificación:** CI aprobada; aceptación operativa de la revisión final pendiente de acreditación y decisión del equipo.

El [plan de calidad](plan-aseguramiento-calidad.md#decisión-de-liberación) exige registrar la decisión, los artefactos, los entornos, las desviaciones y sus responsables. Este informe no autoriza un nuevo despliegue ni ordena una reversión. Tampoco sustituye una decisión firmada del líder de proyecto con validación técnica.

## 9. Limitaciones y acciones de mejora

### Pendientes

| Acción | Responsable según el plan | Criterio de cierre | Referencia |
| --- | --- | --- | --- |
| Identificar artefactos publicados y repetir Smoke y flujos críticos | Líder técnico y QA funcional | IDs y SHA de publicación, casos previstos, resultados y evidencia autorizada | [#162](https://github.com/brayan11-ga/Acadex/issues/162) · [Smoke](../smoke-aceptacion.md) |
| Medir cobertura de módulos críticos | QA técnico | Reporte por módulo y capa; contraste con 60 % | [#36](https://github.com/brayan11-ga/Acadex/issues/36) |
| Medir errores HTTP, latencias y disponibilidad | QA técnico | Ventana T0–T0+2 h y muestras por operación con denominadores y entorno | [#131](https://github.com/brayan11-ga/Acadex/issues/131) · [Rendimiento](../rendimiento.md) |
| Conciliar registros y adjuntos y ensayar recuperación | QA técnico y de datos | Revisión de esquema, referencias y objetos, RPO/RTO medidos con alcance completo | [#174](https://github.com/brayan11-ga/Acadex/issues/174) · [Respaldo](../respaldo-y-restauracion.md) |
| Verificar regresiones funcionales, permisos, concurrencia y compatibilidad | QA funcional y QA técnico | Casos autenticados y rechazados, concurrencia PostgreSQL y dispositivos identificados | [#119](https://github.com/brayan11-ga/Acadex/issues/119) · [#120](https://github.com/brayan11-ga/Acadex/issues/120) · [#89](https://github.com/brayan11-ga/Acadex/issues/89) |
| Acreditar integración móvil | QA funcional y líder técnico | Registro de Android y Expo web, sesión, aislamiento y compatibilidad con Turnstile | [Mobile](../../mobile/README.md#pruebas) · [Turnstile](../turnstile.md) |
| Consolidar registro de defectos y retrabajo | Ambos responsables de QA y líder de proyecto | Inventario de defectos, severidad, repruebas y horas comparables | [Plan, seguimiento del ciclo](plan-aseguramiento-calidad.md#seguimiento-del-ciclo) |
| Actualizar matriz de requisitos y ratificar aceptación | Ambos responsables de QA y líderes | Escenarios y evidencias de la revisión final, decisión registrada | [Matriz](matriz-cumplimiento.md) · [Plan de calidad](plan-aseguramiento-calidad.md#decisión-de-liberación) |

Las acciones se asignan por rol conforme al plan; no constituyen una nueva asignación en GitHub Projects ni fechas de compromiso acordadas. El [Product Backlog](../gestion/backlog-final.md) mantiene el seguimiento del trabajo por módulo.

### Correspondencia con el plan de aseguramiento de calidad

| Sección del plan | Sección de este informe |
| --- | --- |
| 1. Alcance | 2. Alcance de la verificación |
| 2. Responsabilidades | 1. Identificación y responsabilidades |
| 3. Criterios de calidad | 2. Resultados por área, 7. Cumplimiento y 8. Evaluación |
| 4. Herramientas | 3. Ejecución y 4. Métricas |
| 5. Preparación y ejecución | 3. Ejecución de pruebas y sus evidencias |
| 6. Verificación de la entrega | 5. Verificación en producción y 8. Evaluación |
| 7. Métricas de calidad | 4. Resultados frente a objetivos e indicadores del ciclo |
| 8. Gestión de defectos | 6. Gestión de defectos |
| 9. Registros y control de cambios | 1. Revisión evaluada, evidencias de cada sección y 9. Acciones de mejora |

Los informes posteriores deben conservar la revisión, entorno, fecha, método y resultado de las nuevas mediciones. Si cambia el código candidato, repetir las comprobaciones afectadas antes de trasladar el resultado al nuevo corte.
