# Informe final de verificación de calidad de Acadex

Este informe presenta los resultados de las pruebas realizadas a Acadex, las métricas de calidad y las mejoras que todavía requieren seguimiento. Su propósito es comprobar los objetivos definidos en el [Plan de aseguramiento de calidad](plan-aseguramiento-calidad.md).

**Fecha:** 5 de diciembre de 2026  
**Versión:** 0.2.0  
**Código evaluado:** [`1d99776`](https://github.com/brayan11-ga/Acadex/commit/1d99776ef613bcebb08da427336bdb4e988cf977) (main, PR #198).

La integración continua (CI) aprobó sus cuatro trabajos. Al cierre del informe quedaron pendientes las pruebas autenticadas y las mediciones de producción indicadas abajo. Las observaciones de producción corresponden al entorno anterior al [retiro del 9 de diciembre de 2026](../retiro-produccion.md).

## Contenido

- [1. Identificación de la entrega](#1-identificación-de-la-entrega)
- [2. Alcance y responsabilidades](#2-alcance-y-responsabilidades)
- [3. Resultados de pruebas](#3-resultados-de-pruebas)
- [4. Métricas de calidad](#4-métricas-de-calidad)
- [5. Verificación en producción](#5-verificación-en-producción)
- [6. Gestión de defectos](#6-gestión-de-defectos)
- [7. Cumplimiento de requisitos](#7-cumplimiento-de-requisitos)
- [8. Evaluación de la entrega](#8-evaluación-de-la-entrega)
- [9. Limitaciones y acciones de mejora](#9-limitaciones-y-acciones-de-mejora)

---

## 1. Identificación de la entrega

| Campo | Información |
| --- | --- |
| Versión del sistema | 0.2.0 |
| Rama y commit | main · `1d99776ef613bcebb08da427336bdb4e988cf977` |
| Integración | [PR #198](https://github.com/brayan11-ga/Acadex/pull/198) |
| Pruebas automatizadas | [CI del 5 de diciembre](https://github.com/brayan11-ga/Acadex/actions/runs/47563631138) |
| Criterios de aceptación | [Plan de implantación](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre) |

El PR #198 solo modificó documentación. El código de la aplicación es el mismo que se integró mediante el [PR #196](https://github.com/brayan11-ga/Acadex/pull/196). La CI de ambas integraciones aprobó las mismas cantidades de pruebas.

Las mediciones anteriores de v0.1.0 y v0.2.0 se incluyen con su fecha o revisión para conocer la evolución del proyecto. No son nuevas mediciones de la versión evaluada.

## 2. Alcance y responsabilidades

### Componentes evaluados

| Componente | Qué se comprueba |
| --- | --- |
| Frontend web | Formularios, componentes, navegación, permisos y compilación. |
| Backend y base de datos | Reglas de negocio, respuestas de la API, permisos, transacciones y migraciones. |
| Integraciones | Correo, almacenamiento y contratos con servicios externos; se usan servicios simulados cuando corresponde. |
| Infraestructura | Publicación, disponibilidad, rendimiento y recuperación de datos. |
| Acadex Mobile | Registro, inicio y cierre de sesión, panel y perfil en Android y Expo web. |

Las pruebas automatizadas de esta entrega corresponden a la web, la API y las herramientas de despliegue. Las pruebas móviles se describen en el [README de Acadex Mobile](../../mobile/README.md#pruebas), pero no se dispone de resultados de ejecución para esta revisión.

### Equipo responsable

| Responsable | Función en el plan de calidad |
| --- | --- |
| Brayan David García Vera | Líder del proyecto: coordina la entrega y registra la decisión de aceptación. |
| Samuel Molina | Líder técnico: revisa el código, los entornos y la publicación. |
| Santiago Patiño | QA funcional: comprueba las funcionalidades, la interfaz y las correcciones. |
| Juan David Urbano | QA técnico y de datos: comprueba las pruebas, las métricas y la integridad de la información. |

Estas funciones se encuentran en la [sección 2 del plan de calidad](plan-aseguramiento-calidad.md#2-responsabilidades).

## 3. Resultados de pruebas

### Pruebas automatizadas

GitHub Actions ejecuta las comprobaciones del proyecto. Las pruebas con PostgreSQL se realizan en una base de datos temporal, separada de Supabase, para evitar modificar la información de los usuarios.

| Herramienta | Qué verifica | Resultado | Evidencia |
| --- | --- | --- | --- |
| Vitest y Testing Library | Componentes y comportamiento del frontend. | **186 pruebas aprobadas** en 39 archivos. | [Frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47563631138/job/145810346845) |
| Pytest (sin PostgreSQL) | Reglas de negocio y respuestas de la API. | **403 aprobadas**, 10 omitidas, 76 subpruebas aprobadas y 3 advertencias. | [Backend](https://github.com/brayan11-ga/Acadex/actions/runs/47563631138/job/145810346697) |
| Pytest (PostgreSQL aislado) | Integración de la API, persistencia y migraciones. | **2 pruebas de API y 8 de integración aprobadas**, 20 subpruebas de integración; 3 advertencias en cada ejecución. | [PostgreSQL](https://github.com/brayan11-ga/Acadex/actions/runs/47563631138/job/145810346842) |
| Oxlint 1.83.0 | Análisis estático del frontend. | **0 errores y 0 advertencias.** | [Frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47563631138/job/145810346845) |
| TypeScript y Vite | Tipado y construcción de la aplicación. | Compilación correcta. | [Frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47563631138/job/145810346845) |
| Pruebas de CD y Smoke | Comportamiento de los scripts con proveedores simulados. | **22 pruebas aprobadas.** | [Contratos](https://github.com/brayan11-ga/Acadex/actions/runs/47563631138/job/145810346779) |
| actionlint 1.7.12 | Configuración de los workflows. | Sin errores que impidan la ejecución. | [Contratos](https://github.com/brayan11-ga/Acadex/actions/runs/47563631138/job/145810346779) |

**Resultado de CI:** 4 de 4 trabajos aprobados. Los mismos resultados se registraron al integrar [#196](https://github.com/brayan11-ga/Acadex/actions/runs/47548083551).

Una prueba omitida no equivale a una prueba fallida ni aprobada. Las subpruebas se cuentan por separado para no duplicar resultados. Consulta la [guía de calidad y pruebas](../calidad-y-pruebas.md) para ejecutar estas comprobaciones.

### Resultados por área

| Área | Resultado de las comprobaciones |
| --- | --- |
| Cuenta y sesión | Las pruebas aprobaron. En el corte anterior también se comprobó la recuperación con Mailpit y el rechazo de enlaces usados o vencidos. |
| Tareas y grupos | Las suites aprobaron, incluida la transferencia de liderazgo incorporada en [#195](https://github.com/brayan11-ga/Acadex/pull/195). Falta probar dos transferencias simultáneas contra PostgreSQL y el recorrido en producción. |
| Permisos y archivos | Se comprobaron los roles de visitante, miembro y administrador en el corte #184. Se corrigieron las URL de administración en [#194](https://github.com/brayan11-ga/Acadex/pull/194). Falta completar las pruebas de aislamiento y análisis de archivos maliciosos. |
| Datos y continuidad | Alembic llegó a la revisión `20261120_01` en una base vacía y mantuvo esa revisión al ejecutar nuevamente el proceso. Falta comparar los registros y archivos de producción y verificar los escenarios pendientes del cronómetro. |
| Usabilidad y compatibilidad | Se integraron mejoras del [tema claro](../../frontend/docs/tema-claro/pendientes.md). Faltan ajustes visuales y pruebas en todos los dispositivos y navegadores acordados. |
| Rendimiento y mantenimiento | El análisis estático y la compilación aprobaron. Falta medir la cobertura y los tiempos de respuesta de esta entrega. |
| Acadex Mobile | Queda pendiente registrar las pruebas en Android y Expo web. Si Turnstile está habilitado en la API, el cliente móvil actual requiere adaptación para iniciar sesión o registrarse. [Compatibilidad con Turnstile](../turnstile.md#activación-en-producción). |

Los resultados de los requisitos individuales se encuentran en la [matriz de cumplimiento](matriz-cumplimiento.md#evidencias-de-verificación).

## 4. Métricas de calidad

Las métricas permiten comparar el comportamiento de Acadex con los objetivos del [plan de calidad](plan-aseguramiento-calidad.md#7-métricas-de-calidad).

La tabla distingue tres situaciones: **cumple** cuando las pruebas demuestran que se alcanzó el objetivo, **no cumple** cuando una medición válida demuestra lo contrario y **pendiente de verificación** cuando falta información o una prueba de la versión actual. Si no se tienen los datos necesarios para calcular un porcentaje, se indica expresamente.

### Indicadores y evaluación

| Indicador | Objetivo del plan | Resultado disponible | Estado de la entrega |
| --- | --- | --- | --- |
| Cobertura de código | Al menos 60 % por módulo crítico y capa. | v0.1.0: 78,38 % global en backend y 51,72 % en frontend. | Pendiente de nueva medición. |
| AC-01 · Flujos críticos | 100 % de casos críticos aprobados, sin omisiones. | CI aprobada; Smoke anterior con 9 de 11 casos aprobados. | Pendiente de completar los flujos. |
| AC-02 · Estabilidad HTTP | Menos del 1 % de errores inesperados en las primeras 2 horas. | No hay un registro completo de solicitudes y errores de ese periodo. | No calculable. |
| AC-03 · Rendimiento | Menos de 2 s para crear una tarea, unirse a un grupo y subir un archivo (por separado). | v0.1.0: 339 ms y 274 ms en las primeras dos operaciones. | Pendiente de medir la versión actual. |
| AC-04 · Disponibilidad | Al menos 99 % en las primeras 2 horas. | Comprobaciones anteriores con respuesta HTTP 200. | Pendiente de medir el periodo completo. |
| AC-05 · Integridad y versión | Web y API de la misma revisión, esquema correcto y datos y archivos consistentes. | Migraciones aprobadas en laboratorio. | Pendiente de verificar en producción. |
| RPO · Punto de recuperación | Máximo 24 h. | Respaldos diarios documentados. | Pendiente de comprobar ante una interrupción. |
| RTO · Tiempo de recuperación | Máximo 4 h. | Restauración local de v0.1.0 en 7 min 9 s. | Prueba parcial; falta recuperar el servicio completo. |

Los criterios AC-01 a AC-05 son los criterios de aceptación establecidos en el [plan de implantación](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre).

### Indicadores de ejecución de pruebas

| Indicador | Cálculo | Resultado |
| --- | --- | ---: |
| Trabajos de CI aprobados | 4 / 4 × 100 | 100 % |
| Pruebas Vitest aprobadas | 186 / 186 × 100 | 100 % |
| Pruebas Pytest sin PostgreSQL aprobadas sobre las registradas | 403 / 413 × 100 | 97,58 % |
| Pruebas Pytest sin PostgreSQL omitidas | 10 / 413 × 100 | 2,42 % |
| Smoke del corte #184: casos aprobados | 9 / 11 × 100 | 81,82 % |
| Smoke del corte #184: casos omitidos | 2 / 11 × 100 | 18,18 % |

La tasa de aprobación indica cuántas pruebas registradas pasaron. La cobertura, en cambio, indica cuánto código se ejecutó durante las pruebas. Ninguna de las dos equivale al porcentaje de requisitos cumplidos.

### Cobertura por módulo

La cobertura de líneas mide qué porcentaje de las líneas ejecutables fue recorrido por las pruebas. La cobertura de ramas mide qué alternativas de las decisiones del código fueron ejecutadas.

La última medición disponible corresponde a v0.1.0 y se realizó con Coverage.py en el backend y V8 de Vitest en el frontend.

| Módulo o medida | Backend | Frontend |
| --- | ---: | ---: |
| Cobertura global de líneas | 78,38 % | 51,72 % |
| Cobertura global de ramas | 64,70 % | 48,49 % |
| Cuenta, sesión y permisos | 81,08 % | 53,76 % |
| Tareas y adjuntos | 73,32 % | 58,06 % |
| Grupos y asignaciones | 80,62 % | 28,52 % |
| Cronómetro | 93,85 % | 44,66 % |
| Estadísticas y prioridad | 58,00 % | 0,00 % |

Las últimas cinco filas corresponden a cobertura de líneas. El objetivo del 60 % se aplica a cada módulo crítico, no al promedio de toda la aplicación. En esta medición, estadísticas y prioridad del backend y los cinco módulos del frontend quedaron por debajo del objetivo.

**Siguiente paso:** repetir la medición con el código actual y comparar los resultados por módulo. [Informe y procedimiento de cobertura](../cobertura-v0.1.0.md) · [Issue #36](https://github.com/brayan11-ga/Acadex/issues/36).

### Rendimiento por operación

El tiempo de respuesta indica cuánto tarda una operación en completarse. El objetivo de Acadex es que las tres operaciones de AC-03 tarden menos de 2 segundos. Las siguientes mediciones se realizaron en v0.1.0.

| Operación | Tiempo | Resultado de la medición |
| --- | ---: | --- |
| Crear tarea sin adjunto | 339 ms | Cumplió en la muestra registrada. |
| Unirse a un grupo | 274 ms | Cumplió en la muestra registrada. |
| Crear tarea con PDF | 6,90 s; 16,25 s; 18,27 s (media: 13,81 s) | La operación conjunta superó los 2 s. |
| Subir un archivo por separado | Sin medición | Pendiente. |

Para conocer la causa de la demora al crear una tarea con PDF, se deben medir la creación y la subida por separado. Registrar el tamaño del archivo, la cantidad de usuarios, el entorno y la cantidad de solicitudes.

Locust permite simular varios usuarios y medir los tiempos de respuesta bajo carga. El laboratorio usa como referencia un p95 inferior a 2 s (el 95 % de las respuestas debe quedar por debajo de ese tiempo) y una tasa de fallos inferior al 1 %. Estos objetivos del laboratorio no sustituyen las mediciones de producción.

[Guía de Locust](../rendimiento.md) · [RNF-012](../RNF/RNF-012.md) · [Mediciones de implantación](../plan-implantacion.md#resultados-de-aceptación) · [Issue #131](https://github.com/brayan11-ga/Acadex/issues/131).

### Estabilidad y disponibilidad

**Estabilidad HTTP (AC-02).** Se calcula dividiendo los errores inesperados (5xx y 4xx confirmados) entre todas las solicitudes y multiplicando por 100. Un 401 esperado al probar una ruta protegida no constituye un defecto. El registro anterior de Render contiene 587 solicitudes de cuatro horas, incluido el mantenimiento; no permite calcular la tasa correspondiente a las dos primeras horas de servicio.

**Disponibilidad (AC-04).** Se calcula dividiendo el tiempo que cada servicio estuvo disponible entre el tiempo total observado y multiplicando por 100. Para cumplir el 99 % en dos horas, la interrupción no debe superar 72 segundos. Las comprobaciones anteriores cada cinco minutos no permiten medir una interrupción tan corta con suficiente precisión.

UptimeRobot comprueba la web y la API; Render registra las solicitudes y errores del backend. Para la aceptación se necesita registrar T0 (hora de reapertura), el periodo de dos horas y comprobaciones con un intervalo adecuado, según el plan.

[Monitoreo](../despliegue-nube.md#monitoreo) · [Medición de errores HTTP](../despliegue-nube.md#medición-de-errores-http).

### Recuperación

| Indicador | Qué significa | Resultado |
| --- | --- | --- |
| RPO (24 h) | Antigüedad máxima aceptable de los datos que se podrían recuperar después de una interrupción. | Respaldos diarios documentados. Falta comprobar la antigüedad real del respaldo recuperable ante un incidente. |
| RTO (4 h) | Tiempo máximo previsto para restablecer el servicio. | Ensayo local de v0.1.0: 7 min 9 s con el respaldo ya descargado. |

El ensayo de restauración demostró que se podían recuperar los datos en una base local. No incluyó la descarga desde Cloudflare R2 ni la reapertura del servicio público. Por eso el tiempo medido no representa el RTO completo.

[Ensayo de restauración](../respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2).

### Indicadores de seguimiento del ciclo

El plan también propone medir los defectos y el trabajo necesario para corregirlos.

| Indicador | Cómo se calcula | Resultado |
| --- | --- | --- |
| Defectos por cada 100 casos | Defectos confirmados / casos distintos ejecutados × 100 | Falta relacionar los casos de prueba con sus defectos. |
| Correcciones verificadas | Correcciones verificadas / correcciones registradas × 100 | Falta consolidar el registro de correcciones de la entrega. |
| Severidad de defectos | Cantidad de defectos S1, S2, S3 y S4 | Falta clasificar los defectos de forma completa. |
| Retrabajo | Horas de corrección y nuevas pruebas / horas efectivas del equipo × 100 | Faltan registros de horas. |
| Frecuencia de fallos y tiempo medio de recuperación | Incidentes por periodo y promedio de tiempo hasta restablecer el servicio | Faltan registros suficientes de incidentes. |

No se dispone de los datos necesarios para calcular estos indicadores. Las issues cerradas y el porcentaje de avance del tablero no representan la cantidad de defectos corregidos.

## 5. Verificación en producción

Las pruebas de humo (Smoke Testing) comprueban que las funciones esenciales del sistema respondan después de una publicación. El procedimiento incluye la portada, los recursos del frontend, las rutas de salud, CORS y las consultas autenticadas del perfil y las tareas.

| Fecha y revisión | Comprobación | Resultado |
| --- | --- | --- |
| 4 de diciembre · `7b402a5` | Smoke después del despliegue coordinado. | 9 aprobadas y 2 fallidas. El perfil y las tareas respondieron HTTP 401. [Registro](https://github.com/brayan11-ga/Acadex/issues/162#issuecomment-7429822605). |
| 4 de diciembre · `7b402a5` | Repetición con un JWT de ensayo. | El operador informó que todas las comprobaciones pasaron. No se revisó el reporte local de forma independiente. [Registro](https://github.com/brayan11-ga/Acadex/issues/162#issuecomment-7429926467). |
| 5 de diciembre · 08:19 COL · corte #184 | Smoke de lectura. | 9 aprobadas, 0 fallidas y 2 omitidas por falta de JWT autorizado. Portada, recursos, mantenimiento, CORS y sondas GET/HEAD aprobados. |
| Corte #184 | Comparación del frontend y la API. | Los archivos de Pages coincidieron con el artefacto de publicación y OpenAPI coincidió con el código integrado. Falta confirmar el commit exacto del backend. |
| 5 de diciembre · 08:46 COL | Recuperación de contraseña con Gmail SMTP. | El operador confirmó que funcionó. Falta completar el registro de la cuenta autorizada, los tiempos y el commit de la API. [Registro #166](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393). |

Estas pruebas corresponden a publicaciones anteriores. Para el código integrado en #196 y conservado en #198, todavía se necesitan los IDs de despliegue, un Smoke de la revisión y el registro de las dos horas de observación.

En la fecha del informe, los despliegues habituales se realizaban mediante Render y Cloudflare Pages desde `main`. La entrega coordinada quedaba disponible para intervenciones especiales. Consulta el [informe de retiro de producción](../retiro-produccion.md) para conocer el estado desde el 9 de diciembre de 2026. [Procedimiento histórico de Smoke](../smoke-aceptacion.md#ejecutar-en-producción) · [Versionamiento](../versionamiento.md) · [Seguimiento de implantación #162](https://github.com/brayan11-ga/Acadex/issues/162)

## 6. Gestión de defectos

Los defectos se registran en GitHub Issues. Cada registro debe explicar el problema, sus pasos de reproducción, el resultado esperado, el resultado obtenido y la corrección. El [plan de calidad](plan-aseguramiento-calidad.md#8-gestión-de-defectos) establece cuatro niveles de severidad: crítico (S1), mayor (S2), menor (S3) y trivial (S4).

### Correcciones verificadas en el corte anterior

| Cambio | Qué se comprobó | Evidencia |
| --- | --- | --- |
| Retrasos y vencimientos | Conteos correctos por categoría, valores en cero y separación de datos entre cuentas. | [#121](https://github.com/brayan11-ga/Acadex/issues/121#issuecomment-7439195420) |
| Aviso de dificultad | Respeta la preferencia del usuario y requiere tres tareas medidas; solicitudes simultáneas generan un solo aviso. | [#122](https://github.com/brayan11-ga/Acadex/issues/122#issuecomment-7439196392) |
| Dificultad real | Valores de 1 a 5, incluidos los límites. Prioridad y estadísticas usan el historial. | [#123](https://github.com/brayan11-ga/Acadex/issues/123#issuecomment-7439197905) |
| Prioridad y desempates | Cinco tramos, ajuste desde tres tareas medidas y orden por fecha y dificultad. | [#137](https://github.com/brayan11-ga/Acadex/issues/137#issuecomment-7439197184) |
| Administración y código de grupo | Restricción por rol en web y API; copia del código real del grupo. | [#177](https://github.com/brayan11-ga/Acadex/issues/177#issuecomment-7439198534) |

También se corrigió la ruta de notificaciones y se añadió la opción de solicitar un nuevo enlace de recuperación cuando el anterior ya no es válido. [Pruebas de cuenta y navegación](matriz-cumplimiento.md#cuenta-notificaciones-y-navegación).

### Cambios posteriores a #184

| Problema o mejora | Solución y comprobación | Evidencia |
| --- | --- | --- |
| Panel administrativo: el navegador bloqueaba peticiones HTTP desde una página HTTPS. | Se ajustaron las URL de los listados y se añadieron pruebas de regresión. CI aprobada; falta registrar el recorrido en producción. | [#193](https://github.com/brayan11-ga/Acadex/pull/193) · [#194](https://github.com/brayan11-ga/Acadex/pull/194) |
| Control de visibilidad de contraseña inconsistente. | Componente reutilizable PasswordField. El PR registró 16 pruebas focalizadas y revisión visual en Edge a 390 y 856 px. | [#190](https://github.com/brayan11-ga/Acadex/pull/190) · [#191](https://github.com/brayan11-ga/Acadex/pull/191) |
| Transferencia de liderazgo. | Se agregó la función con validación de rol y pertenencia al grupo. La CI aprobó; falta verificar dos transferencias simultáneas en PostgreSQL. | [#89](https://github.com/brayan11-ga/Acadex/issues/89) · [#195](https://github.com/brayan11-ga/Acadex/pull/195) |
| Tema claro. | Se integraron cambios de diseño y pruebas del contexto de tema. Quedan pantallas y ajustes visuales pendientes. | [#192](https://github.com/brayan11-ga/Acadex/pull/192) |

La tabla incluye mejoras y correcciones; no todas son defectos. No se asigna una severidad que QA no haya registrado. Cerrar una issue no reemplaza la prueba que demuestra que el problema quedó resuelto.

## 7. Cumplimiento de requisitos

La [matriz de cumplimiento](matriz-cumplimiento.md) identifica los requisitos funcionales (RF) y no funcionales (RNF), su estado y las pruebas relacionadas.

En el corte del PR #184 se registraron 55 de 107 requisitos aplicables completos (51,40 %), 28 parciales, 11 pendientes y 13 pendientes de verificación. Para actualizar el resultado deben revisarse los requisitos afectados por las integraciones posteriores.

Este indicador es distinto del avance del [Product Backlog](../gestion/backlog-final.md): el backlog mide actividades del equipo, mientras que la matriz evalúa requisitos del sistema.

## 8. Evaluación de la entrega

La tabla de métricas de la sección 4 permite evaluar los cinco criterios de aceptación del plan. Estos son los pasos que faltan para completarlos.

| Criterio | Resultado | Qué falta |
| --- | --- | --- |
| AC-01 · Flujos críticos | Verificación parcial. | Completar y registrar todos los casos críticos con una sesión autorizada, sin omisiones. |
| AC-02 · Estabilidad HTTP | No calculable. | Registrar solicitudes totales y errores inesperados durante las dos horas. |
| AC-03 · Rendimiento | Pendiente de medición. | Medir por separado las tres operaciones de la versión actual. |
| AC-04 · Disponibilidad | Pendiente de medición. | Registrar el tiempo disponible durante las dos horas con un intervalo de comprobación adecuado. |
| AC-05 · Integridad y versión | Verificación parcial. | Confirmar los commits desplegados, la revisión de Alembic y la correspondencia entre registros y adjuntos. |

**Conclusión:** las pruebas automatizadas aprobaron y el código está integrado. Todavía no se dispone de todas las pruebas y mediciones necesarias para confirmar la aceptación operativa de la entrega. El líder del proyecto debe registrar la decisión junto con QA, según las [condiciones de liberación](plan-aseguramiento-calidad.md#decisión-de-liberación). La publicación y el cierre de la issue #162 no sustituyen esa decisión.

## 9. Limitaciones y acciones de mejora

| Actividad | Responsable según el plan | Seguimiento |
| --- | --- | --- |
| Medir nuevamente la cobertura de cada módulo crítico. | QA técnico | [#36](https://github.com/brayan11-ga/Acadex/issues/36) |
| Medir creación de tarea, ingreso a grupo y subida de archivo por separado. | QA técnico | [#131](https://github.com/brayan11-ga/Acadex/issues/131) |
| Completar el Smoke autenticado, las métricas de producción y la comprobación de datos y archivos. | QA funcional y técnico; líder del proyecto | [#162](https://github.com/brayan11-ga/Acadex/issues/162) |
| Comprobar el resumen individual y la interfaz de Estadísticas. | QA funcional | [#119](https://github.com/brayan11-ga/Acadex/issues/119) · [#120](https://github.com/brayan11-ga/Acadex/issues/120) |
| Completar el registro de recuperación y verificar los permisos pendientes. | QA funcional y técnico | [#166](https://github.com/brayan11-ga/Acadex/issues/166) · [#173](https://github.com/brayan11-ga/Acadex/issues/173) |
| Verificar transferencias simultáneas y las reglas de cada cronómetro. | QA técnico y funcional | [#89](https://github.com/brayan11-ga/Acadex/issues/89) · [#99](https://github.com/brayan11-ga/Acadex/issues/99) |
| Probar búsqueda por nombre y fecha. | QA funcional y técnico | [#170](https://github.com/brayan11-ga/Acadex/issues/170) |
| Ejecutar las pruebas de Android y Expo web con una API de ensayo compatible. | QA funcional y técnico | [Guía móvil](../../mobile/README.md#pruebas) · [Turnstile](../turnstile.md) |
| Consolidar los casos de prueba, defectos, severidades y horas de retrabajo. | QA funcional, QA técnico y líder del proyecto | [Seguimiento del ciclo](plan-aseguramiento-calidad.md#seguimiento-del-ciclo) |

Las issues #162, #166, #173, #89 y #99 figuran cerradas; se conservan como referencia del trabajo realizado, no como tareas abiertas. El equipo debe acordar el seguimiento de las verificaciones que aún faltan. No se establecen nuevas fechas o asignaciones en este informe.

---

**Documentación relacionada:** [Plan de calidad](plan-aseguramiento-calidad.md) · [Índice de calidad](README.md) · [Guía de pruebas](../calidad-y-pruebas.md) · [Plan de implantación](../plan-implantacion.md).
