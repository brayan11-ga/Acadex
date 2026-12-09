# Retiro del ambiente de producción de Acadex

## 1. Información general

El 9 de diciembre de 2026 se retiró de forma controlada el ambiente de producción de Acadex. El repositorio se conserva como evidencia académica y técnica del proyecto desarrollado en el SENA. Su incorporación al portafolio personal del líder del proyecto queda para una etapa posterior. [Issue #203](https://github.com/brayan11-ga/Acadex/issues/203)

## 2. Objetivo y motivo del retiro

El cierre de la etapa académica eliminó la necesidad de ofrecer el servicio al público. El retiro buscó reducir los costos operativos y la exposición de los servicios, y preservar los datos y adjuntos en un respaldo recuperable.

## 3. Alcance

La intervención abarcó la aplicación web, la API, el almacenamiento de datos y adjuntos, el monitoreo, los automatismos de producción y sus credenciales. Incluyó la generación, custodia y verificación del respaldo definitivo. El código fuente, su historial y los entornos de desarrollo y ensayo quedaron disponibles para consulta y uso local.

## 4. Inventario de infraestructura

| Componente | Plataforma | Función durante la operación |
| --- | --- | --- |
| Aplicación web | Cloudflare Pages | Publicación del frontend y de las funciones de Pages. |
| API | Render | Ejecución del backend FastAPI. |
| Datos y adjuntos | Supabase PostgreSQL y Storage | Persistencia de datos y almacenamiento privado de archivos. |
| Respaldos | GitHub Actions y Cloudflare R2 | Preparación de las copias y conservación en almacenamiento privado. |
| Despliegue, pruebas y versiones | GitHub Actions | CD coordinado, CI, Smoke local y automatización de releases con Release Please. |
| Monitoreo | UptimeRobot | Seguimiento del frontend y de las sondas de la API. |
| Integraciones externas | Brevo, Gmail SMTP, Gemini y Cloudflare Turnstile | Correo de recuperación, procesamiento asistido de PDF y protección de formularios. Gmail SMTP había sustituido a Brevo en producción. |

## 5. Procedimiento de retiro ejecutado

- Se generó el respaldo definitivo desde `main`, se almacenó en Cloudflare R2 y se descargó una segunda copia local. Se desactivó el workflow de respaldo tras completar esa ejecución.
- Se suspendió el backend de Render, se desactivó su Auto-Deploy y se conservó su configuración. Se pausó el proyecto de Supabase.
- Se desactivaron los despliegues automáticos de Cloudflare Pages. Luego se eliminaron 338 despliegues antiguos mediante Cloudflare CLI y se eliminó definitivamente el proyecto de Pages.
- Se desactivó el workflow de CD coordinado y se pausaron los tres monitores de UptimeRobot, conservando su historial.
- Se retiraron las credenciales y los secretos indicados en [Gestión de credenciales y seguridad](#8-gestión-de-credenciales-y-seguridad). La sesión de Cloudflare CLI se cerró al terminar las operaciones.

## 6. Respaldo definitivo y recuperación

GitHub Actions generó el respaldo en la rama `main`. La ejecución manual `48376212968` terminó correctamente. Se usó `pg_dump` 17 en formato custom para exportar el esquema `public` sin propietarios ni privilegios originales. Los archivos de Supabase Storage se copiaron con rclone. [Ejecución del respaldo](https://github.com/brayan11-ga/Acadex/actions/runs/48376212968)

La prueba de recuperación se realizó en PostgreSQL 18 mediante pgAdmin 4. La base se restauró sin errores. Se verificaron las huellas SHA256 del volcado y los adjuntos. La restauración y la comprobación de integridad abarcaron los datos respaldados. La reactivación integral de la aplicación en la nube quedó sin ensayar.

## 7. Resultados de verificación

| Indicador | Resultado |
| --- | ---: |
| Tablas recuperadas | 19 |
| Usuarios | 28 |
| Tareas | 43 |
| Grupos | 11 |
| Registros de archivos | 13 |
| Perfiles | 28 |
| Integrantes | 17 |
| Archivos físicos recuperados | 13 |
| Tamaño del volcado | 69.820 bytes |
| Tamaño de los adjuntos | 12,649 MiB |
| Archivos verificados mediante SHA256 | 14 |
| Errores de integridad | 0 |

Los 14 archivos verificados corresponden al volcado de PostgreSQL y a los 13 archivos físicos recuperados.

## 8. Gestión de credenciales y seguridad

- Se revocaron los tokens temporales y de respaldo de R2. También se eliminaron nueve secretos del repositorio correspondientes a R2 y Supabase.
- Se revocaron las credenciales de despliegue de Render y Cloudflare y se eliminaron tres secretos del entorno `production-cd`.
- El 9 de diciembre de 2026 se revocó manualmente la contraseña de aplicación de Google que Acadex utilizaba para autenticarse en Gmail SMTP.
- Se revocaron las credenciales SMTP de Acadex en Brevo y la clave de API de Acadex en Gemini. Se eliminó el widget de Cloudflare Turnstile.
- Se conservaron las credenciales de automatización de releases.

La eliminación de los secretos de GitHub correspondientes a Supabase está registrada. La revocación de las credenciales originales en Supabase queda sin confirmar.

## 9. Tratamiento y retención de datos

Se conservaron dos copias del respaldo definitivo, una en el bucket privado de Cloudflare R2 y otra descargada localmente. El acceso público al bucket quedó deshabilitado y se desactivó la regla que eliminaba los respaldos a los 30 días. Queda pendiente definir y documentar el plazo de retención, los responsables de custodia y la disposición final de ambas copias.

El repositorio y el futuro portafolio deben limitarse a evidencia técnica y resultados agregados. El acceso al respaldo y a cualquier copia restaurada se debe restringir a las personas autorizadas.

## 10. Estado de facturación

Al finalizar la suspensión, el workspace de Render estaba en el plan Hobby y registraba cero servicios activos. Existían cargos acumulados y una factura pendiente. La liquidación de las obligaciones económicas y la comprobación posterior de nuevos costos recurrentes siguen pendientes.

## 11. Estado final de los servicios

| Servicio | Estado al cierre |
| --- | --- |
| Render | Backend suspendido, Auto-Deploy desactivado y configuración conservada. |
| Supabase | Proyecto pausado y conservado. |
| Cloudflare Pages | Proyecto eliminado definitivamente tras desactivar sus automatismos y eliminar 338 despliegues antiguos. |
| Cloudflare R2 | Bucket conservado con acceso privado y sin la regla de eliminación a los 30 días. |
| UptimeRobot | Tres monitores pausados con su historial conservado. |
| GitHub Actions — Backup | Workflow desactivado tras el respaldo definitivo. |
| GitHub Actions — CD | Workflow de despliegue coordinado desactivado. |
| GitHub Actions — CI | Habilitado. |
| Smoke local | Workflow de pruebas aisladas conservado. |
| Release Please | Configuración y credenciales de automatización conservadas. |
| Gmail SMTP | Contraseña de aplicación de Google revocada manualmente el 9 de diciembre de 2026. |
| Brevo | Credenciales SMTP de Acadex revocadas. |
| Gemini | Clave de API de Acadex revocada. |
| Cloudflare Turnstile | Widget de Acadex eliminado. |

## 12. Consideraciones para una futura reactivación

1. Autorizar la reactivación, definir sus responsables y aprobar el presupuesto y el tratamiento de los datos antes de restablecer la disponibilidad pública.
2. Evaluar si se pueden reutilizar Render y Supabase. Recrear Cloudflare Pages y, si se necesita, el widget de Turnstile. Confirmar los orígenes, TLS, CORS y la configuración de correo para el nuevo entorno.
3. Emitir credenciales nuevas para las integraciones necesarias y verificar el estado de las credenciales originales de Supabase antes de autorizar su uso. Configurar los permisos mínimos y conservar los automatismos desactivados hasta aprobar su habilitación.
4. Ensayar la recuperación en aislamiento. Reconstruir roles, propietarios y privilegios según el entorno de destino. Verificar la revisión de Alembic, las políticas de acceso, el almacenamiento de adjuntos y la correspondencia entre registros y objetos.
5. Validar la aplicación de extremo a extremo en un entorno autorizado antes de abrir el acceso público. Incluir web, API, persistencia, adjuntos, correo y monitoreo, además de las integraciones que se decida habilitar.

Para planificar ese trabajo, consulta las guías de [despliegue en la nube](despliegue-nube.md), [CD coordinado](cd-coordinado.md) y [respaldo y restauración](respaldo-y-restauracion.md).

## 13. Riesgos y pendientes

| Riesgo o asunto pendiente | Seguimiento |
| --- | --- |
| Retención sin plazo definido | Acordar la vigencia, revisar los accesos y dejar constancia de la disposición final de ambas copias. |
| Reactivación accidental | Mantener desactivados los automatismos de producción y exigir autorización para restablecer servicios o ejecutar flujos de despliegue. |
| Credenciales originales de Supabase | Confirmar su estado en el proveedor sin registrar valores en el repositorio. |
| Cargos acumulados y factura pendiente | Gestionar el saldo y revisar los ciclos de facturación posteriores, incluido cualquier costo de almacenamiento que continúe. |
| Recuperación integral sin ensayar | Validar el funcionamiento conjunto de los servicios en caso de que se autorice la reactivación. |

## 14. Conclusiones

El retiro cerró la disponibilidad pública de Acadex y preservó su evidencia académica y técnica. La restauración recuperó 19 tablas sin errores y la verificación SHA256 confirmó la integridad de los 14 archivos. La política definitiva de retención, el seguimiento de facturación y una eventual validación integral en la nube quedan pendientes.
