# Acadex Mobile

Acadex Mobile es el cliente de Acadex para Android y web. Usa la API de Acadex para crear cuentas, iniciar sesión y consultar el panel y el perfil.

## Funcionalidades

- Registro con validación de campos y confirmación de los avisos de privacidad.
- Inicio y cierre de sesión. Android puede restaurar una sesión válida al volver a abrir la app.
- Panel con tareas completadas, actividad semanal, tarea prioritaria y próximas tareas.
- Perfil con los datos de la cuenta y la información guardada.
- Actualización del panel y del perfil al deslizar hacia abajo en Android o pulsar **Actualizar** en web.

El panel y el perfil son de consulta. Las tareas, los grupos, el calendario y el cronómetro se gestionan en la aplicación web principal.

## Tecnologías y arquitectura

El cliente usa Expo SDK 58, React Native 0.88, React Native Web y TypeScript. React Navigation organiza las pantallas públicas y las pestañas privadas. React Hook Form y Zod validan los formularios.

| Ruta | Responsabilidad |
| --- | --- |
| `App.tsx` y `src/navigation/` | Arranque, carga de fuentes, navegación y vencimiento de sesión |
| `src/auth/` | Estado de sesión con Zustand, almacenamiento con SecureStore en Android y cliente Axios |
| `src/data/` | Validación de respuestas y caché privada en memoria con TanStack Query |
| `src/screens/` | Inicio de sesión, registro, panel y perfil |
| `src/components/`, `src/theme.ts` y `assets/` | Controles compartidos, colores, marcas y fuentes locales |

El login envía las credenciales a `POST /api/v1/usuarios/login`. Antes de abrir las pestañas privadas, la app valida la sesión con `GET /api/v1/usuarios/me`. El registro usa `POST /api/v1/usuarios/` y devuelve al login. El panel y el perfil consultan `GET /api/v1/panel` y `GET /api/v1/perfiles/me` con el JWT de la sesión.

En Android, SecureStore conserva el JWT y el origen de la API que lo emitió. Al reabrir la app, el cliente comprueba el vencimiento y vuelve a consultar `/usuarios/me`. En web, el JWT vive en memoria y se pierde al recargar. Cuando cambia la sesión, la app cancela las consultas pendientes y borra la caché privada.

## Instalación y configuración

Necesitas Node.js 24, pnpm 12.11.2 y una API de Acadex de desarrollo o ensayo. Para iniciar la API localmente, sigue el [inicio manual](../docs/inicio-manual.md) o el [inicio con Docker](../docs/inicio-docker.md).

Abre una terminal en la raíz del repositorio e instala las dependencias del cliente.

```sh
cd mobile
pnpm install --frozen-lockfile
```

Copia [.env.example](.env.example) a `.env.local` y configura el origen HTTP(S) de la API. Para ejecutar el navegador y la API en el mismo equipo, usa el siguiente origen.

```dotenv
EXPO_PUBLIC_API_URL=http://localhost:8000
```

La app añade `/api/v1` a cada petición. La URL debe terminar en el host y, cuando corresponda, el puerto. `EXPO_PUBLIC_API_URL` se incorpora al bundle. Usa HTTPS para entornos remotos y mantén las credenciales y claves fuera de las variables `EXPO_PUBLIC_*`.

### Android con Expo Go

Usa una versión de Expo Go compatible con SDK 58. Si el backend corre en el equipo, configura en `.env.local` su IP de la red local, por ejemplo `http://192.168.1.20:8000`. Si inicias la API con Uvicorn, pasa esa IP a `--host`. El Compose de desarrollo publica la API solo en loopback. Conecta ambos equipos a la misma red, inicia Metro y escanea el QR desde Expo Go. [Expo Go para Android](https://expo.dev/go?device=true&platform=android&sdkVersion=58)

```sh
pnpm start --go --lan
```

### Web

```sh
pnpm exec expo start --web --localhost --port 5173
```

Abre <http://localhost:5173>. En `CORS_ORIGINS` del backend, permite el origen exacto que use el navegador, incluido el puerto. Si el frontend principal ya ocupa el puerto 5173, elige otro y añádelo a CORS. Reinicia el backend tras cambiar `CORS_ORIGINS` y Metro tras modificar `.env.local`.

## Pruebas

Ejecuta las comprobaciones desde `mobile/`.

```sh
pnpm run typecheck
pnpm exec eslint . --max-warnings 0
pnpm dlx expo-doctor
pnpm exec expo export --platform android --platform web --output-dir dist
```

La exportación escribe los bundles y recursos en `dist/`. Para probar los flujos contra la API, usa una base de ensayo y cuentas ficticias.

| Flujo | Qué comprobar |
| --- | --- |
| Registro | Las casillas empiezan desmarcadas. Un alta válida lleva al login. Un correo duplicado muestra un error. |
| Autenticación | Las credenciales válidas abren el panel. Las inválidas mantienen las pantallas públicas. |
| Sesión | En Android, vuelve a abrir Expo Go con una sesión válida. En web, recarga y comprueba que vuelves al login. |
| Consultas | Abre panel y perfil. Comprueba la carga, la actualización, los estados vacíos y el reintento tras un fallo. |
| Aislamiento | Cierra sesión y entra con otra cuenta de ensayo. El panel y el perfil deben mostrar solo los datos de esa cuenta. |

La validación automatizada de estos flujos usa una API simulada. Para comprobar el teclado, la restauración de SecureStore y el gesto de actualización, repite el recorrido con Expo Go en un teléfono Android y una cuenta de ensayo autorizada.

## Privacidad y almacenamiento

El registro enlaza dos borradores del prototipo, la política de tratamiento de datos y el aviso de cookies y almacenamiento local. Los enlaces públicos quedaron fuera de servicio con el [retiro de producción](../docs/retiro-produccion.md) del 9 de diciembre de 2026. Los textos se pueden consultar en el [código del frontend](../frontend/src/pages/LegalInformation.tsx). El aviso describe el `localStorage` del sitio web principal. Antes de usar el cliente móvil con datos reales, quedan por validar esos textos y adaptar el aviso al almacenamiento seguro en Android y a la sesión en memoria de Expo web.

Los archivos de entorno locales, las notas de trabajo y las exportaciones se mantienen fuera de Git. Las licencias de las fuentes incluidas están en [assets/fonts/](assets/fonts/).
