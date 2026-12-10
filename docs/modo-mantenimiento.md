# Modo de mantenimiento

> [!NOTE]
> Este procedimiento corresponde al ambiente anterior al [retiro de producción](retiro-produccion.md) del 9 de diciembre de 2026. La suspensión de Render y la eliminación del proyecto de Pages retiraron el servicio público y su página de aviso. Para reproducir el mecanismo, prepara los dos servicios en un entorno de ensayo autorizado.

Render bloquea el tráfico público de la API. Cloudflare Pages consulta `/health/ready` desde el servidor antes de servir la aplicación. Un HTTP 503 con el marcador de la página de Acadex significa mantenimiento programado. Un 503 genérico, una respuesta inesperada o un error de red muestran indisponibilidad. Esta señal usa el mismo origen de la interfaz y funciona aunque el 503 nativo de Render carezca de CORS.

Las rutas de la aplicación devuelven HTTP 503 durante el bloqueo. La página de mantenimiento y los recursos estáticos siguen disponibles. Las pestañas visibles comprueban el estado cada 30 segundos y al volver a la pestaña. La API pública queda bloqueada desde que Render confirma la activación. Una pestaña ya abierta puede mostrar datos que recibió antes del bloqueo hasta su siguiente comprobación. Las solicitudes admitidas antes del corte y los procesos privados requieren coordinación aparte.

## Preparar y ensayar

1. En el entorno de ensayo, publica Pages desde `frontend/` con Functions y salida `dist/`. Usa `VITE_API_URL` con el origen HTTPS de la API de ensayo, sin ruta, tanto para el build como para el runtime de Pages. Si el proyecto ofrece la opción **Fail closed**, selecciónala para que un fallo del runtime no sirva la aplicación estática. Comprueba que las reglas de caché del dominio no sirvan HTML ni el estado antes de ejecutar la Function.
2. Abre `/maintenance/` en Pages y comprueba que devuelve HTTP 200 y muestra el aviso de Acadex. Esa URL siempre sirve la plantilla. Consulta el estado vigente en `/_service/status`. En Render, registra esa URL estática como página personalizada de **Maintenance Mode**. Mantén `/health/live` como comprobación de Render. Prueba primero con la modalidad desactivada.
3. Verifica que una ruta directa carga, que `GET /_service/status` en Pages devuelve HTTP 200 con `{"status":"operational"}` y que el origen de Pages está permitido por CORS. Deja una pestaña abierta con una sesión de prueba. Repite la prueba con una API de ensayo que devuelva 503 sin marcador y comprueba el aviso de indisponibilidad.

Para desarrollo normal usa `pnpm dev`. Para comprobar Functions y rutas usa un despliegue de ensayo de Pages. Para servir el build con la API y la interfaz en loopback, usa la vista previa de Vite. La vista previa estática no ejecuta Functions. [Maintenance Mode de Render](https://render.com/docs/maintenance-mode) · [Rutas de Pages Functions](https://developers.cloudflare.com/pages/functions/routing/) · [Variables de Pages](https://developers.cloudflare.com/pages/functions/bindings/#environment-variables)

## Activar y verificar

1. Confirma responsable, alcance, respaldo y mecanismo de retorno. Consulta la fecha y ventana aprobadas en [#128](https://github.com/brayan11-ga/Acadex/issues/128). La nueva ventana sigue pendiente de ratificación en el [plan](plan-implantacion.md#1-información-general-del-proyecto). Anuncia la ventana una vez aprobada y pide guardar el trabajo abierto.
2. En Render, abre **Settings → Maintenance Mode**, activa y confirma. Espera a que terminen las solicitudes admitidas antes de la activación. Coordina los procesos privados que puedan escribir durante la intervención.
3. Desde fuera de Render, comprueba que la API pública devuelve HTTP 503 para una ruta directa, para una petición con sesión y para el preflight `OPTIONS`. En Pages comprueba HTTP 503 y `{"status":"maintenance"}` en `/_service/status`. Abre una ruta interna por URL en otra pestaña y comprueba que la sesión ya abierta queda bloqueada en la siguiente comprobación.
4. Comprueba `/health/live` desde el servicio o por SSH y observa el estado interno en Render. El 503 de la URL pública no mide la salud interna. Si Pages muestra indisponibilidad durante el ensayo programado, revisa la URL y el HTML del aviso en Render antes de iniciar la intervención.

## Desactivar y recuperar

1. Desde el entorno interno confirma HTTP 200 en `/health/live` y `/health/ready`. Si readiness falla, mantén el bloqueo y aplica el procedimiento de recuperación de la intervención.
2. Desactiva **Maintenance Mode** en Render. Comprueba desde fuera que la API vuelve a responder, que el preflight devuelve los encabezados CORS esperados y que `/_service/status` en Pages vuelve a HTTP 200.
3. Verifica una ruta directa, una sesión de prueba y una operación básica. La pantalla de aviso vuelve a cargar la ruta cuando detecta la recuperación. La pestaña que tenía la aplicación abierta vuelve a montarla. Si falla una comprobación, detén el cierre y vuelve a activar el bloqueo según la ventana autorizada. Registra hora, resultado y responsable.
