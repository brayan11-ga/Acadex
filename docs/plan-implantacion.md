# Plan de implantación de Acadex

Este plan guía al equipo desde la preparación hasta la decisión de aceptar la entrega. Elige el entorno, asigna cada tarea y registra el resultado antes de pasar a la siguiente.

[Información general](#1-información-general) · [Roles](#2-roles) · [Checklist previo](#3-checklist-previo) · [Fases](#4-fases-del-despliegue) · [Rollback](#5-rollback) · [Aceptación](#6-aceptación)

## 1. Información general

Acadex permite organizar tareas académicas individuales y grupales. El navegador carga la interfaz web y solicita las operaciones a la API, el servicio que aplica las reglas de la aplicación. La API consulta PostgreSQL, donde se guardan los datos, y accede a los archivos adjuntos cuando corresponde. La estructura de tablas y relaciones es el **esquema**. Alembic aplica cambios versionados al esquema, llamados **migraciones**. [Arquitectura](arquitectura.md).

| Campo | Referencia |
| --- | --- |
| Entrega evaluada | `345ee08`, integrada en `main` mediante el [PR #82](https://github.com/brayan11-ga/Acadex/pull/82). |
| Evidencia operativa | 22 de noviembre de 2026. Los resultados tienen el alcance y el entorno indicados en cada ficha. |
| Aceptación académica | Pendiente de pruebas, simulacro cruzado y acta. |

| Entorno | Para qué se usa | Guía |
| --- | --- | --- |
| Desarrollo local | Iniciar interfaz, API y base en un computador. Docker Compose los inicia juntos. También existe un inicio manual por componente. | [Inicio Docker](inicio-docker.md) · [Inicio manual](inicio-manual.md) |
| Laboratorio de tres computadores | Distribuir interfaz, API y PostgreSQL en una red privada. Comprobar la comunicación y ejecutar la práctica de estrés con datos sintéticos. | [Laboratorio](laboratorio-implantacion.md) |
| Pruebas aisladas | Usar una base separada y desechable para pruebas automáticas, ensayo de migraciones o restauración. | [Pruebas con PostgreSQL](calidad-y-pruebas.md#3-backend-y-postgresql-en-el-entorno-aislado) · [Restauración](respaldo-y-restauracion.md#restaurar-y-verificar) |
| Producción | Atender usuarios reales. Pages aloja la interfaz, Render ejecuta la API, Supabase aloja los datos y los adjuntos en su servicio de archivos (Storage), y R2 recibe la copia de PostgreSQL. | [Servicios, orígenes y ajustes de nube](despliegue-nube.md#servicios-y-orígenes) |

## 2. Roles

Asigna personas o equipos a estos roles antes de la práctica. Registra la asignación en el acta de trabajo.

| Rol | Responsabilidad |
| --- | --- |
| Responsable de entrega | Aprueba la versión, la ventana de trabajo y los criterios de éxito. Autoriza continuar, detener o revertir. |
| Operador de plataforma | Prepara el entorno, publica los componentes, registra la versión activa y comprueba la salud del servicio. En laboratorio coordina el equipo que instala en cada computador. |
| Responsable de datos y copias | Identifica la base, comprueba los permisos, prepara la copia y verifica la migración o recuperación. |
| Equipo de pruebas | Ejecuta los casos funcionales y las pruebas de red y estrés. Registra resultados y defectos. |
| Equipo receptor y observador | Ejecutan y registran el simulacro cruzado. El observador documenta tiempos, desviaciones y resultado. |
| Soporte | Recibe incidencias, registra el impacto y deriva el caso a plataforma, datos o desarrollo. |

El permiso para usar Acadex, desplegar la API o modificar la base se concede por separado. Usa credenciales propias de cada entorno. Mantén contraseñas, tokens y datos personales fuera de las fichas. [Roles y custodia de secretos](despliegue-nube.md#seguridad-usuarios-y-permisos).

## 3. Checklist previo

Completa el checklist para el entorno elegido. **Comprobado** se refiere a la evidencia indicada, **configurado** a un ajuste vigente y **pendiente** a un paso sin evidencia suficiente. Antes de una nueva ejecución, valida de nuevo sus precondiciones.

| Actividad | Responsable | Criterio para continuar | Estado | Evidencia o guía |
| --- | --- | --- | --- | --- |
| Fijar versión, alcance y ventana | Responsable de entrega | Identificar el cambio a instalar, la versión anterior recuperable y quién autoriza la decisión. | Versión histórica comprobada. Datos de la próxima entrega por registrar. | [PR #82](https://github.com/brayan11-ga/Acadex/pull/82) · [Preparación de nube](despliegue-nube.md#preparar-la-entrega) |
| Preparar equipos y accesos | Operador de plataforma | Confirmar herramientas, espacio, puertos, permisos y conexión al destino correcto. | Inventario del nuevo ensayo pendiente. | [Requisitos y medición](calidad-y-pruebas.md#requisitos-y-capacidad-del-ensayo) · [Preparación del laboratorio](laboratorio-implantacion.md#antes-de-iniciar) |
| Validar el cambio | Equipo de pruebas | Los controles de la versión a publicar pasan en su entorno de prueba. | Frontend, backend y PostgreSQL aislado aprobados para `345ee08`. | [CI](calidad-y-pruebas.md#qué-ejecuta-ci) · [E01](#evidencia-del-22-de-noviembre-de-2026) |
| Preparar respaldo y retorno | Responsable de datos y copias | Identificar una copia que se pueda restaurar y qué datos cubre. Si el cambio afecta adjuntos, acordar cómo se recuperarán sus archivos. | Restauración de `public` comprobada. Recuperación de Storage pendiente. | [Respaldo](respaldo-y-restauracion.md#antes-de-la-copia) · [Rollback](#5-rollback) |
| Ensayar cambios de base, si aplican | Responsable de datos y copias | Probar sobre una copia aislada y comprobar que la API anterior puede operar durante el cambio. | Paso previo de Render (Pre-Deploy) comprobado sin revisiones nuevas. Ensayo con cambio pendiente. | [Ensayo de migración](DESPLIEGUE_ALEMBIC.md#2-ensayar-en-una-copia) |
| Acordar alcance de la prueba de estrés | Equipo de pruebas | Fijar operaciones, carga, duración, criterio de éxito y de parada antes de medir. | Pendiente de registrar. | [Ficha de estrés](laboratorio-implantacion.md#ficha-de-estrés) |

Para una recuperación, acuerda cuántos datos se podrían perder desde la última copia útil (**RPO**) y cuánto tiempo se admite para restablecer el servicio (**RTO**). Registra esos objetivos antes del simulacro. Siguen pendientes de acuerdo y medición.

## 4. Fases del despliegue

El **despliegue** instala y publica una versión para que se pueda usar. La **prueba de humo** comprueba en pocos pasos que la interfaz abre, la API responde y una operación básica funciona. Para cada actividad registra el estado del intento actual y un enlace a su evidencia.

| Momento | Actividad | Responsable | Resultado esperado | Estado o referencia |
| --- | --- | --- | --- | --- |
| Antes | Completar el checklist y preparar la copia según el alcance | Responsable de entrega y responsable de datos | Entorno autorizado, copia identificada y procedimiento de retorno disponible. | [Checklist](#3-checklist-previo) · [Copia y restauración](respaldo-y-restauracion.md) |
| Durante, local | Iniciar desde un clon limpio | Operador de plataforma | Base y servicios sanos, migración con salida `0` y tarea que persiste tras reiniciar. | Procedimiento disponible. Repetir en el [simulacro](#simulacro-cruzado-y-acta). [Arranque desde un clon limpio](calidad-y-pruebas.md#4-comprobar-el-arranque-desde-un-clon-limpio) |
| Durante, laboratorio | Iniciar PostgreSQL, API e interfaz en los computadores asignados | Equipo de laboratorio | El navegador llega a la API y la API llega a PostgreSQL en la red privada. | Resultado por incorporar. [Secuencia y ficha de red](laboratorio-implantacion.md#ficha-de-red) |
| Durante, producción | Confirmar resultados automáticos, verificar cambios de base y comprobar la publicación de cada servicio | Operador de plataforma y responsable de datos | Pre-Deploy completo, revisión esperada y servicios accesibles con la versión aprobada. | Render comprobado para `345ee08`. El despliegue de Pages se acredita en su propio historial. [Orden de instalación y publicación](despliegue-nube.md#orden-de-instalación-y-publicación) |
| Después | Comprobar salud, permisos y casos funcionales | Equipo de pruebas | La API responde, las operaciones aprobadas funcionan y los accesos indebidos se rechazan. | Pruebas puntuales comprobadas. Ver [casos de aceptación](#casos-de-aceptación). [Prueba de humo](calidad-y-pruebas.md#prueba-de-humo-y-esquema) |
| Después, laboratorio | Aplicar carga y registrar respuesta y errores | Equipo de pruebas | Comparación con los criterios acordados para cada nivel de carga. | Resultado por incorporar. [Prueba y ficha de estrés](laboratorio-implantacion.md#ficha-de-estrés) |
| Después | Revisar salud y copias. Transferir a soporte y capacitar al equipo receptor | Operador, soporte y equipo receptor | Incidencias y accesos entregados por un canal seguro, con responsables y prácticas registradas. | Registrar en el [acta](#simulacro-cruzado-y-acta). [Soporte y capacitación](despliegue-nube.md#operación-soporte-y-capacitación) |

**Continuar o detener.** Si falla la conexión, la revisión de base difiere de la esperada, falta una copia recuperable o falla un caso crítico, detén la publicación o el cierre. Registra la causa y sigue [Rollback](#5-rollback).

### Pruebas automáticas y publicación (CI/CD)

La integración continua (**CI**) prueba los cambios en los PR a `develop` o `main` y cuando se suben cambios a `main` (`push`). La entrega continua (**CD**) organiza la publicación de las versiones que superan esos controles. GitHub Actions tiene trabajos de frontend, backend y PostgreSQL aislado. También ejecuta el respaldo en un flujo automatizado aparte. [CI](calidad-y-pruebas.md#qué-ejecuta-ci) · [Workflow de respaldo](../.github/workflows/backup.yml).

Render publica la API con **After CI Checks Pass**. Antes de iniciar la API ejecuta el migrador en su paso previo, **Pre-Deploy**. Cloudflare Pages aloja la interfaz. El operador registra el despliegue y el commit activo en Pages. El modo exacto de publicación de Pages queda por confirmar. [Pre-Deploy](DESPLIEGUE_ALEMBIC.md#pre-deploy-de-render) · [Publicación en Pages](despliegue-nube.md#orden-de-instalación-y-publicación).

## 5. Rollback

Volver a una versión operativa tras un fallo se llama **rollback**. El responsable de entrega autoriza la decisión. Plataforma y datos confirman la compatibilidad antes de actuar y verifican el servicio antes de reabrir el acceso. Estas acciones son procedimientos previstos.

| Componente | Qué hacer | Cómo comprobar el retorno |
| --- | --- | --- |
| Interfaz en Pages | Selecciona el despliegue anterior aprobado. Comprueba que su configuración apunta a la API correcta. | Abre la interfaz y una ruta interna. Repite una petición del navegador a la API. [Rollback de Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/) |
| API en Render | Selecciona el artefacto anterior solo si es compatible con las variables y el esquema vigentes. | Registra el ID del despliegue, la salud y una operación sintética. **El rollback del backend no revierte el esquema ni las revisiones ya confirmadas.** [Rollback de Render](https://render.com/docs/rollbacks) |
| PostgreSQL y adjuntos | Si hay incompatibilidad, suspende escrituras y evalúa una corrección aprobada o la restauración en una base y bucket alternos. Si el destino ya recibió escrituras, inventaría y concilia esos cambios antes de redirigir la API. | Compara revisión, permisos y datos. Para adjuntos, concilia referencias y archivos. Repite el humo antes de reabrir. [Recuperación de Alembic](DESPLIEGUE_ALEMBIC.md#recuperación) · [Restauración](respaldo-y-restauracion.md#restaurar-y-verificar) |
| Desarrollo con Compose | Detén el proyecto y usa la revisión aprobada en un clon separado. Verifica compatibilidad con el volumen. Si se requiere restaurar, ensaya en un volumen distinto. | Revisa proyecto, revisión y persistencia. [Persistencia local](inicio-docker.md#4-trabaja-detén-y-vuelve-a-iniciar) |

## 6. Aceptación

El equipo de pruebas presenta evidencias por ambiente. El receptor acepta cuando pasan los casos críticos y el simulacro, no quedan defectos bloqueantes o mayores, y se asigna tratamiento a las observaciones restantes. Clasifica cada defecto por impacto como bloqueante, mayor, menor o cosmético.

### Evidencia del 22 de noviembre de 2026

| Ficha | Entorno y resultado comprobado | Límite o pendiente | Referencia |
| --- | --- | --- | --- |
| E01 · Publicación | `345ee08` se liberó mediante el PR #82. Aprobaron los trabajos de frontend, backend y PostgreSQL aislado. Render completó el despliegue y quedó `Live`. | Registrar IDs de despliegue y confirmar el SHA del artefacto de Pages en su historial. | [PR #82](https://github.com/brayan11-ga/Acadex/pull/82) · [Plataformas](despliegue-nube.md#servicios-y-orígenes) |
| E02 · Cambios de base | `python -m scripts.migrar_bd` terminó dos veces con código `0` en PostgreSQL 17.11 aislado, conservando datos y `20261018_01`. En Render, la revisión inicial y final coincidieron y apareció `Pre-deploy complete!`. | El ensayo y el Pre-Deploy partieron de la revisión objetivo. Falta ensayar una revisión nueva pendiente. | [Guía de Alembic](DESPLIEGUE_ALEMBIC.md#pre-deploy-de-render) |
| E03 · Copia y recuperación | La ejecución manual del workflow produjo `acadex_2026-11-22_1807.dump`, de 65.854 bytes. Se restauró en PostgreSQL 18.4 local y 17.11 aislado. Se verificaron 19 tablas, 23 usuarios, 26 tareas, 9 categorías y `20261018_01`. Se eliminaron los entornos temporales. | El volcado cubre `public`. Excluye los binarios de Supabase Storage y no contiene todos los roles ni la configuración global de PostgreSQL. La ejecución programada, las huellas y el tiempo del simulacro siguen pendientes. | [Política de respaldo](respaldo-y-restauracion.md#alcance-y-configuración-vigente) · [Issue #34](https://github.com/brayan11-ga/Acadex/issues/34) |
| E04 · Permisos | El rol de Render era propietario de las 19 tablas verificadas. Estaba habilitado el control de acceso por fila (**RLS**), sin políticas registradas ni aplicación forzada al propietario. `anon` y `authenticated` carecían de superusuario y de permiso para omitir RLS. | Estas consultas describen el catálogo. La comprobación de permisos efectivos queda pendiente. | [Seguridad](despliegue-nube.md#seguridad-usuarios-y-permisos) |
| E05 · Pruebas de producción | Inicio de sesión, creación y consulta de tarea, subida, vista previa, descarga y eliminación del adjunto sin borrar la tarea. Después se eliminó la tarea de prueba. `/health/live` y `/health/ready` respondieron tras el Pre-Deploy. | La salud puntual no mide disponibilidad durante un periodo. | [Casos de aceptación](#casos-de-aceptación) |

### Casos de aceptación

| ID y requisitos | Dado | Cuando | Entonces | Resultado |
| --- | --- | --- | --- | --- |
| A01 · [RF-001](RF/RF-001.md), [RF-023](RF/RF-023.md) | Cuenta sintética sin registrar | Completa el registro e inicia sesión | Se crea la cuenta y la sesión da acceso al panel | Parcial. Inicio de sesión comprobado en producción el 22 de noviembre. Falta comprobar el registro. |
| A02 · [RF-003](RF/RF-003.md), [RNF-017](RNF/RNF-017.md) | Sesión válida y datos de prueba | Crea, consulta y elimina una tarea. Antes de eliminar, recarga la vista en Chrome y Edge. | La tarea persiste con los campos guardados y desaparece al eliminarla. | Parcial. Creación, consulta y eliminación comprobadas en producción el 22 de noviembre. Falta la comprobación documentada en ambos navegadores. |
| A03 · [RF-036](RF/RF-036.md), [RF-038](RF/RF-038.md) | Grupo con líder e integrante | El líder asigna una tarea y el integrante lista sus asignaciones | Se guarda la asignación y aparece para el integrante seleccionado | Pendiente |
| A04 · [RF-053](RF/RF-053.md), [RF-058](RF/RF-058.md), [RNF-023](RNF/RNF-023.md) | Integrante sin liderazgo y usuario común sin rol administrador | Intenta abrir el panel de líder, crear o asignar una tarea grupal, expulsar un integrante, eliminar el grupo y ejecutar una operación administrativa | La interfaz restringe el acceso y la API rechaza las acciones sin modificar el grupo ni los datos | Pendiente |
| A05 · [RF-002](RF/RF-002.md) | Entorno con adjuntos y archivo de prueba | Sube, previsualiza, descarga y elimina el adjunto. Comprueba que la tarea permanece. Prueba acceso con otra cuenta. | El archivo descargado conserva su huella, el acceso no autorizado se rechaza y la tarea permanece. | Parcial. Subida, vista previa, descarga y eliminación del adjunto comprobadas en producción el 22 de noviembre. La tarea se conservó y después se eliminó. Falta la comprobación de huella y acceso con otra cuenta. |
| A06 · [RNF-009](RNF/RNF-009.md) | Observación externa y periodo previamente acordados | Registra disponibilidad durante ese periodo | Se calcula el porcentaje y se compara con el 99 % indicado por el requisito | Salud posterior al Pre-Deploy comprobada. Falta la medición del periodo. |
| A07 · [RNF-010](RNF/RNF-010.md) | Volcado y destino PostgreSQL aislado | Restaura y compara alcance, conteos, revisión y huellas del simulacro | El entorno recuperado cumple los controles y tiempos de aceptación | Restauración lógica comprobada en dos entornos el 22 de noviembre. Faltan huellas, tiempos y recuperación de Storage para el alcance completo. |
| A08 · Red | Tres computadores en la red privada del laboratorio | Prueba navegador a interfaz, navegador a API y API a PostgreSQL | Cada tramo funciona desde el equipo autorizado | Resultados por incorporar. [Ficha de red](laboratorio-implantacion.md#ficha-de-red) |
| A09 · [RNF-001](RNF/RNF-001.md), [RNF-008](RNF/RNF-008.md) | Laboratorio o entorno aislado con datos de ensayo | Ejecuta cargas crecientes sobre los flujos acordados | Latencia y errores medidos y comparados con el criterio de cada escenario | Resultados por incorporar. [Ficha de estrés](laboratorio-implantacion.md#ficha-de-estrés) |

### Simulacro cruzado y acta

1. Entrega a otro equipo este plan, el commit y una copia cifrada de datos sintéticos con su huella de origen. Una **huella** es un resumen calculado de los datos que permite comparar dos copias. Da acceso de lectura por un canal protegido.
2. El receptor instala desde cero y restaura en un entorno vacío sin ayuda del equipo autor. El observador registra arranque, revisión, permisos, conteos, huellas, humo y tiempos. [Clon limpio](calidad-y-pruebas.md#4-comprobar-el-arranque-desde-un-clon-limpio) · [Restauración](respaldo-y-restauracion.md#restaurar-y-verificar).
3. Compara la duración con el límite acordado y el RTO. Si falta una instrucción o falla una condición de salida, registra la desviación, corrige y repite antes de aceptar.

| Registro | Campos a incorporar | Estado |
| --- | --- | --- |
| Simulacro | Fecha y roles, versión, sistema y herramientas, inicio y fin, revisión, tiempos, huellas, pruebas, desviaciones, correcciones y firmas. | Pendiente. [Instalación desde cero](https://github.com/brayan11-ga/Acadex/issues/33) · [Respaldo y restauración](https://github.com/brayan11-ga/Acadex/issues/34) |
| Acta | Alcance y ambientes, resultado por caso, defectos y responsable, decisión, RPO y RTO acordados, soporte, mantenimiento, garantía si aplica y firmas. | Pendiente. |
| Entrega a soporte | Guías, capacitación, contactos, niveles de atención y recepción de accesos por canal seguro. | Por registrar. [Soporte y capacitación](despliegue-nube.md#operación-soporte-y-capacitación) |

Socializa los resultados, las incidencias y las correcciones con el equipo receptor. Excluye credenciales, cuentas reales y datos personales de las evidencias compartidas.
