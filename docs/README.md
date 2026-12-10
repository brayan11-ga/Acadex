# Índice de documentación

Empieza por el [README](../README.md). Para ejecutar el proyecto, elige Docker o inicio manual; para cambiarlo, sigue [CONTRIBUTING](../CONTRIBUTING.md).

Producción se retiró el 9 de diciembre de 2026. El [informe de retiro](retiro-produccion.md) describe el cierre, la recuperación del respaldo y los asuntos pendientes. Las guías de operación en la nube se conservan como referencia histórica.

## Qué mantiene cada archivo

| Documento | Responsabilidad |
| --- | --- |
| [README](../README.md) | Qué es Acadex, cómo clonar, elegir un método de inicio y encontrar las guías |
| [Inicio con Docker](inicio-docker.md) | Preparar variables, levantar el stack, comprobar servicios y conservar datos al detenerlo |
| [Inicio manual](inicio-manual.md) | PostgreSQL local, entorno Python, migraciones y terminales de backend/frontend |
| [CONTRIBUTING](../CONTRIBUTING.md) | Issue, etiquetas, Project, ramas, commits, PR, revisión y cierre |
| [Plantilla de PR](../.github/PULL_REQUEST_TEMPLATE.md) | Información mínima para revisar un cambio |
| [Formularios de issues](../.github/ISSUE_TEMPLATE) | Reportar errores, proponer funcionalidades y registrar trabajo técnico; son YAML, no Markdown |
| [Backend](../backend/README.md) | Entrada de la API, estructura y configuración de sus integraciones |
| [Frontend](../frontend/README.md) | Variables públicas, scripts disponibles y referencias de interfaz |
| [Acadex Mobile](../mobile/README.md) | Instalación, configuración, arquitectura y pruebas en Android y Expo web |
| [Base de datos](../database/README.md) | Fuente del esquema, actualización de bases existentes, administración local y guardas de pruebas |
| [Migraciones SQL históricas](../database/historico/README.md) | Archivo de los SQL manuales y notas de la transición a Alembic |
| [Migraciones y adopción de Alembic](DESPLIEGUE_ALEMBIC.md) | Estado histórico de Supabase, procedimiento de migración y adopción excepcional de bases sin historial |
| [Arquitectura](arquitectura.md) | Componentes, comunicación y organización del código |
| [Retiro de producción](retiro-produccion.md) | Informe de cierre, inventario, respaldo definitivo, seguridad, facturación y pendientes |
| [Modo de mantenimiento](modo-mantenimiento.md) | Procedimiento histórico de activación en Render, aviso de Pages y recuperación |
| [CD coordinado](cd-coordinado.md) | Procedimiento histórico de publicación, configuración, verificación de SHA y evidencias |
| [Plan de implantación](plan-implantacion.md) | Plan, ejecución y resultados de la implantación de v0.1.0 |
| [Despliegue y operación en la nube](despliegue-nube.md) | Infraestructura histórica, configuración por ambiente y procedimientos para un alta autorizada |
| [Respaldo y restauración](respaldo-y-restauracion.md) | Automatización histórica, verificación por huellas, restauración aislada y traslado de datos |
| [Respaldo manual PRE y restauración POST](guia_completa_respaldo_PRE_POST_acadex.md) | Registro histórico de dos procedimientos manuales en Supabase |
| [Laboratorio de implantación](laboratorio-implantacion.md) | Práctica en tres computadores y fichas de red y estrés |
| [Calidad y pruebas](calidad-y-pruebas.md) | Requisitos del ensayo, clon limpio, humo, entorno aislado de PostgreSQL y alcance de CI |
| [Aseguramiento de calidad](calidad/README.md) | Plan de QA, criterios de aceptación, métricas y guías de verificación |
| [Informe final de verificación](calidad/informe-final-calidad.md) | Resultados de v0.2.0, cobertura y rendimiento históricos, defectos resueltos y pendientes |
| [Matriz de cumplimiento](calidad/matriz-cumplimiento.md) | Estado de los requisitos de Acadex Web y API en el corte de v0.2.0 y pruebas que lo respaldan |
| [Product Backlog](gestion/backlog-final.md) | Avance, entregas y pendientes por módulo al 5 de diciembre de 2026 |
| [Rendimiento](rendimiento.md) | Perfiles Locust, laboratorio Docker y criterios para interpretar las métricas |
| [Smoke de aceptación](smoke-aceptacion.md) | Pruebas aisladas, procedimiento histórico de producción y revisión visual |
| [Diseño frontend](diseno-frontend.md) | Tokens, estilos y convenciones de interfaz existentes |
| [RF](RF/README.md) y sus 75 fichas | Requisitos funcionales, historias y escenarios |
| [RNF](RNF/README.md) y sus 36 fichas | Requisitos no funcionales y restricciones |
| [Decisiones sobre tareas grupales](decisiones/tareas-grupales.md) | Documento de trabajo fechado: decisiones, hallazgos y pendientes de ese momento |

Las fichas RF/RNF describen objetivos, no certifican su implementación. «Tipo de cambio» en RF clasifica una edición del requisito. Para saber si está resuelto, consulta implementación, issue, PR y pruebas.

El documento de tareas grupales contiene planes fechados y referencias históricas a archivos retirados. Contrasta sus pendientes con el código y las issues antes de iniciar trabajo.

## Cómo mantener estas guías

1. Actualiza el documento que contiene el procedimiento; en los demás, añade o corrige el enlace.
2. Comprueba comandos, rutas y variables contra los archivos del repositorio. Marca como pendiente lo que no puedas verificar.
3. Conserva los nombres exactos de etiquetas y campos de GitHub. El catálogo comprobado y los ajustes administrativos pendientes están en [CONTRIBUTING](../CONTRIBUTING.md).
4. Usa ejemplos sin secretos ni datos personales. No documentes una prueba como pasada si no se ejecutó.

Las guías de inicio describen desarrollo local. Los resultados históricos de una migración o una copia restaurada no prueban el estado actual de Supabase.
