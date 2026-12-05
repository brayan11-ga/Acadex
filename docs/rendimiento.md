# Pruebas de rendimiento con Locust

La suite mide la API de Acadex sobre un PostgreSQL vacío que recibe las migraciones y una siembra sintética. Cada escenario usa un proyecto Docker distinto, una red interna sin puertos publicados y una base en memoria. El lanzador admite Docker local. El generador acepta el origen fijo de la API del laboratorio y rechaza redirecciones, otros destinos y ejecución fuera del contenedor de pruebas.

## Ejecutar

Desde la raíz, con Python 3.11 o posterior y Docker en modo Linux:

~~~powershell
python tools/performance/run.py baseline load --max-users 50 --normal-users 25
python tools/performance/run.py stress breakpoint --max-users 1000 --stage-seconds 60 --spawn-rate 25
python tools/performance/run.py spike recovery --max-users 300 --normal-users 25 --recovery-seconds 120
python tools/performance/run.py soak --max-users 25 --normal-users 25 --soak-seconds 3600
~~~

`all` ejecuta los siete perfiles en serie. Usa `--help` para consultar límites y opciones. El lanzador construye las imágenes, espera readiness y elimina la red, la base y el volumen de cuentas al cerrar. Conserva la evidencia en `tools/performance/results/`. En una interrupción abrupta, usa `docker compose ls` para identificar el proyecto descartable antes de limpiarlo.

| Perfil | Carga aplicada |
| --- | --- |
| `baseline` | Una persona concurrente para medir el costo básico. |
| `load` | Concurrencia normal configurada. |
| `stress` | Niveles 10, 25, 50, 100, 200, 300, 500, 750 y 1000 hasta el máximo elegido o la parada de seguridad. |
| `breakpoint` | Misma progresión. Termina en el primer incumplimiento de objetivos en una etapa estable con muestra suficiente. El resultado acota el límite entre niveles probados. |
| `spike` | Normal, salto al máximo con `--spike-rate` y regreso a normal. |
| `recovery` | Normal, subida al máximo al ritmo configurado y regreso a normal para medir recuperación. |
| `soak` | Carga normal sostenida durante `--soak-seconds`. |

La duración de cada etapa estable empieza al alcanzar su número de usuarios. Los tiempos y los fallos de la rampa se registran aparte. El máximo puede configurarse hasta 2000 cuentas. Los perfiles de pico y recuperación necesitan un máximo mayor que la carga normal.

## Tráfico y aislamiento

Cada persona tiene su propia cuenta, sesión, tareas y grupo. Entre acciones espera de 0,8 a 2,2 s. El flujo pondera consultas, detalles, vistas grupales, creación y edición de tareas, perfil y autenticación. La mayoría de las sesiones se prepara en la siembra. Locust ejecuta logins reales con un máximo de uno por segundo y conserva el limitador de Acadex. Un login rechazado cuenta como fallo. Así se mide la carga de una población con sesiones abiertas, con una muestra de autenticación real.

El laboratorio omite almacenamiento externo, correo y servicios de IA. El contenedor de Locust ejecuta un proceso local. Las credenciales sintéticas y los JWT permanecen en un volumen temporal. HTML y CSV contienen estadísticas, códigos y nombres de endpoints, sin cuerpos HTTP ni tokens.

## Leer los resultados

- `stages.csv` contiene percentiles p50, p95 y p99, RPS, respuestas exitosas por segundo, bytes/s, códigos HTTP, timeouts y tasa de fallos por fase y endpoint. Los percentiles usan el rango más próximo en milisegundos enteros.
- `users.csv` registra concurrencia real y objetivo. `resources.csv` registra CPU y memoria de API, PostgreSQL y Locust. Las conexiones de PostgreSQL excluyen la sonda que las cuenta. Una celda vacía indica falta de muestra.
- `config.json` guarda commit, estado del árbol de trabajo, configuración y recursos del motor Docker. El laboratorio asigna 0,85 CPU y 512 MiB a la API, 0,55 CPU y 512 MiB a PostgreSQL, y 0,50 CPU y 384 MiB a Locust. El host comparte las tres cuotas.
- `informe-locust.html`, los CSV de Locust, las gráficas SVG y `resumen.md` son complementarios. Consulta el CSV por etapa para evitar mezclar rampas, estabilidad y recuperación.

Los objetivos provisionales son **p95 < 2000 ms** y **fallos < 1 %**. Solo una etapa estable completada con al menos `--min-samples` permite evaluar esos objetivos. La mayor etapa válida dentro de objetivos acota la capacidad observada. Una meseta sugiere saturación si el nivel empeora y el throughput crece menos del 10 % al subir la concurrencia. Una advertencia de Locust o dos muestras seguidas de CPU al menos al 80 % de su cuota señalan presión del generador. Repite con más capacidad del generador antes de atribuir ese límite a la API.

La guarda corta la etapa al acumular `--bad-windows` ventanas consecutivas de readiness fallida o de saturación grave. Una ventana grave tiene p95 de al menos 6000 ms o fallos de al menos 20 %, con la mitad de las muestras mínimas y un piso de tres. Si ocurre durante el pico, reduce la carga para observar la recuperación. Si continúa en recuperación, detiene el ensayo. El tiempo de recuperación se mide desde la orden de reducir carga hasta dos ventanas estables con readiness y objetivos cumplidos después de un pico degradado.

Para comparar ejecuciones, registra el host, sus recursos libres, el commit, el perfil y sus parámetros. Repite la zona del primer incumplimiento con etapas más largas. Los resultados describen este laboratorio. Un ensayo corto de soak comprueba la ejecución del perfil. La estabilidad prolongada requiere una medición de varias horas.

Pruebas de los cálculos y perfiles sin contenedores:

~~~powershell
python -m unittest discover -s tools/performance -p "test_*.py"
~~~

[Configuración de Locust](https://docs.locust.io/en/2.43.4/configuration.html)
