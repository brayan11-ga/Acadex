# Turnstile en autenticación

El inicio de sesión, el registro y la solicitud de recuperación envían `turnstile_token` en el JSON. Usan las acciones `login`, `register` y `forgot_password`. El formulario solicita un token nuevo después de cada envío a la API. Si el widget falla o vence, ofrece un botón para volver a cargarlo.

Con `TURNSTILE_ENABLED=true`, FastAPI aplica los límites de solicitudes existentes y exige que Siteverify devuelva `success: true`, el hostname permitido y la acción del endpoint. Un token ausente, inválido, vencido o reutilizado recibe HTTP 400. Ante un fallo de Siteverify, la API devuelve HTTP 503. El contador compartido de solicitudes impide reutilizar un token durante cinco minutos, incluso si Cloudflare devuelve éxito dos veces mientras propaga el primer uso. La API guarda solo una huella del token.

El frontend de Pages no define una CSP en el repositorio. Si hay una política CSP administrada fuera del repositorio, debe permitir `https://challenges.cloudflare.com` en `script-src` y `frame-src`. [CSP de Turnstile](https://developers.cloudflare.com/turnstile/reference/content-security-policy/)

## Desarrollo y pruebas

Turnstile está desactivado por defecto. Los tests de Pytest y Vitest simulan Siteverify y el widget. Para probar el widget real en un entorno aislado, usa una clave pública oficial de prueba. Mantén la validación simulada para las pruebas de hostname y acción. La respuesta sintética de Siteverify no reproduce el contrato de las tres acciones. [Claves de prueba de Cloudflare](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)

El Smoke local y Locust ejecutan la API aislada con `TURNSTILE_ENABLED=false`. El Smoke de lectura usa un JWT ya emitido y no llama al login. `reset-password`, el restablecimiento administrativo y las sesiones vigentes conservan sus contratos.

## Activación en producción

1. Confirma en Turnstile que el widget admite `acadex-2r2.pages.dev` y revisa que Render y Pages mantengan `main` como rama de producción.
2. Coordina el cambio con la app móvil y cualquier cliente que cree cuentas, inicie sesión o solicite recuperación por API. Sus versiones actuales no generan tokens. Al activar la API, esas solicitudes reciben HTTP 400. Si el acceso móvil es obligatorio, publica una versión compatible antes de activar el backend.
3. Revisa las variables ya configuradas en Render. Debe tener `TURNSTILE_ENABLED=true`, `TURNSTILE_SECRET_KEY` y `TURNSTILE_ALLOWED_HOSTNAMES=acadex-2r2.pages.dev`. Pages debe compilar con `VITE_TURNSTILE_ENABLED=true` y `VITE_TURNSTILE_SITE_KEY`. Mantén la clave privada solo en Render.
4. En la publicación autorizada, verifica que el build de Pages con el widget esté activo antes de que Render empiece a exigir el token, o coordina una ventana para el cambio simultáneo. Los usuarios con un formulario abierto de la versión anterior deberán recargar la página.
5. Prueba los tres formularios web con una cuenta de prueba, incluido el correo de recuperación. Verifica un reintento tras un error y confirma que una solicitud sin token recibe HTTP 400. Si necesitas revertir, restaura las versiones compatibles del frontend y la API mediante el procedimiento habitual.
