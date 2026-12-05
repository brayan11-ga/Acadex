# Plan de aseguramiento de calidad — Acadex

El aseguramiento de calidad acompaña el desarrollo y la operación de Acadex. Ayuda al equipo a detectar fallos antes de publicar cambios, preservar las tareas y los adjuntos de los estudiantes y comprobar que cada versión funciona en las condiciones en que se va a utilizar.

Quien se incorpora al equipo puede empezar por las [actividades de QA](#6-actividades-del-plan-qa) para saber qué comprobar y por la [gestión de defectos](#8-gestión-de-defectos) para registrar un hallazgo. Los comandos y la preparación del entorno se mantienen en la [guía de calidad y pruebas](../calidad-y-pruebas.md).

## Contenido

1. [Propósito](#1-propósito)
2. [Alcance](#2-alcance)
3. [Roles y responsabilidades](#3-roles-y-responsabilidades)
4. [Criterios de calidad](#4-criterios-de-calidad)
5. [Herramientas de aseguramiento de calidad](#5-herramientas-de-aseguramiento-de-calidad)
6. [Actividades del plan QA](#6-actividades-del-plan-qa)
7. [Métricas de calidad](#7-métricas-de-calidad)
8. [Gestión de defectos](#8-gestión-de-defectos)
9. [Entregables QA](#9-entregables-qa)
10. [Control de cambios](#10-control-de-cambios)
11. [Cierre del proyecto](#11-cierre-del-proyecto)

## 1. Propósito

Verificar que los estudiantes puedan organizar sus tareas individuales y grupales, colaborar de acuerdo con sus permisos y conservar sus archivos y registros de tiempo. El equipo revisa esos riesgos desde la definición de los requisitos y mantiene evidencia suficiente para decidir si integra un cambio, corrige un defecto o libera una versión.

## 2. Alcance

La verificación comprende la interfaz, las reglas de negocio, la persistencia y la operación del servicio. Antes de probar una versión candidata, el líder de proyecto y QA registran qué requisitos y flujos quedan incluidos, cuáles se difieren, qué artefactos se evaluarán y en qué entorno se hará cada comprobación.

| Componente | Qué comprueba QA |
| --- | --- |
| Interfaz web | La interfaz usa React, TypeScript, Vite y Redux Toolkit. Se verifican registro, sesión, tareas, calendario, grupos, asignaciones, adjuntos, cronómetro, estadísticas y rutas por rol, según el alcance acordado. En Cloudflare Pages se comprueba que la publicación carga, navega y se comunica con la API, y que el aviso de mantenimiento aparece cuando corresponde. |
| API y datos | La API FastAPI valida datos y permisos y usa SQLAlchemy para la persistencia. Las pruebas verifican contratos, transacciones, persistencia, migraciones Alembic y correspondencia entre registros y adjuntos. En producción, Render ejecuta la API en Docker y Supabase aloja PostgreSQL y el almacenamiento privado. |
| Integraciones | Se verifica el correo de recuperación y, si forma parte de la entrega, el autocompletado con Gemini y la alternativa con Groq cuando está configurada. En laboratorio, Mailpit captura el correo y las pruebas pueden simular las respuestas de los proveedores de IA. |
| Operación | Se verifican la integración y la entrega continua en GitHub Actions, el monitoreo con UptimeRobot y el respaldo de PostgreSQL y adjuntos en Cloudflare R2. La restauración y la reversión se ensayan en aislamiento. |

### Funciones pendientes y cliente móvil

La liberación preliminar v0.1.0 incluyó el cronómetro básico y el resumen individual de estadísticas. Sus mejoras posteriores se evalúan según el alcance de cada versión. La matriz de v0.1.0 conserva las limitaciones históricas de priorización, avisos y otras funciones pendientes.

El cliente móvil se desarrollará con React Native y Expo, con Android como plataforma inicial. El alcance incluye autenticación mediante la API existente, gestión segura de la sesión, acceso a una pantalla protegida y cierre de sesión. La implementación y la validación siguen pendientes. Antes de incluirlo en una entrega, el equipo definirá los dispositivos Android de prueba y comprobará esos cuatro flujos. Los recorridos de la web en pantallas pequeñas se registran como pruebas de la interfaz web.

[Arquitectura](../arquitectura.md) · [Operación en la nube](../despliegue-nube.md) · [Matriz de alcance de v0.1.0](../matriz-alcance-v0.1.0.md)

## 3. Roles y responsabilidades

| Rol | Responsable | Cómo interviene |
| --- | --- | --- |
| Líder de proyecto | Brayan David García Vera | Acuerda el alcance, coordina el cronograma y resuelve los riesgos que afectan la entrega. Revisa las pruebas con el equipo y registra la decisión de aceptación. Autoriza el corte, la reapertura o la reversión cuando corresponde. |
| Líder técnico | Samuel Molina | Coordina la revisión del código, los entornos y la publicación. Comprueba la compatibilidad entre la versión que se entrega, el esquema de datos y el artefacto previsto para revertir. |
| QA funcional | Santiago Patiño | Selecciona los flujos críticos, organiza las pruebas funcionales, de usabilidad y aceptación, y verifica las correcciones que afectan esos recorridos. |
| QA técnico y de datos | Juan David Urbano | Comprueba migraciones, respaldos, integridad de datos y adjuntos. Coordina la medición de cobertura, la verificación de rendimiento y la revisión de señales de operación. |

Los dos responsables de QA acuerdan en conjunto qué probar y cómo registrar los resultados. Quien desarrolla un cambio corrige los defectos asociados y aporta pruebas de regresión. En producción, la aprobación técnica corresponde a un integrante distinto de quien inicia la ejecución.

Al preparar cada entrega, el equipo confirma quién consolida el informe final, quién cubre cada ausencia y, si aplica, quién verifica el cliente móvil. [Roles y autorizaciones en el plan de implantación](../plan-implantacion.md#2-roles-y-responsables)

## 4. Criterios de calidad

Los atributos de ISO/IEC 25010 sirven de referencia para relacionar los riesgos de Acadex con pruebas observables. Cada comprobación debe corresponder al alcance de la versión.

| Atributo | Qué se verifica | Evidencia |
| --- | --- | --- |
| Funcionalidad | Un estudiante registra su cuenta, inicia sesión y gestiona sus tareas y adjuntos. El líder puede asignar tareas grupales y el integrante autorizado puede consultarlas. | Casos por rol en navegador y API. Registrar qué se esperaba y qué ocurrió. [Registro](../RF/RF-001.md) · [Sesión](../RF/RF-023.md) · [Tareas](../RF/RF-003.md) · [Adjuntos](../RF/RF-002.md) · [Asignación](../RF/RF-036.md) · [Consulta de asignaciones](../RF/RF-038.md) |
| Fiabilidad | Las transacciones conservan los datos ante un error. Las sondas responden por GET y HEAD. El equipo verifica la disponibilidad, la estabilidad HTTP y la capacidad de recuperar el servicio. | Pruebas de fallos de escritura, registros de monitoreo y ensayo aislado que concilie esquema, registros y adjuntos. [Disponibilidad](../RNF/RNF-009.md) · [Respaldo](../RNF/RNF-010.md) · [Integridad](../RNF/RNF-020.md) · [Manejo de errores](../RNF/RNF-021.md) |
| Usabilidad | El usuario distingue el espacio personal del grupal, encuentra sus tareas y puede corregir un error durante el registro o el ingreso. | Recorridos en Chrome y Edge con vistas de escritorio y móvil. Registrar versión, tamaño de pantalla, dificultades y finalización del recorrido. [Usabilidad](../RNF/RNF-011.md) · [Navegación](../RNF/RNF-012.md) · [Registro e ingreso](../RNF/RNF-013.md) · [Dispositivos](../RNF/RNF-016.md) · [Navegadores](../RNF/RNF-017.md) |
| Eficiencia | Crear una tarea, unirse a un grupo y subir un archivo se evalúan por separado. La capacidad concurrente se mide bajo una carga y duración conocidas. | Tiempos por operación, tamaño del archivo y condiciones del ensayo. Locust aporta el percentil 95 de latencia (p95), la tasa de fallos, las solicitudes por segundo y el tiempo de recuperación al reducir la carga. [Desempeño](../RNF/RNF-001.md) · [Concurrencia](../RNF/RNF-008.md) |
| Mantenibilidad | Un cambio puede revisarse, compilarse y verificarse con las suites aplicables. Una corrección deja evidencia de regresión y la cobertura se revisa por módulo crítico. | Revisión de código, registros de CI y medición reproducible de cobertura. [Estructura del código](../RNF/RNF-014.md) · [Regresión](../RNF/RNF-015.md) |
| Seguridad | La API verifica identidad, pertenencia y rol. Una cuenta ajena al grupo carece de acceso a sus tareas y archivos privados. Se comprueban TLS y la validación de adjuntos. | Pruebas con cuentas sintéticas y control de permisos tanto en la API como en la interfaz. El análisis de contenido malicioso de archivos sigue como brecha de alcance o implementación. [Permisos de líder](../RF/RF-053.md) · [Ruta de administración](../RF/RF-058.md) · [Aislamiento](../RNF/RNF-022.md) · [Roles](../RNF/RNF-023.md) · [Validación de archivos](../RNF/RNF-024.md) |

Los umbrales se recogen en [Métricas de calidad](#7-métricas-de-calidad). Los criterios AC-01 a AC-05 y sus condiciones de aceptación se mantienen en el [plan de implantación](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre-de-la-implantación).

## 5. Herramientas de aseguramiento de calidad

| Herramienta | Cuándo se usa |
| --- | --- |
| Pytest | Pruebas del backend con dependencias simuladas. Las de API e integración que necesitan PostgreSQL se ejecutan con la base aislada. [Pruebas del backend](../../backend/tests/) · [Suite API](../../backend/test/) |
| Vitest y Testing Library | Pruebas de formularios, rutas, adjuntos y controles del cronómetro en el frontend. La configuración usa jsdom. [Suite frontend](../../frontend/test/) · [Configuración](../../frontend/vite.config.mts) |
| Coverage.py y cobertura V8 de Vitest | Medición de líneas y ramas por módulo. El equipo prepara una ejecución instrumentada para obtener informes comparables con la [medición de referencia](../cobertura-v0.1.0.md#reproducción). |
| GitHub Actions | La integración continua (CI) ejecuta el análisis estático con Oxlint, la compilación con TypeScript y Vite, y las suites de frontend y backend. También comprueba los contratos de entrega continua (CD) y de las pruebas de humo con proveedores simulados, y valida los workflows configurados con actionlint. [Workflow de CI](../../.github/workflows/ci.yml) |
| GitHub Issues y Projects | Seguimiento del alcance, defectos, responsables, prioridades y estado. [Guía de contribución](../../CONTRIBUTING.md) |
| Docker Compose, PostgreSQL, Alembic y Mailpit | Prepara los entornos de ensayo. La base de pruebas es desechable y permite aplicar migraciones y verificar transacciones. Mailpit captura el correo local. [Compose de pruebas](../../tools/compose/docker-compose.test.yml) · [Guía de calidad y pruebas](../calidad-y-pruebas.md) |
| `psql`, `pg_dump`, `pg_restore`, rclone y AWS CLI | Comprueban el esquema y gestionan el volcado, la copia de adjuntos y la carga del paquete a R2. El respaldo se comprueba mediante huellas SHA-256 y el marcador `_SUCCESS`. [Respaldo y restauración](../respaldo-y-restauracion.md) |
| Locust y pruebas de humo de Acadex | Locust reproduce perfiles de carga con datos sintéticos y PostgreSQL aislado. Las pruebas HTTP de humo tienen un modo local y otro público de solo lectura. El workflow de laboratorio se ejecuta de forma manual y el CD usa el modo de lectura tras la reapertura. [Locust](../rendimiento.md) · [Pruebas de humo](../smoke-aceptacion.md) |
| UptimeRobot, Render y navegador | UptimeRobot vigila la interfaz y las dos sondas de la API. Render aporta los conteos HTTP. Los recorridos históricos en navegador incluyen Playwright en Chrome y Edge. [Monitoreo](../despliegue-nube.md#monitoreo) · [Evidencias de pruebas](../calidad-y-pruebas.md#evidencias-transferidas) |

Para una ventana de aceptación, QA técnico comprueba que la resolución del monitoreo permita evaluar el umbral. Cuando los intervalos no basten, el plan de implantación propone complementar las sondas cada 10 s desde una estación autorizada. La matriz de navegadores y dispositivos se confirma para cada entrega.

## 6. Actividades del plan QA

### De los requisitos a la entrega

| Fase | Qué hace el equipo | Qué deja registrado |
| --- | --- | --- |
| Análisis | El líder de proyecto y QA funcional revisan los requisitos funcionales y no funcionales. A cada requisito crítico le asignan un caso o identifican qué impide comprobarlo. | Alcance acordado, exclusiones justificadas y condiciones de aceptación. |
| Diseño | El líder técnico y QA técnico contrastan el diseño con los contratos de interfaz, API y datos. Si cambia el esquema, revisan la migración y la compatibilidad con la versión anterior. QA funcional revisa los recorridos afectados. | Diagramas o referencias actualizados, riesgos y comprobaciones previstas. |
| Desarrollo | Quien implementa el cambio añade o actualiza pruebas. El revisor y QA comprueban permisos, persistencia y regresiones según el área. | Propuesta de cambio revisada, resultados de CI y evidencia de regresión. |
| Pruebas | QA funcional comprueba los recorridos y QA técnico verifica datos, automatización y operación. Ambos registran los casos aprobados, fallidos, omitidos y bloqueados. | Resultados por caso, cobertura, defectos y evidencia depurada. |
| Liberación | El líder técnico coordina la publicación autorizada. QA verifica la candidata, el respaldo, las sondas y el servicio tras la reapertura. El líder de proyecto deja constancia de la decisión. | Versión evaluada, artefactos publicados, evidencias y acta. |

### Qué ejecutar según el cambio

- **Cambios de lógica o interfaz.** Ejecutar primero las pruebas unitarias o de componentes afectadas. Si se corrige un defecto, repetir el caso que lo reprodujo y las pruebas de los flujos que comparten código o reglas.
- **Cambios de datos o API.** Usar el entorno PostgreSQL aislado y ejecutar por separado las suites de API e integración. Comprobar migraciones, transacciones y consultas. Mantener las escrituras de ensayo fuera de Supabase de producción y de otras bases compartidas.
- **Cambios en recorridos de usuario.** Recorrer cuenta, tareas, grupos, permisos y adjuntos según el riesgo. Usar cuentas y datos sintéticos en laboratorio. En producción, las pruebas automatizadas se limitan a lecturas y cualquier escritura requiere autorización y entorno acordados.
- **Cambios de seguridad o compatibilidad.** Verificar el acceso con perfiles representativos, el rechazo de accesos indebidos, TLS y CORS. Para la interfaz, anotar navegador, versión y tamaño de pantalla. Incorporar los casos de autenticación, sesión, pantalla protegida y cierre de sesión cuando el cliente Android esté listo para validación.
- **Cambios que afecten capacidad o recuperación.** Ejecutar Locust en laboratorio, revisar las etapas con muestras suficientes y repetir las mediciones si cambia el entorno. En restauración y reversión, comprobar esquema, huellas, adjuntos y sondas antes de dar el servicio por recuperado.

**Ejemplo de regresión.** Si cambia la asignación de tareas de grupo, QA comprueba que el líder pueda asignar una tarea, que el integrante asignado pueda consultarla y que una cuenta ajena al grupo reciba el rechazo esperado. Si se modifica la persistencia, QA técnico comprueba también que la asignación se conserve al volver a consultar.

Cada ejecución queda vinculada a una fecha, una revisión, un entorno y el conjunto de datos utilizado. El resultado indica qué se observó y enlaza a la evidencia depurada. El material sensible se custodia fuera del repositorio con acceso restringido. [Guía de ejecución](../calidad-y-pruebas.md) · [CD coordinado](../cd-coordinado.md) · [Restauración y verificación](../respaldo-y-restauracion.md#restaurar-y-verificar)

## 7. Métricas de calidad

QA fija la revisión, el entorno, la ventana y la muestra antes de medir. Conserva los datos de origen para que otra persona pueda repetir el cálculo. Con un denominador cero, una ventana incompleta o evidencia insuficiente, registra «no calculable» o «no acreditado», según corresponda, y explica qué dato falta.

### Objetivos de Acadex

T0 es la hora efectiva de reapertura del servicio. Las mediciones de estabilidad y disponibilidad se hacen en el mismo intervalo de dos horas desde T0.

| Medida | Cálculo o comprobación | Objetivo y evidencia |
| --- | --- | --- |
| Cobertura por módulo crítico | Líneas ejecutables cubiertas ÷ líneas ejecutables totales × 100 por módulo y capa. Informar ramas por separado. | Al menos 60 % de líneas por módulo crítico aplicable. QA técnico obtiene los informes de Coverage.py y V8 después de la regresión. [Módulos críticos y método](../cobertura-v0.1.0.md#módulos-críticos) |
| Flujos críticos (AC-01) | Casos críticos aprobados ÷ casos críticos previstos × 100. Registrar aparte fallos, omisiones y bloqueos. | 100 % aprobados, sin omisiones. QA funcional conserva los resultados por caso y las pruebas de humo de la candidata. |
| Estabilidad HTTP (AC-02) | (Respuestas 5xx + respuestas 4xx confirmadas como inesperadas) ÷ total de solicitudes × 100. | Menos del 1 %. QA técnico conserva los conteos y registros de Render del intervalo. [Medición de errores HTTP](../despliegue-nube.md#medición-de-errores-http) |
| Rendimiento por operación (AC-03) | Medir en segundos la creación de una tarea, el ingreso a un grupo y la subida aislada. Registrar muestra, concurrencia y tamaño del archivo. | Menos de 2 s por operación. QA técnico informa por separado el tiempo de crear una tarea con PDF. |
| Disponibilidad (AC-04) | Tiempo disponible ÷ duración del intervalo × 100 por monitor. Indicar la resolución y los periodos sin datos. | Al menos 99 %. En dos horas se admiten hasta 72 s de indisponibilidad. QA técnico conserva el historial de la interfaz y de las sondas. |
| Integridad y versión (AC-05) | Comparar los registros con los adjuntos, verificar la revisión de Alembic y cotejar los artefactos publicados. | Sin discrepancias injustificadas y con la web y la API publicadas desde la misma revisión. QA técnico y el líder técnico registran la conciliación posterior a T0. |
| Recuperación de datos y servicio | Medir la antigüedad del punto recuperable respecto al incidente. Medir también el tiempo desde el inicio de la recuperación hasta verificar el servicio restablecido e indicar qué etapas quedaron fuera del ensayo. | Objetivo de punto de recuperación (RPO) de hasta 24 h y objetivo de tiempo de recuperación (RTO) de hasta 4 h. QA técnico conserva el manifiesto, los tiempos y las comprobaciones. [Restauración y verificación](../respaldo-y-restauracion.md#restaurar-y-verificar) |

En Locust se usan como objetivos provisionales un p95 inferior a 2.000 ms y menos del 1 % de fallos por etapa estable con muestra suficiente. Estos resultados describen el laboratorio. La aceptación de AC-03 exige las mediciones por operación, incluida la subida aislada. [Procedimiento de rendimiento](../rendimiento.md)

### Defectos y esfuerzo

| Medida | Cómo se calcula | Uso y responsable |
| --- | --- | --- |
| Tasa de defectos | Defectos confirmados distintos ÷ casos distintos ejecutados × 100. Se expresa en defectos por 100 casos. | QA funcional obtiene la línea base del ciclo a partir de los casos y los defectos confirmados. La aprobación completa exige corregir y verificar todos los defectos S1 y S2. |
| Severidad promedio | (4 × cantidad S1 + 3 × cantidad S2 + 2 × cantidad S3 + 1 × cantidad S4) ÷ total de defectos confirmados. Informar el promedio en puntos de 1 a 4 junto con el conteo por nivel. [Escala de severidad](#severidad-y-prioridad) | QA funcional y QA técnico la revisan antes de decidir la liberación. El promedio carece de umbral propio. |
| Tasa de corrección | Defectos corregidos y verificados ÷ defectos confirmados del mismo conjunto × 100. | QA funcional la calcula al cierre de cada ciclo y desglosa el resultado por severidad. |
| Retrabajo por defectos | Horas efectivas de corrección y reprueba atribuibles a defectos ÷ horas efectivas totales del mismo equipo y periodo × 100. | El líder de proyecto consolida el registro de esfuerzo al cierre. La línea base requiere horas atribuibles a cada actividad. |

### Indicadores complementarios

| Indicador | Método y condición de uso |
| --- | --- |
| Densidad de defectos | Defectos confirmados atribuibles al módulo ÷ miles de líneas de código. El líder técnico y QA técnico acuerdan el perímetro y excluyen código generado y pruebas antes de establecer una línea base. |
| Complejidad ciclomática y reutilización | El líder técnico puede medir caminos independientes por rutina con un analizador acordado. Para reutilización, compara los componentes o servicios usados por al menos dos flujos con el total del inventario comparable. Ambas mediciones son exploratorias. |
| Cronograma y esfuerzo | El líder de proyecto compara los hitos entregados en fecha con los vencidos en el periodo. Si existen horas planificadas y reales comparables, informa su cociente en porcentaje y la diferencia en horas. |
| Productividad de QA | QA funcional compara casos completados con evidencia por hora real de ejecución, agrupados por tipo de prueba. La comparación requiere registros homogéneos. |
| MTBF y MTTR | Con una serie operativa suficiente, QA técnico estima el tiempo medio entre fallos como tiempo operativo ÷ fallos confirmados. El tiempo medio de recuperación se calcula dividiendo el tiempo acumulado entre detección y recuperación verificada por el número de incidentes recuperados. Sin fallos, se informa el periodo observado. El RTO se contrasta por evento. |
| Defectos en producción | QA funcional y QA técnico dividen los defectos detectados por primera vez en producción entre los confirmados de la misma versión antes y después de publicar. Se requiere acordar la ventana, atribuir los hallazgos a la versión y eliminar duplicados. |
| Satisfacción del usuario | QA funcional mide la proporción de respuestas favorables entre las válidas después de los recorridos. Para comparar con la referencia de 4 sobre 5, informa la media de las puntuaciones en esa misma escala. La escala, la muestra y el umbral requieren acuerdo previo. |

Los indicadores complementarios permiten establecer una línea base cuando existan datos comparables. El informe de métricas conserva los resultados, el contexto y las limitaciones de cada ejecución.

### Indicadores académicos de referencia

Estos valores orientan la comparación. Su adopción como objetivos de Acadex requiere un acuerdo explícito sobre el alcance y la forma de medir. Sigue vigente la meta de **al menos 60 % de líneas por módulo crítico aplicable**.

| Indicador | Referencia |
| --- | --- |
| Cobertura recomendada | 80 % |
| Densidad de defectos | Máximo 1,5 defectos por KLOC |
| Tasa de corrección | Mínimo 90 % |
| Cumplimiento del cronograma | Mínimo 90 % |
| Tiempo medio de recuperación (MTTR) | Máximo 4 horas |
| Tiempo medio entre fallos (MTBF) | Mínimo 120 horas |
| Satisfacción del usuario | Mínimo 4 sobre 5 |

El MTTR de referencia corresponde al promedio de incidentes recuperados. El RTO de Acadex se comprueba por evento.

## 8. Gestión de defectos

### Del hallazgo al cierre

1. **Registrar.** Incluir versión, entorno, caso o requisito, pasos para reproducir, resultado esperado, resultado observado e impacto. Adjuntar evidencia depurada y enlazar el registro existente si el problema ya se conoce.
2. **Analizar.** QA reproduce el problema y lo clasifica por área, como funcionalidad, datos, seguridad, rendimiento, usabilidad, compatibilidad o infraestructura. Una mejora, una función aplazada, un duplicado o un fallo de entorno se registra con la clasificación correspondiente. Si el hallazgo no se reproduce o se descarta, queda constancia del motivo y de qué justificaría reevaluarlo.
3. **Corregir.** Asignar una persona responsable y acordar la prioridad. Vincular la propuesta de corrección con el defecto e incluir las pruebas que cubren el fallo.
4. **Validar.** QA repite el caso original y la regresión en la revisión corregida. Si el problema persiste o reaparece, reabre el registro y añade la evidencia del nuevo intento.
5. **Cerrar.** Confirmar la corrección en la rama exigida y la evidencia de validación. Si el criterio de cierre exige haber publicado en `main`, la tarea sigue abierta hasta comprobar la entrega.

### Severidad y prioridad

La severidad describe el impacto técnico. Las prioridades P0 (crítica), P1 (alta) y P2 (media) determinan el orden de atención según el riesgo, el alcance y la ventana de entrega. La clasificación se registra por separado en cada defecto.

| Severidad | Puntuación para el promedio | Impacto |
| --- | ---: | --- |
| S1 · Crítico | 4 | Impide un flujo crítico, provoca pérdida de datos, compromete su integridad o permite su exposición. |
| S2 · Mayor | 3 | Deja inutilizable una función importante sin una alternativa razonable. |
| S3 · Menor | 2 | Afecta una parte del flujo y existe una alternativa. |
| S4 · Trivial | 1 | Es una incidencia de presentación o detalle sin efecto en el resultado del flujo. |

Si una cuenta ajena al grupo puede descargar un adjunto privado durante una prueba sintética, QA registra el defecto como S1 y verifica su corrección antes de aceptar la versión.

La severidad queda en el reporte de defectos y la prioridad se refleja en la issue y el tablero. El equipo utiliza los estados vigentes de Projects, desde `Product Backlog` o `Sprint Backlog / todo` hasta `In progress`, `In review / QA` y `Done`. Si un defecto queda abierto al cierre, debe conservar responsable, impacto y siguiente acción. Toda excepción de liberación debe indicar cómo se mitiga el riesgo y cuándo se revisará. [Estados del tablero](../../CONTRIBUTING.md#3-añade-la-issue-al-tablero) · [Verificación y cierre](../../CONTRIBUTING.md#8-integra-y-comprueba-el-cierre)

## 9. Entregables QA

Los archivos se mantienen en `docs/calidad/`. El [índice de QA](README.md) indica qué documentos están disponibles y qué guías los complementan.

| Documento | Qué contiene | Quién lo mantiene |
| --- | --- | --- |
| `README.md` | Índice de documentos y guías de QA, con orientaciones para su uso. | Equipo de QA. |
| `plan-aseguramiento-calidad.md` | Procedimientos, responsabilidades y condiciones de aceptación. | QA funcional y QA técnico, con revisión de los líderes técnico y de proyecto. |
| `plan-pruebas.md` | Alcance de las pruebas, ambientes, datos, secuencia y condiciones de entrada y salida. | QA funcional y QA técnico. |
| `casos-prueba.md` | Pasos, datos, resultado esperado y evidencia por requisito o riesgo. | QA funcional para recorridos y QA técnico para datos y operación. |
| `reporte-defectos.md` | Hallazgos confirmados, impacto, prioridad, estado y referencias de seguimiento. | QA funcional y QA técnico según el fallo. |
| `metricas-calidad.md` | Fuentes, cálculos, objetivos y limitaciones de las mediciones. | QA técnico, con los resultados funcionales aportados por QA funcional. |
| `informe-final-calidad.md` | Cobertura, resultados de verificación, riesgos y conclusiones para la decisión de liberación. | QA funcional y QA técnico, con revisión de ambos líderes. |
| `acta-liberacion.md` | Versión, condiciones, decisión y responsables. | Líder de proyecto, con validación técnica y evidencia de QA. |

## 10. Control de cambios

1. **Definir el impacto.** Registrar qué requisito o contrato cambia, por qué y cómo se probará. QA funcional identifica recorridos, permisos y casos de regresión. El líder técnico evalúa los contratos de la API, la interfaz y la configuración. QA técnico revisa seguridad, esquema, datos, respaldo y retorno. Si cambia el cliente móvil, el equipo revisa también su integración y compatibilidad.
2. **Preparar y revisar.** Consultar las referencias remotas, trabajar en una rama desde `develop` y enviar la propuesta a `develop` con la referencia de la tarea. Adjuntar resultados de pruebas y actualizar los requisitos, casos o guías afectados. La integración requiere revisión de otro integrante, CI aplicable y resolución de las conversaciones.
3. **Integrar y versionar.** Usar **Create a merge commit** según la guía de contribución. `main` recibe las integraciones de entrega y los PR de liberación. Release Please está configurado y requiere habilitación y autorización. El equipo verifica por separado la etiqueta de versión y los artefactos publicados en Pages y Render. Tras liberar, sincroniza `main` hacia `develop` mediante un PR con merge commit.
4. **Mantener la evidencia vigente.** Si se cambia la revisión candidata, registrar qué cambió y repetir las comprobaciones afectadas. El líder de proyecto acuerda y documenta las exclusiones y excepciones.

[Guía de contribución](../../CONTRIBUTING.md) · [Versionamiento](../versionamiento.md) · [CD coordinado](../cd-coordinado.md)

## 11. Cierre del proyecto

El cierre se aplica a cada versión. QA entrega el informe, el resultado por criterio, la cobertura por módulo crítico y un resumen de los casos aprobados, fallidos, omitidos y bloqueados. El líder de proyecto revisa el alcance con el equipo y decide con base en la evidencia de la versión evaluada.

### Comprobaciones para liberar

- **Antes de publicar y reabrir.** Identificar la candidata, sus artefactos y las autorizaciones. Confirmar el respaldo de corte, la compatibilidad del destino de retorno y las sondas obligatorias.
- **Durante la verificación.** Aplicar AC-01 a AC-05. Los flujos críticos deben aprobar sin omisiones. Comprobar las latencias por operación, las dos horas de estabilidad y disponibilidad desde T0, la conciliación posterior y la coincidencia de versiones. Si se entrega el cliente móvil, identificar su artefacto y comprobar los criterios acordados de integración y compatibilidad.
### Decisión de liberación

| Decisión | Condiciones |
| --- | --- |
| Aprobación completa | La versión cumple todos los requisitos funcionales aprobados, los criterios operativos aplicables y el objetivo de cobertura. QA ha verificado la corrección de todos los defectos S1 críticos y S2 mayores. |
| Aceptación con limitaciones | Los flujos críticos están verificados y los defectos S1 se han corregido y vuelto a comprobar. El equipo puede autorizar una desviación acotada si conoce su impacto, dispone de una mitigación y acuerda quién la revisará y cuándo. |
| No aprobación | Queda abierto un defecto S1, existe un riesgo para la seguridad o la integridad de los datos, o las verificaciones pendientes o fallidas impiden aceptar la versión con seguridad. El equipo aplaza la entrega o evalúa la reversión si ya publicó. |

La seguridad y la integridad de los datos son condiciones obligatorias para cualquier aprobación y quedan fuera de las excepciones. Ante pérdida o inconsistencia de datos, una migración fallida o inesperada, o un fallo crítico de humo o de una sonda obligatoria, el equipo escala el incidente para decidir si aplaza la entrega o activa la reversión.

El acta recoge la versión, los entornos, los artefactos, el resultado de cada criterio y la decisión del líder de proyecto. Si se acepta con limitaciones, el acta identifica qué queda incumplido o sin acreditar, su impacto, la mitigación y la fecha o condición de revisión. El informe conserva las brechas de cobertura, los defectos abiertos y las comprobaciones de los defectos corregidos.

La aceptación parcial de v0.1.0 pertenece al historial de implantación. Cada nueva versión requiere evidencia propia. [Criterios de cierre](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre-de-la-implantación) · [Plan de marcha atrás](../plan-implantacion.md#5-plan-de-marcha-atrás-rollback) · [Resultados históricos](../plan-implantacion.md#resultados-de-aceptación)
