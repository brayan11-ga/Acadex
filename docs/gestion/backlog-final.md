# Product Backlog de Acadex

Este documento registra el avance, las entregas y los pendientes de Acadex Web y API al 5 de diciembre de 2026. Consulta el tablero para conocer el estado actualizado. [Tablero de Acadex](https://github.com/users/brayan11-ga/projects/2/views/7) · [Matriz de cumplimiento](../calidad/matriz-cumplimiento.md)

[Avance del Product Backlog](#avance-del-product-backlog) · [Entregas principales](#entregas-principales) · [Issues completadas](#issues-completadas) · [Pendientes por módulo](#pendientes-por-módulo) · [Estado en producción](#estado-en-producción)

## Avance del Product Backlog

Al 5 de diciembre de 2026 se completaron **66 de 93 actividades (70,97 %)**. El total reúne las issues de Web y API en GitHub Projects. Se consideran completadas las que figuran en `Done`.

![Product Backlog de Acadex. 66 de 93 actividades completadas, 70,97 %.](assets/avance.svg)

## Entregas principales

![Hitos de Acadex en 2026, desde el inicio del repositorio en mayo hasta la integración del PR #184 y la confirmación de recuperación en diciembre.](assets/hitos.svg)

| Módulo | Resultados del corte |
| --- | --- |
| Cuenta y sesión | Registro por correo, inicio de sesión con JWT, bloqueo de cuenta y edición de datos básicos del perfil. [Integración de autenticación](https://github.com/brayan11-ga/Acadex/pull/17) · [Controles de seguridad](https://github.com/brayan11-ga/Acadex/pull/38) |
| Tareas y seguimiento | Alta, edición, calendario, cronómetro y priorización. Se corrigieron vencimientos anticipados, validaciones y orden de tareas. [Integración de tareas y seguimiento](https://github.com/brayan11-ga/Acadex/pull/151) · [Correcciones de fechas y formularios](https://github.com/brayan11-ga/Acadex/pull/157) |
| Grupos y estadísticas | Creación de grupos, asignación y reapertura de tareas grupales. Estadísticas abre la vista Individual y permite cambiar a Grupal cuando el usuario pertenece a un grupo. [Módulo de grupos](https://github.com/brayan11-ga/Acadex/pull/93) · [Verificación del selector](https://github.com/brayan11-ga/Acadex/issues/124) |
| Web adaptable | La navegación y los formularios se adaptan a pantallas de distinto ancho. [Adaptación web](https://github.com/brayan11-ga/Acadex/pull/108) |
| Calidad y entrega | La integración continua comprueba la web, la API, PostgreSQL y los contratos de despliegue. Las guías describen las comprobaciones de publicación, las pruebas de carga y la restauración. [CI de main](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665) · [Pruebas del proyecto](../calidad-y-pruebas.md) · [Respaldo y restauración](../respaldo-y-restauracion.md) |

## Issues completadas

Estas actividades de la versión 0.2.0 estaban en `Done` al cierre del corte. Cada issue enlaza las pruebas que respaldan el cierre.

| Issue | Resultado |
| --- | --- |
| [Retrasos y vencimientos · #121](https://github.com/brayan11-ga/Acadex/issues/121) | Las estadísticas cuentan por categoría las tareas entregadas tarde y las vencidas sin completar. La tabla muestra cero cuando corresponde y usa los datos de la cuenta activa. [Pruebas y resultado](https://github.com/brayan11-ga/Acadex/issues/121#issuecomment-7439195420) |
| [Aviso de dificultad · #122](https://github.com/brayan11-ga/Acadex/issues/122) | El aviso requiere tres tareas con tiempo medido en la categoría y la preferencia de notificaciones activa. Indica la categoría y la diferencia de dificultad. Las consultas concurrentes también conservan un solo aviso. [Pruebas y resultado](https://github.com/brayan11-ga/Acadex/issues/122#issuecomment-7439196392) |
| [Dificultad real · #123](https://github.com/brayan11-ga/Acadex/issues/123) | Prioridad y estadísticas usan la misma dificultad real en la escala de 1 a 5. Las pruebas cubren los cuatro escalones y el caso sin tiempo medido. [Pruebas y resultado](https://github.com/brayan11-ga/Acadex/issues/123#issuecomment-7439197905) |
| [Prioridad y desempate · #137](https://github.com/brayan11-ga/Acadex/issues/137) | La prioridad se calcula en cinco tramos por plazo y empieza a ajustarse con tres tareas medidas. En caso de empate, se ordena por fecha de entrega y luego por dificultad. [Pruebas y resultado](https://github.com/brayan11-ga/Acadex/issues/137#issuecomment-7439197184) |
| [Administración por rol y copia · #177](https://github.com/brayan11-ga/Acadex/issues/177) | El menú, la ruta y la API restringen el acceso administrativo. Las pruebas cubren el acceso con tres roles y comprueban que el administrador pueda listar grupos e integrantes y copiar el código del grupo. [Pruebas y resultado](https://github.com/brayan11-ga/Acadex/issues/177#issuecomment-7439198534) |

[Evidencias de la matriz](../calidad/matriz-cumplimiento.md#evidencias-de-verificación) · [CI de main](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665)

## Pendientes por módulo

El tablero da mayor prioridad a los permisos de grupos, la integridad de los datos y la aceptación de la implantación.

### Cuenta y administración

| Actividad | Trabajo pendiente |
| --- | --- |
| [Recuperación de contraseña · #166](https://github.com/brayan11-ga/Acadex/issues/166) | Funciona en producción desde la prueba del 5 de diciembre a las 08:46 COL. Sigue en `In review / QA` hasta documentar la autorización de la cuenta de ensayo, los tiempos por paso y la revisión del backend que atendió la prueba. [Correo de recuperación](../despliegue-nube.md#correo-de-recuperación-en-producción) · [Pruebas y resultado](https://github.com/brayan11-ga/Acadex/issues/166#issuecomment-7439199393) |
| [Foto de perfil · #168](https://github.com/brayan11-ga/Acadex/issues/168) | Conectar el cambio de foto y comprobar que se conserva después de recargar. |

### Tareas y calendario

| Actividad | Trabajo pendiente |
| --- | --- |
| [Acción sobre tareas vencidas · #136](https://github.com/brayan11-ga/Acadex/issues/136) | Definir qué puede hacer quien decide dejar sin terminar una tarea vencida. |
| [Formulario web en pantalla estrecha · #156](https://github.com/brayan11-ga/Acadex/issues/156) | Comprobar el formulario web a un ancho estrecho. El líder probó los temas claro y oscuro. Ya existen pruebas de fechas, validación, PDF e IA simulada. |
| [Búsqueda por nombre y fecha · #170](https://github.com/brayan11-ga/Acadex/issues/170) | Buscar en el listado por nombre y fecha de entrega. Comprobar los resultados por usuario y medir el tiempo de respuesta. |

### Cronómetro, prioridad y avisos

| Actividad | Trabajo pendiente |
| --- | --- |
| [Pausa automática y límites · #99](https://github.com/brayan11-ga/Acadex/issues/99) | Completar la pausa automática del cronómetro grupal y validar los límites en la API. Probar cada cronómetro con sus propias reglas en segundo plano, sin red y al recuperar la conexión. Comprobar que el tiempo no se duplique. |
| [Aviso de cambio de prioridad · #171](https://github.com/brayan11-ga/Acadex/issues/171) | Emitir un aviso cuando cambie la tarea de mayor prioridad. |
| [Aviso de vencimiento próximo · #172](https://github.com/brayan11-ga/Acadex/issues/172) | Incorporar el aviso antes de que venza la tarea. |

### Grupos y liderazgo

| Actividad | Trabajo pendiente |
| --- | --- |
| [Transferencia de liderazgo · #89](https://github.com/brayan11-ga/Acadex/issues/89) | Integrar el flujo y comprobar en PostgreSQL que dos transferencias simultáneas conservan un solo líder. |
| [Permisos por rol · #173](https://github.com/brayan11-ga/Acadex/issues/173) | Acordar qué puede hacer un administrador ajeno al grupo y comprobar la matriz de roles. El líder ya reportó el acceso manual a grupos. |
| [Tareas desde el panel de líder · #176](https://github.com/brayan11-ga/Acadex/issues/176) | Conectar creación, asignación y consulta de tareas desde el panel. |

### Estadísticas individuales

| Actividad | Trabajo pendiente |
| --- | --- |
| [Tendencia por categoría · #61](https://github.com/brayan11-ga/Acadex/issues/61) | La vista muestra la meta, las barras de rendimiento, la línea de tendencia y la recomendación en la tabla. El aviso se genera al completar la tarea. Falta comprobar el criterio de la tarjeta que dispara el aviso y revisar la vista con los datos SQL previstos. |
| [Resumen individual · #119](https://github.com/brayan11-ga/Acadex/issues/119) | Las pruebas cubren la API autenticada y la interfaz por separado. Falta recorrer la pantalla con una sesión iniciada y confirmar si la tabla cubre el criterio del tercer widget. [Pruebas y resultado](https://github.com/brayan11-ga/Acadex/issues/119#issuecomment-7439193425) |
| [Tipos del frontend · #120](https://github.com/brayan11-ga/Acadex/issues/120) | Lint, TypeScript y compilación pasan. Falta comprobar si la corrección de tipos conservó la presentación y el comportamiento de Estadísticas. [Pruebas y resultado](https://github.com/brayan11-ga/Acadex/issues/120#issuecomment-7439194410) |

### Estadísticas grupales y detalle

| Actividad | Trabajo pendiente |
| --- | --- |
| [Autoría y tiempo en el detalle · #90](https://github.com/brayan11-ga/Acadex/issues/90) | Mostrar quién subió cada archivo y reutilizar el dato de tiempo de #132. |
| [Tiempo trabajado por integrante · #132](https://github.com/brayan11-ga/Acadex/issues/132) | Calcular y mostrar tiempo por integrante y tarea con aislamiento entre grupos. |
| [Dificultad promedio por categoría · #133](https://github.com/brayan11-ga/Acadex/issues/133) | Agregar la dificultad real de tareas completadas y cubrir categorías sin historial. |
| [Métricas del panel de líder · #175](https://github.com/brayan11-ga/Acadex/issues/175) | Completar las métricas grupales, incluido el promedio de tiempo por categoría. |

La vista Grupal se habilita cuando el usuario pertenece a un grupo. La vista Individual muestra «—» si una categoría tiene poco historial. Falta comprobar ese caso en las métricas grupales por categoría. [Escenarios de estadísticas](../RF/RF-075.md)

### Adjuntos, datos y rendimiento

| Actividad | Trabajo pendiente |
| --- | --- |
| [Latencia al crear tareas con PDF · #131](https://github.com/brayan11-ga/Acadex/issues/131) | Medir alta y subida por separado bajo carga equivalente. La operación combinada tardó 13,81 s de media en la medición anterior. |
| [Borrado y conciliación · #174](https://github.com/brayan11-ga/Acadex/issues/174) | Conciliar filas y objetos privados al borrar, ensayar fallos de Storage y comprobar que no quedan adjuntos huérfanos. |
| [Validación de adjuntos · #178](https://github.com/brayan11-ga/Acadex/issues/178) | Completar el análisis de archivos y acordar la unidad del límite. El código aplica 5 MiB y el catálogo indica 5 MB. |

### Interfaz web

| Actividad | Trabajo pendiente |
| --- | --- |
| [Botones de grupos · #88](https://github.com/brayan11-ga/Acadex/issues/88) | Los estilos están integrados. Falta recorrer las pantallas del módulo y comprobar consistencia y comportamiento. |
| [Tarjetas de tareas · #138](https://github.com/brayan11-ga/Acadex/issues/138) | Precisar si la tarjeta prioritaria del panel entra en el alcance. El líder reportó una revisión visual general. Falta comprobar lista y cuadrícula en ambos temas. |
| [Estilos y diálogos comunes · #139](https://github.com/brayan11-ga/Acadex/issues/139) | Completar la unificación de estilos y reemplazar las confirmaciones nativas pendientes. |

### Calidad, integración e implantación

| Actividad | Trabajo pendiente |
| --- | --- |
| [Cobertura de módulos críticos · #36](https://github.com/brayan11-ga/Acadex/issues/36) | Volver a medir cada módulo y comparar el resultado con el objetivo de cobertura. En la versión 0.1.0 quedaron por debajo del objetivo las estadísticas, la prioridad del backend y cinco módulos críticos del frontend. |
| [Sincronización de ramas · #148](https://github.com/brayan11-ga/Acadex/issues/148) | La sincronización y la guía están integradas. Falta el registro de la aprobación previa. |
| [Aceptación de v0.2.0 · #162](https://github.com/brayan11-ga/Acadex/issues/162) | Las comprobaciones públicas pasaron. Faltan las pruebas con sesión iniciada, la observación operativa de dos horas y la revisión de métricas y conciliación. |

## Estado en producción

La versión 0.2.0 incluye los cambios del PR #184. Los archivos servidos por Cloudflare Pages coincidieron con el artefacto de la publicación. El contrato OpenAPI de Render coincidió con el de la API integrada, y las rutas protegidas rechazaron solicitudes sin sesión. La revisión exacta del backend sigue pendiente de confirmar. Estas comprobaciones corresponden al entorno anterior al [retiro de producción](../retiro-produccion.md) del 9 de diciembre de 2026. [PR #184](https://github.com/brayan11-ga/Acadex/pull/184) · [CI de main](https://github.com/brayan11-ga/Acadex/actions/runs/47523963665) · [Pruebas de la versión](../calidad/matriz-cumplimiento.md#evidencias-de-verificación)

Las comprobaciones públicas del 5 de diciembre a las 08:19 COL registraron 9 aprobadas, 0 fallidas y 2 omitidas. Pages informó estado operativo y `/health/live` y `/health/ready` respondieron HTTP 200 a GET y HEAD. El procedimiento requería un JWT de ensayo autorizado para comprobar el perfil y las tareas. [Procedimiento Smoke](../smoke-aceptacion.md#ejecutar-en-producción) · [Aceptación de implantación #162](https://github.com/brayan11-ga/Acadex/issues/162)

La recuperación de contraseña por Gmail SMTP se confirmó en producción el 5 de diciembre a las 08:46 COL. [Recuperación #166](https://github.com/brayan11-ga/Acadex/issues/166)
