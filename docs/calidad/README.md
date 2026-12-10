# Aseguramiento de calidad de Acadex

Esta área reúne los documentos que el equipo utiliza para planificar las pruebas, verificar cambios, gestionar defectos y decidir si una versión de Acadex está lista para publicarse.

## Documentos

| Documento | Qué contiene |
| --- | --- |
| [Plan de aseguramiento de calidad](plan-aseguramiento-calidad.md) | Alcance, responsabilidades, procedimientos de prueba y criterios de aceptación. |
| [Informe final de verificación](informe-final-calidad.md) | Resultados de v0.2.0, mediciones históricas, defectos resueltos y pendientes. |
| [Matriz de cumplimiento](matriz-cumplimiento.md) | Estado por requisito funcional y no funcional en el corte de v0.2.0, con pruebas y seguimiento. |

## Guías relacionadas

| Guía | Cuándo consultarla |
| --- | --- |
| [Calidad y pruebas](../calidad-y-pruebas.md) | Para preparar el entorno, elegir una suite y reproducir sus resultados. |
| [Matriz de alcance de v0.1.0](../matriz-alcance-v0.1.0.md) e [informe de cobertura](../cobertura-v0.1.0.md) | Para consultar los requisitos y resultados históricos, y el método de cobertura por módulo. |
| [Pruebas de humo](../smoke-aceptacion.md) y [rendimiento](../rendimiento.md) | Para comprobar los flujos esenciales y medir el comportamiento bajo carga. |
| [Plan de implantación](../plan-implantacion.md) y [despliegue en la nube](../despliegue-nube.md) | Para consultar el registro de publicación, reapertura y verificación del entorno retirado. |
| [Respaldo y restauración](../respaldo-y-restauracion.md) | Para comprobar las copias y ensayar la recuperación de datos y adjuntos. |
| [Guía de contribución](../../CONTRIBUTING.md) | Para registrar defectos, revisar correcciones y presentar evidencia en los cambios. |

## Cómo utilizar esta documentación

1. Antes de probar, revisar el plan y confirmar qué requisitos, versión y entornos se evaluarán.
2. Elegir las comprobaciones según el cambio. Seguir las guías de ejecución y registrar la revisión evaluada, el entorno, los resultados y la evidencia.
3. Si se encuentra un defecto, aplicar el [procedimiento de registro y verificación](plan-aseguramiento-calidad.md#8-gestión-de-defectos).
4. Antes de liberar, contrastar la evidencia de la versión con las [condiciones de aprobación](plan-aseguramiento-calidad.md#decisión-de-liberación) y dejar constancia de la decisión.
