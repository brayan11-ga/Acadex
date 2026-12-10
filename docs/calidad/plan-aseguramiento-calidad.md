# Plan de aseguramiento de calidad de Acadex

> [!NOTE]
> Las actividades de verificación en la nube describen la implantación anterior al [retiro de producción](../retiro-produccion.md) del 9 de diciembre de 2026. Para ensayos actuales, utiliza los entornos aislados de la [guía de calidad y pruebas](../calidad-y-pruebas.md).

QA verifica que cada entrega permita trabajar con tareas individuales y grupales, respete los permisos y conserve los datos y adjuntos. Antes de probar, acuerda con el equipo el alcance de la versión, los entornos, los casos críticos y el criterio de aceptación de cada caso.

[Alcance](#1-alcance) · [Responsabilidades](#2-responsabilidades) · [Criterios](#3-criterios-de-calidad) · [Herramientas](#4-herramientas) · [Pruebas](#5-preparación-y-ejecución) · [Liberación](#6-verificación-de-la-entrega) · [Métricas](#7-métricas-de-calidad) · [Defectos](#8-gestión-de-defectos) · [Registros](#9-registros-y-control-de-cambios)

## 1. Alcance

| Componente | Qué comprobar |
| --- | --- |
| Web | Registro, sesión, tareas, calendario, grupos, adjuntos, cronómetro y estadísticas según la entrega. Verifica también navegación por rol, vistas adaptables y aviso de mantenimiento. |
| API y datos | Contratos, autorizaciones, transacciones, persistencia, migraciones Alembic y correspondencia entre registros y adjuntos privados. |
| Integraciones | Recuperación por correo y, cuando corresponda, autocompletado desde PDF con Gemini o la alternativa Groq configurada. Usa Mailpit y respuestas simuladas en laboratorio. |
| Operación | Publicación de la web en Cloudflare Pages y de la API en Render. Verifica salud, monitoreo y recuperación de PostgreSQL y Storage en Supabase a partir de respaldos en Cloudflare R2. |
| Acadex Mobile | Android con Expo y cliente Expo web. Comprueba registro, inicio y cierre de sesión, acceso protegido, consultas de panel y perfil y aislamiento entre cuentas de ensayo. En Android, verifica la restauración de una sesión válida. En Expo web, verifica que la sesión en memoria termine al recargar. |

La gestión de tareas, grupos, calendario y cronómetro corresponde a la web principal. Registra por separado las pruebas de web adaptable, Expo web y Android. Para confirmar la restauración con SecureStore, el teclado y el gesto de actualización hace falta un teléfono Android con Expo Go. [Arquitectura](../arquitectura.md) · [Despliegue en la nube](../despliegue-nube.md) · [Pruebas de Acadex Mobile](../../mobile/README.md#pruebas)

## 2. Responsabilidades

| Rol | Responsable | Qué decide o verifica |
| --- | --- | --- |
| Líder de proyecto | Brayan David García Vera | Acuerda alcance y calendario. Resuelve riesgos de entrega y registra la decisión de aceptación. Autoriza publicación, reapertura o reversión cuando corresponda. |
| Líder técnico | Samuel Molina | Coordina revisión, entornos y publicación. Comprueba la compatibilidad de código, esquema y artefactos de retorno. |
| QA funcional | Santiago Patiño | Selecciona recorridos críticos y verifica funcionalidad, usabilidad, compatibilidad y correcciones. |
| QA técnico y de datos | Juan David Urbano | Verifica contratos, migraciones, cobertura, rendimiento, respaldos, integridad y señales de operación. |

Quien desarrolla el cambio corrige los defectos y añade o actualiza las pruebas. Ambos responsables de QA acuerdan el alcance y consolidan los resultados. Antes de cada entrega, el equipo confirma suplencias y quién verifica el cliente móvil si aplica. En el entorno `production-cd` aprueba un integrante distinto de quien inicia la ejecución. [Roles de implantación](../plan-implantacion.md#2-roles-y-responsabilidades) · [Entrega coordinada](../cd-coordinado.md#operar-una-candidata-autorizada)

## 3. Criterios de calidad

| Área | Casos que se verifican | Requisitos |
| --- | --- | --- |
| Cuenta y sesión | Alta, inicio, cierre y recuperación. Comprueba que un enlace de recuperación usado o vencido se rechace. | [Registro](../RF/RF-001.md) · [Recuperación](../RF/RF-002.md) · [Inicio de sesión](../RF/RF-003.md) · [Cierre de sesión](../RF/RF-004.md) · [Uso único y caducidad](../RNF/RNF-009.md) |
| Tareas y grupos | Crear y editar tareas, adjuntar archivos, asignar una tarea grupal, consultarla como asignado y rechazar a quien carece de permiso. | [Tareas](../RF/RF-007.md) · [Adjuntos](../RF/RF-016.md) · [Asignación](../RF/RF-046.md) · [Tareas asignadas](../RF/RF-048.md) |
| Permisos y archivos | Validar identidad, pertenencia y rol en API y web. Comprobar que las cuentas ajenas no accedan a datos o archivos privados. El análisis de archivos para descartar contenido malicioso sigue pendiente. | [Panel de líder](../RF/RF-063.md) · [Administración](../RF/RF-068.md) · [Aislamiento](../RNF/RNF-005.md) · [Roles en el servidor](../RNF/RNF-010.md) · [Validación de archivos](../RNF/RNF-007.md) |
| Datos y continuidad | Prevenir la pérdida de datos ante fallos de escritura, comprobar los mensajes de error y ensayar recuperación de datos, adjuntos y cronómetro. Evalúa cada cronómetro según las reglas de su flujo individual o grupal. | [Respaldo](../RNF/RNF-020.md) · [Integridad de tareas](../RNF/RNF-021.md) · [Errores de red](../RNF/RNF-022.md) · [Persistencia del cronómetro](../RNF/RNF-023.md) |
| Usabilidad y compatibilidad | Recorrer los flujos en los navegadores y dispositivos de la entrega. Registra versión, dispositivo y tamaño de pantalla. Incluye navegación entre los modos individual y grupal. | [Gestión de tareas](../RNF/RNF-027.md) · [Navegación](../RNF/RNF-028.md) · [Registro e ingreso](../RNF/RNF-029.md) · [Dispositivos](../RNF/RNF-033.md) · [Navegadores](../RNF/RNF-034.md) |
| Rendimiento y mantenimiento | Medir operaciones por separado bajo condiciones conocidas. Revisar estructura, cobertura y regresiones del área modificada. | [Operaciones comunes](../RNF/RNF-012.md) · [Concurrencia](../RNF/RNF-015.md) · [Estructura](../RNF/RNF-031.md) · [Regresiones](../RNF/RNF-032.md) |

Consulta la [matriz de cumplimiento](matriz-cumplimiento.md) para conocer el estado y las pruebas de cada requisito. Los [criterios de implantación AC-01 a AC-05](../plan-implantacion.md#6-criterios-de-aceptación-y-cierre) rigen la aceptación de la entrega.

## 4. Herramientas

| Herramienta | Uso |
| --- | --- |
| GitHub Actions | Ejecuta Oxlint, TypeScript, Vite y Vitest para la web. Ejecuta las suites de backend sin PostgreSQL y con PostgreSQL aislado. Comprueba contratos de CD y Smoke con proveedores simulados y valida los workflows con actionlint. [Jobs de CI](../calidad-y-pruebas.md#qué-ejecuta-ci) |
| Pytest, Vitest y Testing Library | Pruebas de reglas, API y componentes. Las pruebas web usan jsdom. Ejecuta Coverage.py y el proveedor V8 de Vitest cuando necesites medir cobertura por módulo. [Guía de pruebas](../calidad-y-pruebas.md) · [Reproducir cobertura](../cobertura-v0.1.0.md#reproducción) |
| Docker Compose, PostgreSQL, Alembic y Mailpit | Entornos de ensayo con base desechable, migraciones y captura de correo. [PostgreSQL aislado](../calidad-y-pruebas.md#3-backend-y-postgresql-en-el-entorno-aislado) |
| Smoke, navegador y Expo Go | Smoke cubre el laboratorio y las consultas HTTP de producción. Completa la verificación funcional en navegador y, cuando corresponda, en Android. [Smoke de aceptación](../smoke-aceptacion.md) · [Cliente móvil](../../mobile/README.md#pruebas) |
| Locust | Mide latencia, concurrencia, errores y recuperación tras reducir la carga con cuentas sintéticas y PostgreSQL aislado. [Pruebas de rendimiento](../rendimiento.md) |
| UptimeRobot y registros de Render | Las sondas observan la web y la API. Render aporta el total de solicitudes y los códigos HTTP. Si el intervalo de los monitores supera el margen de aceptación, complementa con sondas cada 10 s desde una estación autorizada, según el plan de implantación. [Monitoreo](../despliegue-nube.md#monitoreo) |
| `psql`, `pg_dump`, `pg_restore`, rclone y AWS CLI | Revisan el esquema, respaldan PostgreSQL, copian adjuntos y publican el paquete en R2. Comprueba el manifiesto, las huellas y el marcador `_SUCCESS`. [Respaldo y restauración](../respaldo-y-restauracion.md) |
| GitHub Issues y Projects | Registran defectos, responsables, prioridad y estado. [Guía de contribución](../../CONTRIBUTING.md) |

## 5. Preparación y ejecución

| Si cambia… | Empieza por… |
| --- | --- |
| Lógica o interfaz | Casos unitarios o de componentes. Repite el caso del defecto y verifica los flujos que comparten código o reglas. |
| API, esquema o persistencia | Suites de API e integración en PostgreSQL aislado. Aplica migraciones y comprueba transacciones, permisos y compatibilidad con el punto de retorno. |
| Seguridad o compatibilidad | Recorridos con roles permitidos y no permitidos, TLS y CORS. Identifica navegador y versión o, en Android, el dispositivo y la compilación evaluados. |
| Capacidad, respaldos o recuperación | Locust con etapas estables y muestras suficientes, o restauración aislada con comprobación de esquema, huellas, adjuntos y sondas. |

1. El líder de proyecto y QA acuerdan requisitos, exclusiones y riesgos. El líder técnico revisa contratos y compatibilidad con el esquema y la versión anterior.
2. Ejecuta los casos con cuentas autorizadas y datos sintéticos. Usa el laboratorio para escrituras, casos destructivos y fallos de proveedores. El Smoke automatizado de producción usa GET, HEAD y OPTIONS. Cualquier prueba manual con escritura requiere autorización y una cuenta de ensayo.
3. Registra fecha, revisión, entorno, datos, resultado esperado y observado. Distingue casos aprobados, fallidos, omitidos y bloqueados. Enlaza resultados depurados y custodia el material sensible fuera del repositorio.

[Qué ejecutar según el cambio](../calidad-y-pruebas.md#qué-comprobar-según-el-cambio) · [Smoke en producción](../smoke-aceptacion.md#ejecutar-en-producción) · [Restauración y verificación](../respaldo-y-restauracion.md#restaurar-y-verificar)

## 6. Verificación de la entrega

1. **Preparar.** El líder técnico confirma la candidata en `main`, la CI de esa revisión, la etiqueta RC, el punto de retorno y la ventana autorizada. Activa el mantenimiento y verifica el aviso en Pages. El DBA confirma que terminaron las escrituras en PostgreSQL y Storage, incluidas las operaciones privadas. Registra la hora de suspensión y verifica que el respaldo en R2 empezó después.
2. **Publicar y reabrir.** El CD coordinado publica primero en Render, tras aplicar el proceso de Pre-Deploy, y después en Pages desde la misma revisión. Con las escrituras aún suspendidas, DBA y QA verifican la revisión de Alembic y las sondas internas. Una vez autorizada la reapertura, se desactiva el mantenimiento y se registra T0, la hora efectiva de reapertura.
3. **Comprobar.** Verifica web y API, GET y HEAD de ambas sondas, CORS y Smoke de lectura. Completa los casos críticos que requieren navegador o sesión autorizada. Registra métricas de las dos horas desde T0, versiones y conciliación de datos y adjuntos.
4. **Resolver.** Ante un fallo crítico, una migración inesperada o una inconsistencia de datos, escala el incidente y aplica el procedimiento de retorno si está autorizado.

[CD coordinado](../cd-coordinado.md#operar-una-candidata-autorizada) · [Plan de retorno](../plan-implantacion.md#5-plan-de-marcha-atrás-y-gestión-de-riesgos) · [Versionamiento](../versionamiento.md)

### Decisión de liberación

| Decisión | Condición |
| --- | --- |
| Aprobación completa | La entrega cumple los requisitos acordados, los criterios operativos y el objetivo de cobertura. QA verifica la corrección de todos los defectos críticos y mayores (S1 y S2). |
| Aceptación con limitaciones | Los casos críticos están verificados y se corrigieron y comprobaron los S1. Registra cada desviación, su impacto, mitigación, responsable y condición de revisión. |
| No aprobación | Hay un S1 abierto, un riesgo de seguridad o integridad, o faltan comprobaciones que impiden aceptar la entrega. El equipo aplaza la publicación o evalúa la reversión. |

La seguridad y la integridad de datos son condiciones obligatorias para cualquier aceptación. El líder de proyecto registra la decisión, la versión, los artefactos, los entornos y el resultado por criterio.

## 7. Métricas de calidad

### Objetivos

Fija revisión, entorno, carga, muestra y ventana antes de medir. Si falta el denominador, registra «no calculable». Si el ensayo resulta insuficiente para el criterio, indica qué falta para comprobarlo.

| Medida | Objetivo y método |
| --- | --- |
| Cobertura por módulo crítico | Al menos **60 % de líneas ejecutables** cubiertas por módulo y capa. Informa ramas por separado. [Módulos críticos](../cobertura-v0.1.0.md#módulos-críticos) |
| Flujos críticos (AC-01) | **100 % aprobados, sin omisiones.** Divide los casos críticos aprobados entre los previstos. Registra fallos, omisiones y bloqueos. |
| Estabilidad HTTP (AC-02) | **Menos del 1 % de errores inesperados** en las dos horas desde T0. Divide los 5xx y 4xx inesperados confirmados entre el total de solicitudes. [Medición en Render](../despliegue-nube.md#medición-de-errores-http) |
| Rendimiento por operación (AC-03) | **Menos de 2 s** para crear una tarea, unirse a un grupo y subir un archivo, cada operación por separado. Registra tamaño del archivo, ambiente, concurrencia y muestra. [RNF-012](../RNF/RNF-012.md) |
| Disponibilidad (AC-04) | **Al menos 99 %** durante las dos horas desde T0. Calcula tiempo disponible sobre duración por monitor. Usa una resolución que permita detectar hasta 72 s de indisponibilidad y registra los periodos sin datos. [RNF-019](../RNF/RNF-019.md) |
| Integridad y versión (AC-05) | Web y API corresponden a la misma revisión. Registros y adjuntos coinciden, y Alembic está en la revisión prevista. Conserva los IDs de despliegue y el resultado de la conciliación posterior. |
| Recuperación | **RPO de 24 h y RTO de 4 h** según el plan de implantación. Registra la antigüedad del punto recuperable ante la interrupción y el tiempo hasta verificar el servicio restablecido. Describe las etapas que quedaron fuera de un ensayo parcial. [Recuperación y retorno](../plan-implantacion.md#5-plan-de-marcha-atrás-y-gestión-de-riesgos) |

En Locust, los umbrales provisionales del laboratorio son p95 inferior a 2 s y menos del 1 % de fallos en etapas estables con muestra suficiente. Evalúa por separado los umbrales de aceptación en el entorno de entrega. [Interpretar resultados de Locust](../rendimiento.md#leer-los-resultados)

### Resultados registrados

El informe de cada versión recoge qué se ejecutó, en qué entorno y con qué limitaciones. Mantén las mediciones anteriores identificadas por versión. Para consultar las pruebas de v0.2.0 y los antecedentes de cobertura, rendimiento y recuperación, abre el [informe final de verificación](informe-final-calidad.md).

### Seguimiento del ciclo

QA funcional informa defectos confirmados por cada 100 casos distintos ejecutados, proporción de correcciones verificadas y distribución de severidad. Si usa un promedio, pondera S1 a S4 con 4, 3, 2 y 1. El líder de proyecto calcula el retrabajo como las horas de corrección y reprueba sobre las horas efectivas del mismo equipo y periodo. Publica estos indicadores cuando existan registros comparables. Si hay una serie de incidentes suficiente, informa aparte la frecuencia de fallos y el tiempo medio de recuperación. Usa la misma ventana al comparar defectos detectados antes y después de publicar.

## 8. Gestión de defectos

1. **Registrar.** Incluye versión, entorno, caso o requisito, pasos, resultado esperado, resultado observado e impacto. Adjunta evidencia depurada. Si ya hay una issue, actualiza ese registro.
2. **Clasificar.** QA reproduce el fallo y determina el área, la severidad y la prioridad. Si es una mejora, un duplicado, un problema de entorno o un caso que no se pudo reproducir, documenta el motivo y qué justificaría revisarlo.
3. **Corregir y verificar.** Asigna un responsable y enlaza el PR con las pruebas. Repite el caso original y las regresiones relacionadas. Si reaparece, reabre la issue y registra el resultado.
4. **Cerrar.** Verifica la corrección en la rama o entorno que exige el criterio. Si exige publicación, confirma el resultado en producción. Las excepciones conservan responsable, impacto y siguiente acción.

| Severidad | Impacto |
| --- | --- |
| S1 · Crítico | Impide un flujo crítico, expone datos o provoca pérdida o corrupción de información. |
| S2 · Mayor | Impide usar una función importante y carece de alternativa razonable. |
| S3 · Menor | Afecta parte del flujo y existe una alternativa. |
| S4 · Trivial | Afecta la presentación sin cambiar el resultado del flujo. |

La severidad describe el impacto. La prioridad indica el orden de atención. Usa las opciones vigentes de Issues y Projects. [Estados y prioridad](../../CONTRIBUTING.md#3-añade-la-issue-al-tablero) · [Verificación y cierre](../../CONTRIBUTING.md#8-integra-y-comprueba-el-cierre)

## 9. Registros y control de cambios

| Registro | Responsable |
| --- | --- |
| Alcance de pruebas, casos, datos y criterios de aceptación | QA funcional y QA técnico. |
| Defectos, correcciones y regresiones | QA del área y quien implementa el cambio. |
| Métricas de pruebas, cobertura, rendimiento y operación | QA técnico con los resultados de QA funcional. |
| Informe de verificación y limitaciones | QA funcional y QA técnico, con revisión de ambos líderes. |
| Decisión de liberación y condiciones de aceptación | Líder de proyecto, con validación técnica. |

Trabaja en una rama basada en `develop` y abre el PR hacia esa rama. Incluye alcance, referencias y pruebas. Antes de integrar, comprueba CI, revisión por otro integrante y conversaciones resueltas. Usa un merge commit. Si cambia la revisión candidata, repite las comprobaciones afectadas y registra el cambio. La publicación en producción sigue su propia autorización. [Flujo de contribución](../../CONTRIBUTING.md) · [Índice de QA](README.md)
