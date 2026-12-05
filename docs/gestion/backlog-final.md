# 📋 Backlog de Acadex

El corte de Acadex Web y API reúne **93 actividades**, con **66 en Done y 27 en otros estados**. Se cuentan issues únicas y los PR sirven como evidencia. [Tablero de Acadex](https://github.com/users/brayan11-ga/projects/2/views/7)

[Avance del proyecto](#avance-del-proyecto) · [Entregas principales](#entregas-principales) · [Issues completadas](#issues-completadas) · [Pendientes por módulo](#pendientes-por-módulo) · [Estado en producción](#estado-en-producción)

---

## Avance del proyecto

![Avance de Acadex Web y API al 5 de diciembre de 2026. Actividades en Done 70,97 %, requisitos funcionales completos 64,38 % y requisitos no funcionales completos 23,53 %.](assets/avance.svg)

El **70,97 %** mide el estado Done observado en Projects el 5 de diciembre de 2026, después de consolidar las tres fases.

| Estado del tablero | Actividades |
| --- | ---: |
| Done | 66 |
| In review / QA | 2 |
| In progress | 4 |
| Sprint Backlog / todo | 5 |
| Product Backlog | 16 |
| **Total** | **93** |

El **64,38 %** mide los requisitos funcionales completos y el **23,53 %** los no funcionales. En total, main acredita **55 de 107 (51,40 %)**. [Matriz actualizada](../calidad/matriz-cumplimiento.md) · [PR #184](https://github.com/brayan11-ga/Acadex/pull/184)

| Catálogo | Completos | Parciales | Pendientes | Por verificar | Aplicables |
| --- | ---: | ---: | ---: | ---: | ---: |
| Funcional | 47 | 17 | 9 | 0 | 73 |
| No funcional | 8 | 11 | 2 | 13 | 34 |
| **Total** | 55 | 28 | 11 | 13 | 107 |

RF-033 y RNF-025 quedaron cubiertos por RF-032 y RNF-023. RNF-003 salió del alcance al retirar el acceso con Google. RF-035 quedó para una versión futura. [Actualización del catálogo](https://github.com/brayan11-ga/Acadex/pull/164)

---

## Entregas principales

![Hitos de Acadex en 2026, desde el inicio del repositorio en mayo hasta la integración del PR #184 y la confirmación de recuperación en diciembre.](assets/hitos.svg)

| Módulo | Qué quedó integrado |
| --- | --- |
| Cuenta y sesión | Registro por correo, inicio de sesión con JWT, bloqueo de cuenta y edición de datos básicos del perfil. [Integración de autenticación](https://github.com/brayan11-ga/Acadex/pull/17) · [Controles de seguridad](https://github.com/brayan11-ga/Acadex/pull/38) |
| Tareas y seguimiento | Alta, edición, calendario, cronómetro y priorización. Se corrigieron vencimientos anticipados, validaciones y orden de tareas. [Integración de tareas y seguimiento](https://github.com/brayan11-ga/Acadex/pull/151) · [Correcciones de fechas y formularios](https://github.com/brayan11-ga/Acadex/pull/157) |
| Grupos y estadísticas | Creación de grupos, asignaciones, seguimiento individual y reapertura de tareas grupales. El selector Individual/Grupal pasó pruebas con cero, uno y varios grupos. El PR #184 acredita RNF-028. RF-075 conserva el seguimiento de las métricas grupales por categoría. [Módulo de grupos](https://github.com/brayan11-ga/Acadex/pull/93) · [Verificación del selector](https://github.com/brayan11-ga/Acadex/issues/124) |
| Web adaptable | La navegación y los formularios web conservan su alcance responsive. [Adaptación web](https://github.com/brayan11-ga/Acadex/pull/108) |
| Calidad y entrega | CI comprueba frontend, backend, PostgreSQL aislado y contratos de CD. El equipo incorporó Smoke, Locust, publicación coordinada y restauración en aislamiento. [CI de main](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665) · [Pruebas del proyecto](../calidad-y-pruebas.md) · [Respaldo y restauración](../respaldo-y-restauracion.md) |

---

## Issues completadas

GitHub registra estas issues como completadas y Projects las muestra en `Done`. Los comentarios documentan los criterios verificados con CI y datos sintéticos del árbol integrado.

| Issue | Evidencia |
| --- | --- |
| [Retrasos y vencimientos · #121](https://github.com/brayan11-ga/Acadex/issues/121) | Ambos conteos coinciden con los datos conocidos. Ceros, tareas sin tiempo, reaperturas y aislamiento verificados. [Registro de verificación](https://github.com/brayan11-ga/Acadex/issues/121#issuecomment-7439195420) |
| [Aviso de dificultad · #122](https://github.com/brayan11-ga/Acadex/issues/122) | Se genera desde tres tareas medidas con la preferencia activa, incluye categoría y diferencia y evita duplicados, también con concurrencia. [Registro de verificación](https://github.com/brayan11-ga/Acadex/issues/122#issuecomment-7439196392) |
| [Dificultad real · #123](https://github.com/brayan11-ga/Acadex/issues/123) | Escala de 1 a 5, cuatro escalones y ausencia de tiempo probados. Prioridad y estadísticas comparten el resultado del historial. [Registro de verificación](https://github.com/brayan11-ga/Acadex/issues/123#issuecomment-7439197905) |
| [Prioridad y desempate · #137](https://github.com/brayan11-ga/Acadex/issues/137) | Cinco tramos, ajustes de los tres tipos desde el mínimo de historial y desempate por fecha y dificultad comprobados. [Registro de verificación](https://github.com/brayan11-ga/Acadex/issues/137#issuecomment-7439197184) |
| [Administración por rol y copia · #177](https://github.com/brayan11-ga/Acadex/issues/177) | Prueba sintética con visitante, miembro y administrador en menú, ruta y API. Listado de grupos e integrantes y copia del código real verificados. [Registro de verificación](https://github.com/brayan11-ga/Acadex/issues/177#issuecomment-7439198534) |

[Evidencias de la matriz](../calidad/matriz-cumplimiento.md#evidencias-de-verificación) · [CI de main](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665)

---

## Pendientes por módulo

El tablero conserva 27 actividades fuera de Done. Esta sección recoge el trabajo que todavía requiere evidencia, decisión o implementación. Las de mayor prioridad en el tablero son permisos de grupos, integridad de datos e implantación.

### Cuenta y administración

| Actividad | Trabajo pendiente |
| --- | --- |
| [Recuperación de contraseña · #166](https://github.com/brayan11-ga/Acadex/issues/166) | **In review / QA.** Flujo confirmado en producción el 5 de diciembre a las 08:46 COL. Para el cierre queda completar el registro de la cuenta de ensayo autorizada, los tiempos por paso y la revisión exacta del backend activo. [Evidencia de correo](../despliegue-nube.md#evidencia-para-el-cierre-de-166) · [Registro de verificación](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393) |
| [Foto de perfil · #168](https://github.com/brayan11-ga/Acadex/issues/168) | **Desarrollo.** Conectar el cambio de foto y comprobar que se conserva después de recargar. |

### Tareas y calendario

| Actividad | Trabajo pendiente |
| --- | --- |
| [Acción sobre tareas vencidas · #136](https://github.com/brayan11-ga/Acadex/issues/136) | **Decisión de producto.** Definir qué puede hacer quien decide dejar sin terminar una tarea vencida. |
| [Formulario web en pantalla estrecha · #156](https://github.com/brayan11-ga/Acadex/issues/156) | **Pruebas.** Comprobar el formulario web a un ancho estrecho. El líder reportó la prueba en claro y oscuro. Las regresiones de fechas, validación, PDF e IA simulada ya están registradas. |
| [Búsqueda por nombre y fecha · #170](https://github.com/brayan11-ga/Acadex/issues/170) | **Desarrollo.** Incorporar la búsqueda sobre el listado de tareas. |

### Cronómetro, prioridad y avisos

| Actividad | Trabajo pendiente |
| --- | --- |
| [Pausa automática y límites · #99](https://github.com/brayan11-ga/Acadex/issues/99) | **Desarrollo y pruebas.** Completar la pausa en los recorridos grupales y los límites de API. Probar segundo plano, pérdida de red y recuperación sin duplicar tiempo. |
| [Aviso de cambio de prioridad · #171](https://github.com/brayan11-ga/Acadex/issues/171) | **Desarrollo.** Emitir un aviso cuando cambie la tarea de mayor prioridad. |
| [Aviso de vencimiento próximo · #172](https://github.com/brayan11-ga/Acadex/issues/172) | **Desarrollo.** Incorporar el aviso antes de que venza la tarea. |

### Grupos y liderazgo

| Actividad | Trabajo pendiente |
| --- | --- |
| [Transferencia de liderazgo · #89](https://github.com/brayan11-ga/Acadex/issues/89) | **Desarrollo y pruebas.** Integrar el flujo y comprobar en PostgreSQL que dos transferencias simultáneas conservan un solo líder. |
| [Permisos por rol · #173](https://github.com/brayan11-ga/Acadex/issues/173) | **Decisión y pruebas.** Acordar qué puede hacer un administrador ajeno al grupo y comprobar la matriz de roles. El líder ya reportó el acceso manual a grupos. |
| [Tareas desde el panel de líder · #176](https://github.com/brayan11-ga/Acadex/issues/176) | **Desarrollo.** Conectar creación, asignación y consulta de tareas desde el panel. |

### Estadísticas individuales

| Actividad | Trabajo pendiente |
| --- | --- |
| [Tendencia por categoría · #61](https://github.com/brayan11-ga/Acadex/issues/61) | La meta, las barras de rendimiento, la línea y la recomendación están acreditadas. La recomendación se muestra en la tabla y el aviso se genera al completar la tarea. El criterio original de la tarjeta que dispara el aviso y el ensayo visual con los datos SQL previstos quedan por acreditar. |
| [Resumen individual · #119](https://github.com/brayan11-ga/Acadex/issues/119) | **In progress.** La API autenticada y la representación web tienen evidencia por separado. Queda verificar el recorrido autenticado completo y confirmar si el cumplimiento dentro de la tabla satisface el tercer widget del criterio original. [Registro de verificación](https://github.com/brayan11-ga/Acadex/issues/119#issuecomment-7439193425) |
| [Tipos del frontend · #120](https://github.com/brayan11-ga/Acadex/issues/120) | **In review / QA.** Lint, TypeScript y build aprobados. Queda acreditar que la corrección histórica preservó la presentación y el comportamiento previos de Estadísticas. [Registro de verificación](https://github.com/brayan11-ga/Acadex/issues/120#issuecomment-7439194410) |

### Estadísticas grupales y detalle

| Actividad | Trabajo pendiente |
| --- | --- |
| [Autoría y tiempo en el detalle · #90](https://github.com/brayan11-ga/Acadex/issues/90) | **Desarrollo.** Mostrar quién subió cada archivo y reutilizar el dato de tiempo de #132. |
| [Tiempo trabajado por integrante · #132](https://github.com/brayan11-ga/Acadex/issues/132) | **Desarrollo.** Calcular y mostrar tiempo por integrante y tarea con aislamiento entre grupos. |
| [Dificultad promedio por categoría · #133](https://github.com/brayan11-ga/Acadex/issues/133) | **Desarrollo.** Agregar la dificultad real de tareas completadas y cubrir categorías sin historial. |
| [Métricas del panel de líder · #175](https://github.com/brayan11-ga/Acadex/issues/175) | **Desarrollo.** Completar las métricas grupales, incluido el promedio de tiempo por categoría. |

El selector deshabilita Grupal sin pertenencia y muestra «—» cuando la categoría individual carece de historial suficiente. Falta acreditar ese estado en las métricas grupales por categoría. [Escenarios de RF-075](https://github.com/brayan11-ga/Acadex/blob/bc615cb5a95a728bfcc0513e557b03224d7bf192/docs/RF/RF-075.md)

### Adjuntos, datos y rendimiento

| Actividad | Trabajo pendiente |
| --- | --- |
| [Latencia al crear tareas con PDF · #131](https://github.com/brayan11-ga/Acadex/issues/131) | **Pruebas y optimización.** Medir alta y subida por separado bajo carga equivalente. Los 13,81 s de media corresponden al ensayo histórico de la operación combinada. |
| [Borrado y conciliación · #174](https://github.com/brayan11-ga/Acadex/issues/174) | **Desarrollo y pruebas.** Conciliar filas y objetos privados al borrar, ensayar fallos de Storage y comprobar que no quedan adjuntos huérfanos. |
| [Validación de adjuntos · #178](https://github.com/brayan11-ga/Acadex/issues/178) | **Desarrollo y decisión.** Completar el análisis de archivos y acordar la unidad del límite. El código aplica 5 MiB y el catálogo indica 5 MB. |

### Interfaz web

| Actividad | Trabajo pendiente |
| --- | --- |
| [Botones de grupos · #88](https://github.com/brayan11-ga/Acadex/issues/88) | **Pruebas.** Los estilos están integrados. Falta recorrer las pantallas del módulo y comprobar consistencia y comportamiento. |
| [Tarjetas de tareas · #138](https://github.com/brayan11-ga/Acadex/issues/138) | **Decisión y pruebas.** Precisar si la tarjeta prioritaria del panel entra en el alcance. El líder reportó una revisión visual general. Falta acreditar lista y cuadrícula en ambos temas. |
| [Estilos y diálogos comunes · #139](https://github.com/brayan11-ga/Acadex/issues/139) | **Desarrollo.** Completar la unificación de estilos y reemplazar las confirmaciones nativas pendientes. |

### Calidad, integración e implantación

| Actividad | Trabajo pendiente |
| --- | --- |
| [Cobertura de módulos críticos · #36](https://github.com/brayan11-ga/Acadex/issues/36) | **Pruebas.** Volver a medir por módulo y contrastar el objetivo del 60 %. La medición de v0.1.0 quedó por debajo en estadísticas y prioridad del backend y en cinco módulos críticos del frontend. |
| [Sincronización de ramas · #148](https://github.com/brayan11-ga/Acadex/issues/148) | **Documentación.** El merge y la guía están integrados. Falta acreditar la aprobación previa que exige la actividad. |
| [Aceptación de v0.2.0 · #162](https://github.com/brayan11-ga/Acadex/issues/162) | El Smoke público posterior a #184 obtuvo 9 PASS, 0 FAIL y 2 SKIP. Siguen pendientes la aceptación autenticada y el alcance operativo original de observación, métricas y conciliación. |

---

## Estado en producción

El PR #184 se integró en main (`9b662d7`). Los cuatro trabajos de CI pasaron. Cloudflare Pages sirve el HTML y los activos cuyo SHA-256 coincide con el artefacto de ese commit. El OpenAPI de Render coincide con la candidata integrada. La revisión binaria exacta del backend no está expuesta por las sondas consultadas. `version.txt` declara `0.2.0`. [PR #184](https://github.com/brayan11-ga/Acadex/pull/184) · [CI de main](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665) · [Artefacto de Pages](https://31b0bd50.acadex-2r2.pages.dev) · [Evidencias](../calidad/matriz-cumplimiento.md#evidencias-de-verificación)

El Smoke público del 5 de diciembre a las 08:19 COL obtuvo **9 PASS, 0 FAIL y 2 SKIP**. Pages respondió `operational`. GET y HEAD en `/health/live` y `/health/ready` devolvieron HTTP 200. Las lecturas autenticadas de perfil y tareas se omitieron porque faltaba un JWT de ensayo autorizado. [Procedimiento Smoke](../smoke-aceptacion.md#ejecutar-en-producción)

El responsable confirmó la recuperación de contraseña con Gmail SMTP en producción el 5 de diciembre a las 08:46 COL. Queda completar la trazabilidad de #166. La aceptación operativa de dos horas, disponibilidad, métricas y conciliación sigue pendiente. [Recuperación #166](https://github.com/brayan11-ga/Acadex/issues/166) · [Aceptación de implantación #162](https://github.com/brayan11-ga/Acadex/issues/162)
