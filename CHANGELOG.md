# Historial de cambios

## [0.2.0](https://github.com/brayan11-ga/Acadex/compare/v0.1.0...v0.2.0) (2026-12-05)


### Features

* incorpora el cliente móvil de Acadex ([#154](https://github.com/brayan11-ga/Acadex/issues/154)) ([0cf9ac7](https://github.com/brayan11-ga/Acadex/commit/0cf9ac76b3ef5bee0836aaf5b449d54322a9cefe))
* incorpora el cliente móvil de Acadex ([#154](https://github.com/brayan11-ga/Acadex/issues/154)) ([#155](https://github.com/brayan11-ga/Acadex/issues/155)) ([fa53d99](https://github.com/brayan11-ga/Acadex/commit/fa53d99f7d0f9ec84dda6193afba44f9cec3ae97))
* integra mejoras de tareas, priorización, cronómetro y estadísticas ([#151](https://github.com/brayan11-ga/Acadex/issues/151)) ([8661df3](https://github.com/brayan11-ga/Acadex/commit/8661df3b676f974784b208e48164f46feab15150))


### Bug Fixes

* admin ([f435dbd](https://github.com/brayan11-ga/Acadex/commit/f435dbd79696c824bd68545ffd8cf82c87e37a30))
* alembic,notificaciones,bucle de admin ([10a9f7b](https://github.com/brayan11-ga/Acadex/commit/10a9f7b6cdb2ee9a2c6cf033e9173320750e2635))
* añade rol accesible a errores del formulario ([#156](https://github.com/brayan11-ga/Acadex/issues/156)) ([2d0dea8](https://github.com/brayan11-ga/Acadex/commit/2d0dea8d21fb1967805985453c2e8372da830e28))
* correccion cronometro individual y de la pausa automatica ([b90544a](https://github.com/brayan11-ga/Acadex/commit/b90544a6f30e94452396a82d1af4730fde5b029b))
* correccion de reiniciar cronometro ([878b6e6](https://github.com/brayan11-ga/Acadex/commit/878b6e62fd128de01c77e80ac3466595993db9fd))
* correcion de boton ver detalle de panel ([48b8bda](https://github.com/brayan11-ga/Acadex/commit/48b8bdab72fabab20d2c36cf4cec241b4f04f07a))
* corrige validaciones, vencimientos y prioridad de tareas ([#156](https://github.com/brayan11-ga/Acadex/issues/156)) ([e4891d7](https://github.com/brayan11-ga/Acadex/commit/e4891d70e059008104bc07bfa42d517cc0b8f360))
* corrige validaciones, vencimientos y prioridad de tareas ([#156](https://github.com/brayan11-ga/Acadex/issues/156)) ([#157](https://github.com/brayan11-ga/Acadex/issues/157)) ([dbf6a1e](https://github.com/brayan11-ga/Acadex/commit/dbf6a1ef21523c017abbb2240b1da20b0c044b69))

## v0.1.0 (03/12/2026)

Primera versión de desarrollo de alcance limitado. GitHub publicó la liberación preliminar el 3 de diciembre de 2026 a las 15:43:19 COL. Los tags `v0.1.0` y `v0.1.0-rc.1` apuntan al commit desplegado `a34067c1b45c471c4ec2e28bd080e2102fc1dbe1`. [Release v0.1.0](https://github.com/brayan11-ga/Acadex/releases/tag/v0.1.0)

### Añadido

- Laboratorio aislado de Locust con perfiles de carga, estrés, picos, recuperación y carga sostenida, con métricas por etapa. [#116](https://github.com/brayan11-ga/Acadex/pull/116)
- Smoke HTTP de aceptación en laboratorio y comprobaciones de producción de solo lectura. [#118](https://github.com/brayan11-ga/Acadex/pull/118)
- CD manual coordinado para Render y Cloudflare Pages. Verifica el SHA, la CI, la aprobación y el respaldo de corte. Espera la reapertura antes de ejecutar el Smoke de lectura. La CI incorpora un job de contrato del CD. [#126](https://github.com/brayan11-ga/Acadex/pull/126)

### Documentación

- Plan de implantación y procedimientos de despliegue, TLS de Supabase, monitoreo, respaldo, restauración y rollback. [#127](https://github.com/brayan11-ga/Acadex/pull/127)

El commit desplegado conserva el código de aplicación y las migraciones del punto de retorno. La CI, el respaldo de corte, el CD coordinado y el Smoke automático fueron exitosos. La reapertura se registró a las 13:30:24 COL y la observación terminó a las 15:30:24 COL. [Comparación con el punto de retorno](https://github.com/brayan11-ga/Acadex/compare/843925cc8864de0f3ada7dd4b31508aed67cdf1a...a34067c1b45c471c4ec2e28bd080e2102fc1dbe1) · [Registro de implantación](docs/plan-implantacion.md#ejecución-del-03122026)

El líder del proyecto autorizó la liberación con limitaciones. Quedaron abiertos el alcance funcional ([#32](https://github.com/brayan11-ga/Acadex/issues/32)), la cobertura de módulos críticos ([#36](https://github.com/brayan11-ga/Acadex/issues/36)) y el tiempo de creación de tareas con PDF ([#131](https://github.com/brayan11-ga/Acadex/issues/131)). La evidencia del periodo de observación no acredita los umbrales de estabilidad HTTP y disponibilidad. [Decisión en #128](https://github.com/brayan11-ga/Acadex/issues/128#issuecomment-7391528732) · [Resultados de aceptación](docs/plan-implantacion.md#resultados-de-aceptación)
