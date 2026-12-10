# Versionamiento automático con Release Please

Release Please prepara un PR hacia main con la siguiente versión y el historial de cambios a partir de los commits convencionales. Cuando ese PR se integra, crea el tag y la GitHub Release preliminar. Una release identifica código; no acredita que los dos proveedores hayan terminado de desplegar.

## Activación (una sola vez)

1. Crear una GitHub App privada dedicada a Acadex, sin webhook, e instalarla únicamente en este repositorio. Permisos de repositorio: Contents, Pull requests e Issues, Read and write; Metadata, Read. No dar permisos de administración ni de workflows.
2. Crear el environment `release-automation`, restringido a main, sin revisores obligatorios. Guardar su variable `RELEASE_APP_CLIENT_ID` y su secreto `RELEASE_APP_PRIVATE_KEY` (PEM completo). No registrar ni compartir la clave privada.
3. En el ruleset **Creación autorizada de versiones**, añadir exclusivamente la GitHub App como actor de bypass. Mantener intacto **Protección de versiones Acadex** (actualización y eliminación). No conceder bypass de ramas.
4. Integrar esta configuración siguiendo el flujo develop → main. Antes de habilitarla, revisar que la versión inicial sea 0.1.0 y el tag histórico siga apuntando a a34067c1b45c471c4ec2e28bd080e2102fc1dbe1.
5. Crear la variable **de repositorio** `ACADEX_RELEASE_ENABLED=true` (no de environment) y ejecutar Release Please desde Actions seleccionando main. Revisar el resultado; no integrar automáticamente su PR.

## Uso cotidiano

Mantener issues y PR hacia develop. Usar **Create a merge commit** en todos los PR. Escribir mensajes Conventional Commits en los commits individuales (fix: para correcciones, feat: para funcionalidades; feat!: o BREAKING CHANGE: para incompatibilidades). Evitar repetir el mismo cambio como commit convencional adicional en el mensaje de merge.

Durante la fase 0.x, los cambios incompatibles aumentan la versión menor. El manifest y version.txt son gestionados por Release Please. No editar manualmente los tags ni modificar la release histórica. El PR de liberación requiere los checks y la revisión normal; la app no puede saltar esas reglas. Tras cada release, sincronizar main con develop mediante un PR de retorno con merge commit para conservar el manifest y changelog. Si solo hay documentación o mantenimiento sin cambios publicables, puede no generarse PR.

Tras el [retiro de producción](retiro-produccion.md) del 9 de diciembre de 2026, se conservan Release Please, CI y el workflow de Smoke local. Render quedó suspendido con Auto-Deploy desactivado y el proyecto de Pages fue eliminado. Los respaldos automáticos y el [CD coordinado](cd-coordinado.md) se desactivaron y los monitores quedaron pausados. La publicación de una versión en GitHub conserva su propio flujo de revisión.

Para pausar Release Please, cambiar ACADEX_RELEASE_ENABLED a false. Si falla, revisar Actions y la autorización de la app antes de reintentar; nunca mover un tag existente para reparar una release.
