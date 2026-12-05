# Informe final de verificación de calidad de Acadex

**Versión 0.2.0 · Web y API · 5 de diciembre de 2026**

Pasaron las cuatro comprobaciones de CI de la versión y las nueve comprobaciones públicas ejecutadas en producción. Dos lecturas protegidas quedaron sin probar. La aceptación operativa sigue pendiente de completar los recorridos autenticados, las mediciones de la ventana de observación y la conciliación de datos y adjuntos. [Versión integrada en #184](https://github.com/brayan11-ga/Acadex/pull/184) · [Matriz de cumplimiento](matriz-cumplimiento.md)

[Pruebas y análisis estático](#pruebas-y-análisis-estático) · [Producción](#comprobaciones-en-producción) · [Cobertura](#cobertura) · [Rendimiento](#rendimiento) · [Defectos resueltos](#defectos-resueltos) · [Pendientes](#pendientes)

## Pruebas y análisis estático

Los resultados corresponden a la ejecución de `main` del 5 de diciembre de 2026, después de integrar el PR #184. Las pruebas de Acadex Mobile se documentan por separado. [Ejecución de CI](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665) · [Pruebas de Acadex Mobile](../../mobile/README.md#pruebas)

| Comprobación | Resultado en v0.2.0 |
| --- | --- |
| Lint y compilación web | Oxlint 1.83.0 registró **0 errores y 0 advertencias**. TypeScript (`tsc -b`) y Vite completaron la compilación. [Log frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665/job/145686199373) |
| Pruebas web | Vitest aprobó **168 pruebas en 36 archivos**. [Log frontend](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665/job/145686199373) |
| Backend sin PostgreSQL | Pytest aprobó **385 pruebas y 75 subpruebas**. La suite registró 10 omisiones y 3 advertencias. [Log backend](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665/job/145686199293) |
| Backend con PostgreSQL aislado | PostgreSQL desechable. Pasaron **2 pruebas de API, 8 de integración y 20 subpruebas**. El comando de Pre-Deploy llevó una base vacía a Alembic `20261120_01` y verificó la misma revisión al ejecutarse sobre la base migrada. [Log PostgreSQL](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665/job/145686199310) |
| Contratos y workflows | Pasaron **22 pruebas** de CD y Smoke con proveedores simulados. actionlint 1.7.12 aprobó los workflows de CI, CD y Release Please. [Log de verificación](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665/job/145686199072) |

La suite web focalizada aprobó 26 pruebas en aislamiento. La verificación administrativa cubrió visitante, miembro y administrador en la web y en los listados de la API. Mailpit permitió comprobar la recepción del enlace y el acceso con la contraseña nueva, además del rechazo de enlaces vencidos o reutilizados. Las suites de recuperación y correo aprobaron 10 pruebas y 2 subpruebas en un contenedor sin red. [Pruebas funcionales de la versión](matriz-cumplimiento.md#evidencias-de-verificación) · [Verificación de roles #177](https://github.com/brayan11-ga/Acadex/issues/177#issuecomment-7439198534)

## Comprobaciones en producción

| Comprobación | Resultado registrado |
| --- | --- |
| Smoke del 5 de diciembre, 08:19 COL | **9 aprobadas, 0 fallidas y 2 omitidas**. Pages informó estado operativo. Pasaron la portada, los activos web, la página de mantenimiento y el preflight CORS. Ambas sondas de salud respondieron HTTP 200 a GET y HEAD. Las lecturas de perfil y tareas se omitieron por falta de un JWT de ensayo autorizado. |
| Archivos web y contrato de la API | HTML, JS y CSS de Pages coincidieron con el artefacto de publicación. El OpenAPI de Render coincidió con el del código integrado. Las rutas protegidas respondieron 401 sin sesión. La revisión exacta del backend sigue pendiente de confirmar. |
| Recuperación de contraseña, 08:46 COL | El responsable de la prueba confirmó la recuperación en producción con Gmail SMTP. Falta registrar la autorización de la cuenta y el correo de ensayo, los tiempos por paso y la revisión del backend que atendió la prueba. |

[Registro de la versión](matriz-cumplimiento.md#evidencias-de-verificación) · [Procedimiento de Smoke](../smoke-aceptacion.md#ejecutar-en-producción) · [Correo en producción](../despliegue-nube.md#correo-de-recuperación-en-producción)

## Cobertura

El objetivo es **al menos 60 % de líneas ejecutables por módulo crítico**. Las cifras disponibles proceden de la medición de **v0.1.0** con Coverage.py y el proveedor V8 de Vitest. La CI de v0.2.0 registra resultados de pruebas. Falta medir la cobertura de esa versión por módulo. [Medición y método por módulo](../cobertura-v0.1.0.md) · [Seguimiento #36](https://github.com/brayan11-ga/Acadex/issues/36)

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

## Rendimiento

El criterio AC-03 y RNF-012 exigen **menos de 2 s por operación** para crear una tarea, unirse a un grupo y subir un archivo. Los tiempos disponibles son de **v0.1.0**. [RNF-012](../RNF/RNF-012.md) · [Resultados de implantación](../plan-implantacion.md#resultados-de-aceptación)

| Operación | Resultado histórico | Alcance de la medición |
| --- | ---: | --- |
| Crear tarea sin adjunto | 339 ms | Cumplió en la muestra registrada. |
| Unirse a un grupo | 274 ms | Cumplió en la muestra registrada. |
| Crear tarea con PDF | 6,90 s, 16,25 s y 18,27 s. Media de 13,81 s. | Midió creación y subida juntas. |
| Subir un archivo por separado | Sin medición registrada | Falta medir esta operación con tamaño de archivo, carga y muestra definidos. |

Queda medir las operaciones por separado en v0.2.0. La guía de Locust describe los perfiles y umbrales provisionales del laboratorio. Los tiempos de la tabla corresponden a las operaciones observadas durante la implantación anterior. [Pruebas con Locust](../rendimiento.md) · [Seguimiento de latencia #131](https://github.com/brayan11-ga/Acadex/issues/131)

El ensayo de restauración local registrado para v0.1.0 tardó aproximadamente 7 min 9 s con el paquete ya descargado. Quedaron fuera la descarga desde R2 y la recuperación del servicio público. [Ensayo de restauración](../respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2)

## Defectos resueltos

| Actividad completada | Comprobación de cierre |
| --- | --- |
| Retrasos y vencimientos | Conteos por categoría con datos conocidos, ceros e aislamiento entre cuentas. [#121](https://github.com/brayan11-ga/Acadex/issues/121#issuecomment-7439195420) |
| Aviso de dificultad | Preferencia de notificaciones y mínimo de tres tareas medidas. La prueba concurrente dejó un solo aviso. [#122](https://github.com/brayan11-ga/Acadex/issues/122#issuecomment-7439196392) |
| Cálculo de dificultad real | Escala de 1 a 5 y pruebas en los límites. Prioridad y estadísticas usan la dificultad guardada en el historial. [#123](https://github.com/brayan11-ga/Acadex/issues/123#issuecomment-7439197905) |
| Prioridad y desempates | Cinco tramos, ajustes desde tres tareas medidas y desempate por fecha de entrega y dificultad. [#137](https://github.com/brayan11-ga/Acadex/issues/137#issuecomment-7439197184) |
| Administración y código del grupo | Restricción por rol en web y API. La regresión de copia comprobó el código real de la tarjeta. [#177](https://github.com/brayan11-ga/Acadex/issues/177#issuecomment-7439198534) |

La versión también corrige la ruta de notificaciones y permite solicitar otro enlace de recuperación desde el mensaje de enlace vencido, inválido o usado. El cambio de proveedor de correo se confirmó en producción y #166 conserva sus propios criterios de cierre. [Comportamiento y pruebas](matriz-cumplimiento.md#cuenta-notificaciones-y-navegación) · [Criterios de #166](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393)

## Pendientes

### Aceptación de la versión

| Criterio | Verificación pendiente |
| --- | --- |
| AC-01 · Flujos críticos | Completar perfil y tareas con sesión autorizada y documentar el recorrido completo de los flujos críticos. |
| AC-02 · Estabilidad HTTP | Obtener solicitudes totales, 5xx y 4xx inesperados de las dos horas desde T0. La evidencia histórica de v0.1.0 agrupa 587 solicitudes de cuatro horas que incluyen mantenimiento. |
| AC-03 · Rendimiento | Medir creación de tarea, ingreso a grupo y subida de archivo individualmente en la versión actual. |
| AC-04 · Disponibilidad | Completar las dos horas desde T0 con resolución suficiente para evaluar el objetivo del 99 %. Las sondas puntuales de v0.2.0 y el intervalo histórico de cinco minutos no cubren ese criterio. |
| AC-05 · Integridad y versión | Identificar la revisión exacta del backend desplegado y conciliar registros y adjuntos después de la reapertura. |

[Condiciones de aceptación](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre) · [Seguimiento de la entrega #162](https://github.com/brayan11-ga/Acadex/issues/162)

### Producto y regresiones

| Seguimiento | Motivo por el que sigue abierto |
| --- | --- |
| Resumen individual | Las pruebas cubren por separado API e interfaz. Falta recorrer el resumen con sesión iniciada y confirmar el criterio del tercer widget. [#119](https://github.com/brayan11-ga/Acadex/issues/119#issuecomment-7439193425) |
| Tipos de Estadísticas | Compilación y tipos pasan. Falta comprobar si la corrección histórica conservó la presentación y el comportamiento previos. [#120](https://github.com/brayan11-ga/Acadex/issues/120#issuecomment-7439194410) |
| Correo de recuperación | La prueba en producción fue satisfactoria. Falta el registro operativo de la cuenta autorizada, los tiempos y la revisión del backend. [#166](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393) |
| Búsqueda y cronómetro | La búsqueda por nombre y fecha y su medición siguen pendientes. Falta comprobar pausa automática, persistencia y recuperación sin duplicar tiempo según las reglas de cada cronómetro. [Búsqueda #170](https://github.com/brayan11-ga/Acadex/issues/170) · [Cronómetro #99](https://github.com/brayan11-ga/Acadex/issues/99) |
| Cobertura por módulo y latencia | Quedan por reunir la cobertura de la versión actual y las mediciones separadas de las operaciones de AC-03. [Cobertura #36](https://github.com/brayan11-ga/Acadex/issues/36) · [PDF y subida #131](https://github.com/brayan11-ga/Acadex/issues/131) |

El [Product Backlog](../gestion/backlog-final.md#pendientes-por-módulo) reúne el resto del trabajo por módulo. El [plan de calidad](plan-aseguramiento-calidad.md#decisión-de-liberación) define cómo registrar la decisión de aceptación.
