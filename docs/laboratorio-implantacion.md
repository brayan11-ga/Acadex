# Laboratorio de implantación

La práctica distribuye Acadex entre tres computadores de una red privada. El equipo registra cómo se conectaron y qué ocurrió bajo carga. Usa datos sintéticos, cuentas de ensayo y una base separada de producción.

## Antes de iniciar

1. Acuerda la red autorizada, la versión del proyecto y la distribución de equipos. La asignación sugerida es un computador para la interfaz, otro para la API y otro para PostgreSQL. Registra la asignación real en la [ficha de red](#ficha-de-red).
2. Prepara dependencias a partir de [Inicio manual](inicio-manual.md) y verifica [herramientas y capacidad](calidad-y-pruebas.md#requisitos-y-capacidad-del-ensayo). Distribuye las plantillas y credenciales de ensayo por un canal protegido.
3. Registra la dirección privada y el puerto que usará cada componente. `127.0.0.1` y `localhost` apuntan al propio computador. El [Compose local](../docker-compose.yml) publica en esa dirección. Para distribuir los servicios adapta el inicio manual a las direcciones privadas del laboratorio. Mantén los puertos de PostgreSQL accesibles solo desde la API y desde equipos de administración expresamente autorizados.
4. Acuerda qué flujos vas a verificar y los criterios de carga, éxito y parada antes de medir. Mantén las pruebas de [CI con base desechable](calidad-y-pruebas.md#3-backend-y-postgresql-en-el-entorno-aislado) en su red propia.

## Durante la práctica

### Conectar los tres computadores

1. **PostgreSQL.** Prepara una base de ensayo con la guía de [inicio manual](inicio-manual.md#2-prepara-postgresql-de-desarrollo). El responsable de datos configura la escucha en la interfaz privada del laboratorio. Limita los orígenes autorizados en `pg_hba.conf` y el firewall a los equipos acordados. Desde el computador de la API, verifica que puedes identificar la base y el usuario. Usa [los parámetros de conexión de psql](respaldo-y-restauracion.md#conexión-y-huella-reproducible). Una respuesta de red por sí sola no acredita acceso a la base.
2. **API.** En su computador configura `DB_HOST` y `DB_PORT` con la dirección y el puerto de PostgreSQL. Comprueba que estás en la base de ensayo y sigue [Migraciones locales](inicio-manual.md#5-aplica-las-migraciones-locales). Configura `CORS_ORIGINS` con la URL exacta que abrirá el navegador, incluido el puerto. CORS es la regla que permite al navegador llamar a una API que está en otra dirección. Ajusta también `FRONTEND_URL`. Desde `backend/`, con el entorno Python activo, inicia Uvicorn en la dirección privada de la API.

   ~~~bash
   python -m uvicorn app.main:app --host '<IP_PRIVADA_API>' --port '<PUERTO_API>'
   ~~~

3. **Interfaz.** En `frontend/.env.local`, configura `VITE_API_URL` con el origen de la API accesible desde el navegador. Un **origen** incluye protocolo, dirección y puerto. El cliente añade `/api/v1`. Usa [Inicio manual](inicio-manual.md#7-arranca-el-frontend-en-otra-terminal) para instalar dependencias. Si otro computador va a abrir la interfaz, arranca Vite en la dirección privada del equipo que la aloja.

   ~~~bash
   corepack pnpm dev --host '<IP_PRIVADA_INTERFAZ>' --port '<PUERTO_INTERFAZ>' --strictPort
   ~~~

4. Desde el navegador usado en la práctica, completa la [prueba de humo](calidad-y-pruebas.md#prueba-de-humo-y-esquema) con los orígenes del laboratorio. Inicia sesión y guarda una tarea sintética. Recarga y comprueba que persiste. Si un tramo falla, registra el equipo de origen, el destino y el error antes de pasar a estrés.
5. Cuando practiques respaldo, genera un [volcado manual con huella](respaldo-y-restauracion.md#copia-manual-con-huellas) de la base de ensayo y [restáuralo en una instancia aislada](respaldo-y-restauracion.md#restaurar-y-verificar). Para el ejercicio sobre automatización, compara el procedimiento manual con el [workflow versionado](respaldo-y-restauracion.md#copia-programada-o-bajo-demanda), su disparador, destino y evidencia. Mantén el resultado del ejercicio separado de la ejecución manual de producción.

### Ejecutar la prueba de estrés

Una **prueba de estrés** aumenta la carga para observar cuándo se incumple un criterio o deja de responder el sistema. Hazla en el laboratorio o en un entorno aislado. Usa una herramienta acordada por el equipo y documenta su configuración.

1. Elige un flujo representativo y registra una medición de referencia. Anota el volumen inicial de datos, la máquina que genera carga y las versiones usadas.
2. Aumenta la concurrencia por etapas. La **concurrencia** indica cuántos usuarios o solicitudes actúan a la vez. Registra solicitudes, tiempos, tasa de errores y reinicios por etapa. Anota los códigos de respuesta y los límites de la aplicación si se activan durante el ensayo.
3. Detén la prueba si alcanzas la condición acordada o el entorno deja de responder. Reduce la carga y verifica si el flujo se recupera.
4. Compara con los criterios predefinidos. [RNF-001](RNF/RNF-001.md) fija menos de dos segundos para operaciones comunes. [RNF-008](RNF/RNF-008.md) pide concurrencia sin degradación. Define antes cómo medirás cada requisito, con qué flujos y con qué criterio evaluarás la degradación. Si usas el **percentil 95 (p95)**, indica que el 95 % de las respuestas tarda ese tiempo o menos.

## Después de la práctica

- El equipo de pruebas guarda las fichas, la configuración de carga y la evidencia autorizada. Si un tramo o escenario falla, asigna la corrección y repite la comprobación afectada.
- El responsable de datos registra el resultado de la restauración, los conteos, la revisión, la comparación de huellas y el tiempo. Elimina los datos temporales conforme a la custodia acordada.
- Detén los servicios de práctica, retira los permisos temporales y enlaza los resultados que correspondan desde [Criterios de aceptación](plan-implantacion.md#6-criterios-de-aceptación-y-cierre-de-la-implantación).

## Ficha de red

**Estado:** por incorporar. Registra la distribución, incluso si no coincide con la sugerida.

| Fecha y versión | Red autorizada | Equipo observador | Evidencia |
| --- | --- | --- | --- |
| Por registrar | Por registrar | Por registrar | Por adjuntar |

| Equipo | Componente instalado | Dirección privada y puerto | Sistema y versión del componente |
| --- | --- | --- | --- |
| Computador 1 | Por registrar | Por registrar | Por registrar |
| Computador 2 | Por registrar | Por registrar | Por registrar |
| Computador 3 | Por registrar | Por registrar | Por registrar |

| Tramo | Origen y destino reales | Resultado esperado | Resultado observado e incidencia | Evidencia |
| --- | --- | --- | --- | --- |
| Navegador a interfaz | Por registrar | Carga inicial y ruta interna visibles. | Por registrar | Por adjuntar |
| Navegador a API | Por registrar | Respuesta de salud y petición real permitida desde el origen. | Por registrar | Por adjuntar |
| API a PostgreSQL | Por registrar | Base y usuario correctos. La tarea de ensayo persiste. | Por registrar | Por adjuntar |

## Ficha de estrés

**Estado:** por incorporar. Deja pendiente cualquier dato que no se midió.

| Campo | Valor |
| --- | --- |
| Fecha, versión y entorno | Por registrar |
| Flujo, herramienta y computador de carga | Por registrar |
| Volumen de datos, duración y niveles de carga previstos | Por registrar |
| Criterios de éxito y de parada | Por acordar |
| Informe, configuración y evidencia | Por adjuntar |

| Etapa | Concurrencia y duración reales | Solicitudes y errores | Latencia y criterio aplicado | Observación y decisión |
| --- | --- | --- | --- | --- |
| Referencia | Por registrar | Por registrar | Por registrar | Por registrar |
| Carga por etapa | Por registrar | Por registrar | Por registrar | Por registrar |
| Recuperación | Por registrar | Por registrar | Por registrar | Por registrar |
