# CD coordinado de Acadex

> [!IMPORTANT]
> El workflow de CD coordinado se desactivó tras el retiro de producción del 9 de diciembre de 2026. Se revocaron las credenciales de despliegue de Render y Cloudflare y se eliminaron tres secretos de `production-cd`. Esta guía conserva el flujo y sus evidencias como referencia histórica. [Informe de retiro](retiro-produccion.md)

El [plan de implantación](plan-implantacion.md) define quién autoriza el corte, la recuperación y la reapertura. El CD se integró en `develop` mediante el [PR #126](https://github.com/brayan11-ga/Acadex/pull/126) y se ejecutó para la candidata `v0.1.0-rc.1` el 03/12/2026. [Registro de ejecución](#ejecución-de-v010)

## Auditoría de partida

Este registro describe la configuración comprobada antes de la intervención.

| Componente | Comprobación |
| --- | --- |
| GitHub CI | `main` exige los cuatro checks de GitHub Actions a quienes carecen de bypass. Los dos Rulesets de tags `v*` están activos. Sigue vigente la excepción administrativa temporal de `main` y tags. El push histórico de `843925c` pasó sus tres jobs de entonces. El cuarto job, **Contrato de CD y workflows**, pasó con el PR #126. [Protección de main](https://api.github.com/repos/brayan11-ga/Acadex/branches/main) · [CI histórica](https://github.com/brayan11-ga/Acadex/actions/runs/46890312636) · [CI del CD](https://github.com/brayan11-ga/Acadex/actions/runs/47007575005) |
| Respaldo | `backup.yml` tiene ejecución manual y diaria a las 02:00 COL, grupo de concurrencia propio y restricción a `main`. Genera una copia de PostgreSQL y Storage, calcula las huellas SHA-256 y publica `_SUCCESS` en R2. El paquete de `46811126827` se recuperó en aislamiento. El operador confirmó que el respaldo manual `47032965802`, exitoso a las 23:08 COL del 02/12/2026, se ejecutó después de activar SSL Enforcement. [Ejecución de respaldo](https://github.com/brayan11-ga/Acadex/actions/runs/46811126827) · [Restauración verificada](respaldo-y-restauracion.md#ensayo-con-el-paquete-real-de-r2) · [Respaldo posterior al cambio TLS](DESPLIEGUE_ALEMBIC.md#tls-de-supabase) |
| Smoke | `smoke.yml` ejecuta el laboratorio aislado por solicitud manual. El comando de producción de la suite es de solo lectura y requiere un JWT vigente para las consultas autenticadas. [Guía Smoke](smoke-aceptacion.md#ejecutar-en-producción) |
| `production-cd` | GitHub confirma cuatro revisores, `Prevent self-review`, una sola regla de rama `main` y bypass del environment desactivado. El operador confirmó el interruptor en `false` y las variables de los proveedores. [Environment](https://api.github.com/repos/brayan11-ga/Acadex/environments/production-cd) |
| Render y Pages | La consulta GET del operador confirmó los IDs activos y el SHA de retorno, los automatismos nativos de producción desactivados y cero despliegues en curso en el historial consultado. [Resultado de la validación GET](#validar-sin-desplegar) · [Registro de retorno](despliegue-nube.md#verificación-previa-del-retorno) |

### Automatismos de publicación

CI se ejecuta en PR a `develop` o `main` y en push a `main`. Smoke sigue disponible para ejecución manual en laboratorio. Antes del retiro, `backup.yml` realizaba respaldos manuales o programados en R2 y `cd.yml` coordinaba la publicación. El CD exigía despacho manual desde `main`, aprobación de `production-cd` y `ACADEX_CD_ENABLED=true`.

En la auditoría previa, el operador comprobó que GitHub carecía de webhooks de repositorio y tenía instaladas las apps Codex, Cloudflare y Render. Confirmó que Pages carecía de Deploy Hooks, que los despliegues automáticos de producción estaban desactivados en ambos proveedores y que `ACADEX_CD_ENABLED` estaba en `false`.

El operador regeneró el Deploy Hook de Render tras quedar expuesta la URL anterior. Declaró que no conoce consumidores externos. La URL del hook queda fuera del registro.

## Bloqueo previo al primer merge a main

Los disparadores nativos de Render y Pages reaccionan al cambio de `main` fuera de este workflow. `ACADEX_CD_ENABLED=false` solo bloquea el coordinador. Render en **After CI Checks Pass** todavía publica cuando la CI del merge termina en verde. `[CF-Pages-Skip]` omite el build de Pages para el commit que lleva el prefijo. No cubre Render ni un futuro merge que genere otro mensaje. [Auto-Deploy de Render](https://render.com/docs/deploys#configuring-auto-deploys) · [Integración Git de Pages](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/#skipping-a-build-via-a-commit-message)

1. En la issue de intervención, registra los IDs y el SHA de retorno confirmados. Antes de autorizar el PR de liberación, comprueba que sigan vigentes Render **Auto-Deploy: Off** y la pausa de producción en Pages. Conserva `main` como rama de producción y la integración Git.
2. Comprueba que ambos proveedores estén sin despliegues en curso y que ningún workflow, deploy hook o automatismo externo publique al cambiar `main`, mover tags o publicar releases. Mantén bloqueada la liberación si un disparador puede publicar fuera del CD.
3. La autorización para integrar a `main` y la autorización del corte se registran por separado. Para el corte, verifica el SHA final de `main`, su CI de `push` con los cuatro trabajos en verde, el tag candidato, la aprobación independiente y el respaldo de corte del mismo SHA.

## Configuración manual

| Plataforma | Configuración y comprobaciones |
| --- | --- |
| GitHub | El operador confirmó `RENDER_SERVICE_ID`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_PAGES_PROJECT` y `ACADEX_CD_ENABLED=false` en `production-cd`. Los secretos de entorno previstos son `RENDER_API_KEY`, `CLOUDFLARE_API_TOKEN` y `ACADEX_SMOKE_BEARER_TOKEN`. Mantén el interruptor en `false` hasta validar el flujo en un entorno aprobado y recibir autorización. [Environments de GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) |
| Render | Configuración confirmada por el operador: rama `main`, raíz `backend/`, Dockerfile de backend, **Auto-Deploy: Off**, sonda `/health/live` y Pre-Deploy `python -m scripts.migrar_bd`. Maintenance Mode estaba desactivado y conservaba la página de aviso de Pages. El preflight exige que el Dockerfile y el contexto resuelvan a `backend/Dockerfile` y `backend` respecto a la raíz del repositorio. La clave requiere **Services: Read** y **Deploys: Run**. [Permisos de claves](https://render.com/docs/api-keys) · [Mantenimiento](https://render.com/docs/maintenance-mode) |
| Cloudflare Pages | El operador confirmó la pausa de despliegues automáticos y el origen de Render en `VITE_API_URL`. El preflight exige una integración Git con rama de producción `main`. El token requiere **Account → Cloudflare Pages → Edit** para la cuenta del proyecto. [Control por rama](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) · [Permiso del token](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/#generate-an-api-token) |

El operador confirmó que verificó las credenciales nuevas de Render y Pages por GET y las actualizó en `production-cd`. Confirma el alcance de publicación requerido para ambas credenciales antes de autorizar el corte. Confirma también la vigencia y el uso autorizado del JWT de una cuenta de prueba. El token se entrega solo al paso Smoke. La compilación y las pruebas de PR usan runners efímeros y prescinden de credenciales de los proveedores.

## Contratos de API y publicación

| Servicio | Contrato utilizado |
| --- | --- |
| GitHub | `contents: read` consulta `main`, `GET /git/ref/tags/{tag}` y el objeto de un tag anotado con `GET /git/tags/{sha}`. `actions: read` consulta la política del environment, el historial de aprobaciones de esa ejecución, CI y el intento del respaldo. `issues: read` comprueba la issue de intervención. El coordinador usa `GITHUB_TOKEN` y no consulta GitHub Releases para autorizar la candidata. [Refs](https://docs.github.com/en/rest/git/refs#get-a-reference) · [Tags](https://docs.github.com/en/rest/git/tags#get-a-tag) · [Aprobaciones](https://docs.github.com/en/rest/actions/workflow-runs#get-the-review-history-for-a-workflow-run) |
| Render | Lee el servicio, su configuración y su historial. El único POST pide publicar el SHA con `commitId` en `/v1/services/{serviceId}/deploys`. Ante un 201 usa el ID devuelto. Ante un 202 sin cuerpo, busca una única publicación del SHA iniciada por la API y recupera el ID sin repetir el POST. Luego consulta hasta obtener `live` y comprueba `commit.id`. Ese POST no modifica Auto-Deploy. [Trigger Deploy](https://api-docs.render.com/reference/create-deploy) · [Retrieve Deploy](https://api-docs.render.com/reference/retrieve-deploy) |
| Cloudflare Pages | Wrangler `4.170.0` exige Node.js `>=22.12.0`. Publica `dist` desde `frontend/`, donde descubre `functions/`. El CD comprueba que `_routes.json` deja `/maintenance/` como ruta estática y envía `/_service/status` a Functions. Wrangler recibe `--branch main`, `--commit-hash`, `--commit-message` y `--commit-dirty=false`. El coordinador verifica los metadatos del despliegue canónico y el marcador servido por Pages. Usa el proyecto Git existente con la publicación nativa de producción desactivada. [Comando Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/pages/#pages-deploy) · [Esquema de Pages](https://developers.cloudflare.com/api/resources/pages/subresources/projects/methods/get/) |

## Operar una candidata autorizada

1. Registra en una issue abierta la intervención, aprobaciones, SHA, tag, ventana y hora límite de rollback. Marca la punta protegida de `main` con el tag Git candidato y comprueba la CI de `push` del mismo SHA. Se aceptan tags ligeros y anotados con formato `vX.Y.Z-rc.N`. No se requiere una GitHub Release. El CD vuelve a verificar el tag y `main` antes de publicar en cada proveedor.
2. Activa manualmente Maintenance Mode en Render. Verifica el aviso en Pages. El DBA confirma y registra el instante en que terminaron y quedaron suspendidas las escrituras operativas en PostgreSQL y Storage, incluidas las privadas. Solo entonces ejecuta **Respaldo diario Acadex** manualmente desde `main`. Verifica el paquete completo en R2, `_SUCCESS`, huellas y prueba de recuperación según el plan. Registra el ID de ejecución y el prefijo del paquete en la issue.
3. En **CD coordinado de producción**, selecciona `main` e indica SHA completo, tag candidato, número de issue, ID del respaldo, hora de suspensión y hora límite en ISO 8601 con zona. Un revisor distinto del despachador comprueba los datos y aprueba `production-cd`. Usa la fecha y hora límite de rollback registradas para la intervención. El respaldo debe acreditar que el intento exitoso empezó después de la suspensión, corresponde al SHA candidato y publicó el paquete y `_SUCCESS` en R2.
4. El coordinador verifica CI, tag candidato, protecciones, respaldo posterior a la suspensión y mantenimiento. Bloquea publicación previa del SHA, proveedores ocupados y automatismos competidores. Render recibe el `commitId` y ejecuta el Pre-Deploy configurado. Tras confirmar el ID y SHA del despliegue `live`, el CD publica en Pages el build del checkout exacto. Comprueba el despliegue canónico de producción y conserva ambos IDs y el punto de retorno. [Render API](https://api-docs.render.com/reference/create-deploy) · [Proyecto Pages](https://developers.cloudflare.com/api/resources/pages/subresources/projects/methods/get/)
5. Mantén las escrituras operativas suspendidas hasta la reapertura autorizada. Espera el artefacto `cd-publicacion-<id>` con `publicacion_verificada_mantenimiento_activo`. DBA y QA verifican revisión Alembic y salud **internas** y registran la autorización. DevOps quita manualmente Maintenance Mode. Registra el T0 real. El CD vuelve a leer los IDs y SHA, verifica el marcador servido por Pages, ejecuta Smoke de lectura y comprueba que ambos despliegues siguen activos.
6. Conserva `cd-evidencias-<id>` con el registro y los resultados de Smoke. Completa los [criterios de aceptación del plan](plan-implantacion.md#6-criterios-de-aceptación-y-cierre-de-la-implantación): 100 % de Smoke crítico, menos del 1 % de errores HTTP inesperados de la API pública en las dos horas desde T0, RNF-001 de menos de 2 s, RNF-009 de al menos 99 % en el periodo acordado y las firmas. El Smoke HTTP del CD cubre los casos de lectura.
7. Después de aprobar los criterios y registrar la decisión de aceptación, registra el tag de la versión y publica la GitHub Release sobre el **mismo SHA** de la candidata. La autorización expresa de #128 permitió publicar `v0.1.0` como preliminar con las limitaciones documentadas para esa intervención. El CD recibe tags candidatos. Si cambia el SHA, usa una nueva RC y repite las comprobaciones.

## Fallos y concurrencia

- GitHub mantiene una sola ejecución activa de CD. Una nueva solicitud puede reemplazar una pendiente. Evita en paralelo publicaciones manuales o hooks con credenciales ajenas al workflow.
- Si falla el corte o vence el límite, conserva el bloqueo mientras sea necesario. Antes de repetir, revisa ambos historiales y la evidencia, aunque falle una respuesta. El CD ejecuta Wrangler una vez. Wrangler puede reintentar internamente ciertos errores de Pages, por lo que el coordinador exige un único ID del SHA y un despliegue canónico coincidente antes y después del Smoke. Un SHA ya intentado requiere reconciliación manual. Los proveedores pueden seguir procesando una solicitud aceptada.
- Si el Smoke falla tras reabrir, abre la incidencia, protege las escrituras y restablece el mantenimiento según el plan. Quien dirige el corte decide el rollback a más tardar en el límite registrado para la intervención si persiste un fallo crítico, o antes si se cumplen 45 minutos de caída completa no planificada. La ampliación del mantenimiento y la recuperación de datos se autorizan por separado. El CD no ejecuta rollback ni cambia la configuración de los proveedores.

## Validar sin desplegar

El job **Contrato de CD y workflows** ejecuta los contratos simulados de CD y Smoke y valida ambos YAML con actionlint en PR hacia `develop` y `main`.

El operador aprobó la auditoría por GET de las API reales a las `2026-12-03T04:35:47.2713035+00:00` (23:35:47 COL del 02/12/2026). La consulta reprodujo las comprobaciones de configuración, historial, SHA e IDs activos de [`tools/cd/production.py`](../tools/cd/production.py). Ambos proveedores tenían el SHA `843925cc8864de0f3ada7dd4b31508aed67cdf1a`.

| Proveedor | ID activo | Auto-Deploy de producción | Despliegues revisados | En curso detectados |
| --- | --- | --- | ---: | ---: |
| Render Live | `dep-dc86l1k0916s73aqq6t0` | Off | 20 | 0 |
| Pages Production | `9640e0e2-47a0-4525-897b-c5fc81996761` | Off | 21 | 0 |

La comprobación por GET acreditó el acceso de lectura con las credenciales probadas y el estado observado en esos historiales. Los permisos de publicación se comprobaron durante la ejecución del CD.

## Ejecución de v0.1.0

El [CD 47172468522](https://github.com/brayan11-ga/Acadex/actions/runs/47172468522) publicó `a34067c1b45c471c4ec2e28bd080e2102fc1dbe1` en Render (`dep-dc8r6h3rjlhs73faucl0`) y Cloudflare Pages (`ff8bf53c-8917-440a-8b12-18b69f233780`) el 03/12/2026. El run registra la aprobación independiente de `production-cd` y conserva los artefactos `cd-publicacion-47172468522` y `cd-evidencias-47172468522`. El respaldo de corte fue [47171924375](https://github.com/brayan11-ga/Acadex/actions/runs/47171924375). El servicio reabrió a las 13:30:24 COL y el Smoke de lectura aprobó. [Registro en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7388327903)

La release preliminar se publicó a las 15:43:19 COL sobre el mismo SHA de la candidata. El plan conserva el resultado de la observación y las limitaciones de aceptación. [Release v0.1.0](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0) · [Resultados de aceptación](plan-implantacion.md#resultados-de-aceptación)
