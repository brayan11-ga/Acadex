# Historial de cambios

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
