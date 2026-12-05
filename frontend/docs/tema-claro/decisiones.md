<!-- frontend/docs/tema-claro/decisiones.md -->
# Decisiones del tema claro

## Mecanismo (ya existe, se reutiliza)
- El tema claro se activa con la clase `html.light-mode` (ThemeContext + localStorage `acadex_dark_mode`). No crear `data-theme` ni otro mecanismo.
- Fuente de verdad de los colores: `src/styles/pixel-theme.css`. El bloque `html.light-mode` actual es lila y blanco: se reescribe con la paleta de Stitch (crema, morado, amarillo).
- Pendiente de la fase de mecanismo: script anti-parpadeo en index.html y decidir el tema inicial (ThemeContext arranca en oscuro e ignora prefers-color-scheme).
- La landing (`--landing-*`, `landing-*.css`) y el sol/luna quedan para la fase final.

## Borradores de Stitch (carpeta stitch/)
- Son referencia de colores y composición. No copiar su HTML ni sus clases.
- panel/: recuadros de "Tu carga de trabajo" con franja de color (vencidas rojo, hoy azul, 7 días morado, pendientes amarillo).
- tareas-categoria/: define colores de estado, nivel, prioridad y franja izquierda de las tarjetas.
- calendario/: define los colores de los chips por estado.
- No existe borrador de detalle de tarea, grupos ni estadísticas: se adaptan con los mismos colores semánticos.

## Qué NO copiar de los borradores
- Ítems inactivos del sidebar en beige rosado: usar el crema de superficie.
- "VENCIDA" duplicada (estado + insignia): en la app es insignia VENCIDA + estado "pendiente".
- Botón "Completar" en tareas completadas: no existe (en completadas va "Reabrir").
- Botón "Eliminar tarea" al final de la lista: en la app vive en el detalle de la tarea. Solo sirve como referencia de estilo.
- Leyenda de estados del calendario: propuesta del borrador, no existe en la app (pendiente de decidir).
- Montañas moradas del design system: en tema claro van verdes (en oscuro, moradas).
- Tipografías, esquinas, tamaños y espaciados: se mantienen los de la app.
- La barra de búsqueda se mantiene.

## Reglas de color
- Colores solo con variables; no escribir hex ni rgba nuevos en componentes.
- Estados, niveles y prioridades del claro son versiones más oscuras que las neón del oscuro (contraste mínimo 4.5:1 para texto sobre crema).
- Niveles: 1 celeste, 2 verde, 3 morado, 4 naranja, 5 rojo. Prioridad: baja celeste, media morado, alta magenta, sin prioridad gris.
- Prioridad alta (magenta) y peligro (rojo) son tokens distintos.
- Estados: pendiente amarillo, en progreso celeste, completada verde, vencida rojo, cancelada gris, y un chip neutro (crema con borde morado) para eventos sin estado.
- Sobre amarillo, siempre texto violeta oscuro.
- Los overlays de modal escritos a mano (rgba oscuro) pasan a ser variables que cambian por tema.
- Los íconos PNG del sidebar, la luna PNG y las montañas PNG son de color fijo: se tratan en la fase final.