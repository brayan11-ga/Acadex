# Historial de cambios

## v0.1.0 (pendiente de publicación)

Propuesta de primera versión de desarrollo de alcance limitado, pendiente de ratificación del equipo. El tag candidato propuesto es `v0.1.0-rc.1`. Tras la aceptación, se prevé publicar `v0.1.0` como liberación preliminar sobre el mismo SHA. `v1.0.0` se reserva para una futura versión estable.

### Añadido

- Laboratorio aislado de Locust con perfiles de carga, estrés, picos, recuperación y carga sostenida, con métricas por etapa. [#116](https://github.com/brayan11-ga/Acadex/pull/116)
- Smoke HTTP de aceptación en laboratorio y comprobaciones de producción de solo lectura. [#118](https://github.com/brayan11-ga/Acadex/pull/118)
- CD manual coordinado para Render y Cloudflare Pages. Verifica el SHA, la CI, la aprobación y el respaldo de corte. Espera la reapertura antes de ejecutar el Smoke de lectura. La CI incorpora un job de contrato del CD. [#126](https://github.com/brayan11-ga/Acadex/pull/126)

### Documentación

- Plan de implantación y procedimientos de despliegue, TLS de Supabase, monitoreo, respaldo, restauración y rollback. [#127](https://github.com/brayan11-ga/Acadex/pull/127)

La candidata conserva el código de aplicación de `main` y la revisión Alembic `20261115_01`. [Comparación auditada](https://github.com/brayan11-ga/Acadex/compare/843925cc8864de0f3ada7dd4b31508aed67cdf1a...2d962f631df57543a1374b45d123f1b15fe19950)

La ratificación del alcance y la cobertura de módulos críticos siguen pendientes. [Matriz de alcance](docs/matriz-alcance-v0.1.0.md) · [Informe de cobertura](docs/cobertura-v0.1.0.md)
