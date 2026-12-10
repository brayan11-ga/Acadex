# Smoke Testing de aceptación

Ejecuta la suite tras instalar, actualizar, desplegar o recuperar Acadex. Los probes HTTP cubren el arranque y los flujos críticos. Usa los resultados como evidencia de aceptación del ambiente medido.

## Ejecutar local

Requiere Git, Python 3.11 o posterior y Docker Compose con contenedores Linux. Desde la raíz, los comandos son:

~~~powershell
python -B -m unittest tools.smoke.test_contract
python -B -m tools.smoke local --timeout 8
~~~

En Linux usa `python3` con los mismos argumentos. El lanzador combina `tools/compose/docker-compose.test.yml` con `tools/compose/docker-compose.smoke.yml`. Aplica Alembic sobre PostgreSQL en tmpfs, construye el frontend con Vite y crea un proyecto único sin puertos publicados. El cliente HTTP se ejecuta dentro del laboratorio. Comprueba dos cuentas sintéticas, perfil, tareas, grupos, CORS, permisos y adjuntos. Reinicia solo la API y vuelve a iniciar sesión para confirmar que la tarea, el grupo y sus roles quedaron en PostgreSQL.

Los adjuntos del laboratorio usan tmpfs. La prueba sube, lista, descarga, compara los bytes, verifica el aislamiento y borra el archivo. La prueba de salida retira el Bearer del cliente HTTP y confirma HTTP 401. En Acadex la salida elimina el token del navegador. El cierre de sesión no revoca un JWT ya emitido.

El lanzador desmonta el proyecto y retira sus volúmenes e imágenes locales incluso si una prueba falla. Si el proceso o Docker se cierra abruptamente, comprueba el proyecto específico en `docker compose ls` antes de desmontarlo. La red interna bloquea el egreso de los procesos del laboratorio. La compilación de imágenes puede descargar dependencias ya fijadas por el proyecto.

## Ejecutar en producción

> [!IMPORTANT]
> Los comandos de esta sección se conservan como referencia histórica. La modalidad apunta a los orígenes fijos que quedaron fuera de servicio con el [retiro de producción](retiro-produccion.md) del 9 de diciembre de 2026. Para verificar Acadex, usa el [Smoke local](#ejecutar-local).

Desde la raíz, en PowerShell:

~~~powershell
python -B -m tools.smoke production --timeout 8
~~~

En Linux usa `python3`. La modalidad consulta los orígenes fijos de Pages y Render, sin redirecciones. Comprueba portada, JavaScript y CSS del mismo origen, `/_service/status`, `/maintenance/`, healthchecks GET y HEAD, y preflight CORS. Solo emite GET, HEAD y OPTIONS. La página `/maintenance/` sirve la plantilla y el estado operativo se lee en `/_service/status`.

Para comprobar perfil y tareas protegidas, proporciona un JWT vigente de una cuenta de prueba autorizada. Usa la variable temporal `ACADEX_SMOKE_BEARER_TOKEN`. En Windows PowerShell:

~~~powershell
$env:ACADEX_SMOKE_BEARER_TOKEN = [Net.NetworkCredential]::new('', (Read-Host 'Token de prueba' -AsSecureString)).Password
try { python -B -m tools.smoke production --timeout 8 } finally { Remove-Item Env:ACADEX_SMOKE_BEARER_TOKEN }
~~~

En Bash:

~~~bash
(
  read -rsp 'Token de prueba: ' ACADEX_SMOKE_BEARER_TOKEN
  printf '\n'
  export ACADEX_SMOKE_BEARER_TOKEN
  python3 -B -m tools.smoke production --timeout 8
)
~~~

Los reportes guardan códigos y observaciones acotadas. No guardan encabezados de autenticación ni cuerpos de respuesta. Si conoces el SHA completo del despliegue, añádelo con `--target-commit`. El reporte lo atribuye al operador. De lo contrario deja el commit desplegado sin verificar y registra por separado el SHA de la suite.

## Aceptación y evidencias

El comando guarda `reporte.json` y `resumen.md` en un directorio fechado bajo `tools/smoke/results/`. Usa `--output` para elegir otro directorio. El código de salida es 0 si todas las pruebas críticas pasan y 1 si alguna falla o se omite. Sin JWT autorizado, las dos consultas protegidas en producción quedan en SKIP crítico. Registra la revisión visual de forma separada.

1. Abre la portada en una ventana privada. Comprueba el encabezado, el enlace de inicio de sesión y el diseño en un ancho móvil.
2. Abre `/iniciarSesion`. Inicia sesión con una cuenta de prueba autorizada. Confirma que se muestra el panel y que el perfil corresponde a esa cuenta. Para una revisión local visible, abre un clon aparte con [Inicio Docker](inicio-docker.md). Crea la cuenta sintética solo en ese entorno.
3. Elige **Cerrar sesión** y confirma. Debe volver a `/iniciarSesion`. Recarga e intenta abrir `/panel`. Verifica la redirección o denegación de acceso y registra PASS, FAIL o SKIP. No copies tokens ni datos personales a la evidencia.

En GitHub, ejecuta **Smoke de aceptación local** de forma manual cuando el workflow esté disponible en la rama predeterminada. Selecciona la revisión a evaluar y descarga el artefacto de evidencia. El workflow tiene permisos de lectura, ejecuta solo el laboratorio local y funciona por separado del pipeline de despliegue.
