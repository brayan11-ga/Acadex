# Cobertura previa a la liberación de Acadex v0.1.0

Medición del 03/12/2026 en `2d962f631df57543a1374b45d123f1b15fe19950`, rama `codex/32-36-preparacion-v1.0.0`. La cobertura quedó registrada como limitación en la autorización de la liberación preliminar de `v0.1.0`. [Decisión en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391528732) · [Seguimiento en #36](https://github.com/brayan11-ga/Acadex/issues/36)

**El objetivo del 60 % en módulos críticos sigue sin cumplirse.** El backend llega al 78,38 % global de líneas, pero estadísticas y prioridad queda en el 58,00 %. El frontend llega al 51,72 % global. Disponibilidad es su único módulo crítico por encima del umbral.

## Módulos críticos

| Módulo | Impacto y componentes medidos |
| --- | --- |
| Cuenta, sesión y permisos | Una regresión impediría el acceso o expondría datos de otra cuenta. Incluye alta, sesión, recuperación, perfil, JWT, controles de solicitudes y administración. En frontend incluye las rutas, el estado de sesión, los formularios y los clientes de API correspondientes. |
| Tareas y adjuntos | Son el flujo principal y afectan la integridad de tareas y archivos privados. Incluye tareas, categorías, historial, panel, calendario y almacenamiento. El servicio compartido de tareas también atiende operaciones grupales y se cuenta aquí. |
| Grupos y asignaciones | Define quién ve o modifica el trabajo de cada grupo. Incluye membresía, códigos, asignaciones, avisos grupales y las pantallas de grupo y líder. El detalle grupal también contiene controles de cronómetro y adjuntos. Se cuenta completo en este módulo. |
| Cronómetro | Una regresión puede perder o atribuir mal el tiempo. Incluye sesiones en API y persistencia, hook local, componente de cronómetro y cliente de sesiones. |
| Estadísticas y prioridad | Incide en el historial, los promedios y decisiones sobre qué tarea atender. Incluye los servicios de agregación y las pantallas de estadísticas. Las reglas faltantes de prioridad constan en la [matriz](matriz-alcance-v0.1.0.md). |
| Disponibilidad y configuración | Un fallo afecta a todos los usuarios e impide verificar la reapertura. Incluye inicio de API, configuración, sesión de BD, guardas de Alembic en la aplicación, Pages Functions y control de disponibilidad del cliente. |

El autocompletado con IA se mide como módulo complementario del backend. Los componentes de IA del frontend se contabilizan en tareas y adjuntos. «Resto medido» conserva todos los demás archivos de los ámbitos seleccionados, incluidos la landing, componentes compartidos y utilidades. Cada archivo se cuenta una vez por capa.

## Pytest y Coverage.py

Python 3.14.3, Pytest 9.1.1, Coverage.py 7.18.0. **293 pruebas aprobadas, 7 omitidas y 75 subpruebas aprobadas.** Se registraron dos advertencias de deprecación en dependencias. La corrida mide los 92 archivos Python de `backend/app`, incluidos los paquetes sin `__init__.py` y los archivos sin ejecución. La métrica de líneas cuenta líneas ejecutables. Coverage.py registró cero líneas excluidas.

| Módulo | Archivos | Líneas | Ramas | 60 % en líneas |
| --- | ---: | ---: | ---: | --- |
| Cuenta, sesión y permisos | 25 | 81,08 % (497/613) | 56,86 % | Cumple |
| Tareas y adjuntos | 21 | 73,32 % (973/1327) | 65,00 % | Cumple |
| Grupos y asignaciones | 11 | 80,62 % (233/289) | 47,22 % | Cumple |
| Cronómetro | 5 | 93,85 % (122/130) | 86,36 % | Cumple |
| Estadísticas y prioridad | 8 | 58,00 % (87/150) | 40,91 % | Debajo del objetivo |
| Disponibilidad y configuración | 7 | 84,03 % (200/238) | 60,61 % | Cumple |
| Autocompletado con IA | 5 | 83,91 % (313/373) | 71,43 % | — |
| Resto medido | 10 | 95,12 % (117/123) | 88,89 % | — |
| Total | 92 | 78,38 % (2542/3243) | 64,70 % | — |

## Vitest y V8

Node 24.13.0, pnpm 12.11.2, Vitest y proveedor V8 4.1.11. **31 archivos y 141 pruebas aprobadas.** Se midieron los 149 archivos JS/TS de `frontend/src` y `frontend/functions`, incluidos los que ninguna prueba importó. Se usó jsdom, un hilo y un límite de heap de 1.024 MiB, en secuencia con Pytest.

| Módulo | Archivos | Líneas | Ramas | Funciones | Sentencias | 60 % en líneas |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Cuenta, sesión y permisos | 32 | 53,76 % (250/465) | 49,37 % | 45,64 % | 51,16 % | Debajo del objetivo |
| Tareas y adjuntos | 19 | 58,06 % (407/701) | 60,10 % | 38,81 % | 55,67 % | Debajo del objetivo |
| Grupos y asignaciones | 18 | 28,52 % (241/845) | 29,83 % | 29,43 % | 27,78 % | Debajo del objetivo |
| Cronómetro | 4 | 44,66 % (46/103) | 44,26 % | 42,11 % | 46,96 % | Debajo del objetivo |
| Estadísticas y prioridad | 8 | 0,00 % (0/64) | 0,00 % | 0,00 % | 0,00 % | Debajo del objetivo |
| Disponibilidad y configuración | 3 | 93,51 % (72/77) | 79,37 % | 84,62 % | 87,50 % | Cumple |
| Resto medido | 65 | 81,67 % (410/502) | 76,40 % | 75,00 % | 81,46 % | — |
| Total | 149 | 51,72 % (1426/2757) | 48,49 % | 44,13 % | 50,32 % | — |

## Lectura del resultado

- #36 pide 60 % por módulo crítico y deja abierta la métrica. La comparación usa **líneas ejecutables**. Las ramas, funciones y sentencias se informan por separado. Se sumaron unidades cubiertas y totales antes de calcular cada porcentaje. La tabla redondea a dos decimales y puede diferir en 0,01 puntos de la presentación del proveedor.
- En backend, el servicio del resumen de estadísticas cubrió 6 de 46 líneas. Cuenta y grupos superan el umbral en líneas. Sus ramas alcanzan 56,86 % y 47,22 %, respectivamente.
- En frontend quedaron sin ejecución, entre otros, `Estadisticas.tsx`, `Grupos.tsx`, `TareasGrupoPage.tsx`, `RutaAdmin.tsx` y `Cronometro.tsx`. Tareas y adjuntos cubre 60,10 % de ramas y 58,06 % de líneas.
- Se omitieron dos casos de login con PostgreSQL y cinco de integración PostgreSQL. El motor Docker Linux estaba detenido y se conservó la guarda del runner Compose. La medición local usó valores sintéticos, loopback, SQLite y dobles según la suite. Las migraciones, scripts de operación, CD, Smoke y Locust quedan fuera de estos porcentajes de aplicación. Sus comprobaciones tienen [evidencia independiente](calidad-y-pruebas.md#evidencias-transferidas).
- Se mantuvieron las suites existentes. Queda pendiente resolver el umbral de #36 antes de declarar la conformidad de la liberación.

## Pruebas pendientes por criticidad

Orden propuesto. **P0** cubre exposición de datos, cambios irreversibles o bloqueo de la reapertura. **P1** cubre flujos de uso y criterios de aceptación con riesgo de regresión. **P2** amplía la evidencia en escenarios de menor riesgo. Los casos se refieren a comportamiento existente en la candidata.

| Prioridad | Brecha | Comprobación y evidencia esperada |
| --- | --- | --- |
| P0 | Sesión y acceso directo a `/admin` y al panel de líder (RF-053, RF-056–058, RNF-022/023) | Probar visitante, miembro, líder, administrador y usuario ajeno al grupo. Verificar tanto la ruta en navegador como la API. Registrar rechazos, sesión inválida y las excepciones administrativas acordadas en #32. |
| P0 | Integridad de escrituras, adjuntos privados y borrado (RF-027, RNF-020/021/028/030) | En PostgreSQL y Storage de prueba, conciliar filas y binarios después de crear, editar y borrar. Simular un fallo de escritura o almacenamiento y comprobar reversión, aviso y ausencia de objetos huérfanos. La limpieza de Storage al borrar un grupo figura como brecha de implementación. |
| P0 | Siete omisiones de PostgreSQL | Ejecutar en el runner Compose aislado los dos casos de bloqueo de login y los cinco de integración. Conservar resultados de esquema Alembic, registro y rollback, y permisos sobre adjuntos. Mantener la misma instrumentación de cobertura al repetir la medición. |
| P0 | Criterios de reapertura (RNF-009/010) | Sobre el SHA de la RC autorizada, registrar Smoke crítico, GET/HEAD, CORS, verificación de respaldo y ventana efectiva de observación. Medir el 99 % solo en el intervalo que se ratifique en #128. |
| P1 | Tareas, grupos y asignaciones (RF-012/022/024/026/042–047/051/054) | Cubrir listado vacío y con datos, salida del grupo con cancelación y confirmación, roles, pertenencia, asignaciones y persistencia tras volver a iniciar sesión. Priorizar las rutas `Grupos` y `TareasGrupoPage`, ambas con cero líneas ejecutadas. |
| P1 | Recuperación de cuenta y cronómetro (RF-019/034, RNF-025/031) | Probar recepción y uso del enlace con correo de laboratorio. En navegador, comprobar cancelación y confirmación del reinicio, pérdida de red y recuperación sin perder ni duplicar tiempo. |
| P1 | Resumen de estadísticas y tiempos por tarea (RF-017) | Probar el resumen individual con datos vacíos y conocidos y comprobar tiempos por integrante en una tarea. Acreditar cálculo, unidades y presentación en navegador. Separar las reglas de prioridad y los agregados grupales pendientes en #32. |
| P1 | Latencia y concurrencia (RNF-001/007/008/019) | Medir creación de tarea, ingreso en grupo y subida bajo carga acordada. Registrar muestra y duración. Comparar preliminarmente carga equivalente con y sin subidas y conservar límites del ensayo. |
| P2 | Usabilidad y compatibilidad (RNF-011–017) | Completar recorridos con usuarios, tamaños y navegadores acordados. Documentar tiempos, errores y limitaciones del entorno. |

Los requisitos con **implementación parcial** o **pendientes** necesitan una decisión de #32 sobre el alcance o un cambio de implementación antes de acreditar el comportamiento faltante. Mantener [#36](https://github.com/brayan11-ga/Acadex/issues/36) abierta hasta cumplir sus criterios con evidencia por módulo o registrar una resolución formal que explicite el criterio, el riesgo y la decisión. La cobertura medida en este informe conserva sus valores y omisiones en ambos casos.

## Reproducción

Usar la [instalación aislada de pruebas](calidad-y-pruebas.md#1-pruebas-con-instalación-manual) y las versiones anteriores. Instalar Coverage.py y el proveedor V8 en el entorno de auditoría sin cambiar manifiestos. En `backend` usar configuración sintética con `APP_ENV=test`, `ACADEX_RUN_POSTGRES_TESTS=0`, un destino PostgreSQL de loopback sin servicio y credenciales ficticias. El archivo de configuración de Coverage.py usa `branch = True` y `source = app` en `[run]`, e `include_namespace_packages = True` en `[report]`.

```powershell
# Desde backend, con el entorno virtual de auditoría activo
python -m coverage run --rcfile=backend.coveragerc -m pytest test tests -v -ra -p no:cacheprovider
python -m coverage json --rcfile=backend.coveragerc -o pytest-coverage.json
```

```powershell
# Desde frontend, con el proveedor V8 disponible localmente
$env:NODE_OPTIONS = '--max-old-space-size=1024'
corepack pnpm exec vitest run --pool=threads --maxWorkers=1 --no-file-parallelism --coverage.enabled --coverage.provider=v8 '--coverage.include=src/**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}' '--coverage.include=functions/**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}' --coverage.reporter=json --coverage.reporter=json-summary
```

Los registros de ejecución, JSON por archivo y asignación de archivos a módulos quedaron en `.audit-output/` del worktree.
