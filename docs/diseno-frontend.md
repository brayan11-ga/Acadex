# Diseño frontend

Esta guía describe las decisiones que se observan hoy en los estilos globales. La fuente canónica de los tokens es [frontend/src/styles/global.css](../frontend/src/styles/global.css); no se debe mantener una segunda paleta manual en este documento.

## Tokens y tipografía actuales

El archivo global define una interfaz oscura por defecto y variables para el modo `html.light-mode`. Entre los grupos de tokens actuales están:

| Uso | Variables verificadas |
| --- | --- |
| Fondos y paneles | --paper, --paper-deep, --paper-soft, --panel, --panel-alt, --background |
| Texto | --ink, --ink-soft |
| Acciones y estados | --azure, --azure-soft, --mint, --amber, --coral |
| Forma y movimiento | --radius-panel, --radius-control, --radius-chip, --transition |
| Tipografía | --font-display y --font-body |

La fuente de cuerpo actual es **Inter** y la fuente de presentación es **Press Start 2P**. Usa las variables existentes en vez de codificar variantes de color, radio, tipografía o transición en cada componente cuando el token ya cubra el caso.

No hay una escala global de espaciado declarada como tokens en el stylesheet actual. Mantén el espaciado coherente con el componente o layout cercano y no inventes una escala documental hasta que se implemente y acuerde en el código.

## Componentes y estilos compartidos

- Revisa frontend/src/components, layouts y styles antes de crear un componente o una regla equivalente.
- Mantén el alcance de los estilos cerca del componente cuando no sean una decisión global. Los cambios de tokens o estilos globales deben justificarse y actualizar esta guía si cambian las convenciones descritas.
- Los estilos de página se cargan con su ruta. Importa los estilos compartidos desde el componente que los usa. El visor de adjuntos lleva su propia hoja para que abrir una tarea desde el calendario o desde la lista produzca la misma interfaz.

## Diseño adaptable

Usa `--page-gutter` para los márgenes exteriores y `--touch-target` (44 px) para los controles táctiles principales. Reserva el espacio de una pantalla una sola vez en el layout y usa relleno más pequeño dentro de las tarjetas. Permite que los hijos de Grid y Flexbox se contraigan con `minmax(0, 1fr)` o `min-width: 0`. Una cuadrícula de tarjetas puede usar `minmax(min(100%, 17rem), 1fr)` para aprovechar el espacio sin imponer un ancho mínimo superior al contenedor.

| Condición | Comportamiento |
| --- | --- |
| Hasta 1024 px | El layout privado muestra un menú desplegable en flujo. El panel principal apila sus dos tarjetas superiores. La barra pública usa su menú móvil. |
| Más de 1024 px | El layout privado muestra el sidebar lateral. En ventanas de menos de 49 rem de alto, el sidebar se desplaza con el documento. |
| Hasta 768 px | Administración coloca su navegación encima del contenido y distribuye sus botones en una cuadrícula flexible. |
| Hasta 640 px | La barra superior privada, las tarjetas de tareas y los controles que necesitan más espacio pasan a varias filas. |

La landing conserva los puntos de quiebre de sus escenas. Los módulos con requisitos propios pueden cambiar de composición según el espacio que necesitan. Usa `flex-wrap`, `auto-fit` y `auto-fill` donde el ajuste automático sea suficiente.

### Navegación y controles

- Usa los mismos enlaces en el sidebar lateral y el menú compacto. Respeta `aria-current`, el nombre del botón y el estado `aria-expanded` del menú. En compacto, Escape devuelve el foco al botón. Elegir un destino cierra el menú.
- Mantén el selector de tema y el menú de perfil en la barra superior. Da a cantidades, nombres, títulos y correos largos la posibilidad de pasar a otra línea.
- Usa controles nativos con nombre accesible, foco visible y orden de teclado coherente con el orden visual. Conserva la preferencia `prefers-reduced-motion` en las animaciones.

### Formularios, modales y contenido bidimensional

- Etiqueta cada campo. Apila campos y permite que los botones salten de línea cuando falte espacio. Conserva el tamaño del texto de entrada en pantallas táctiles.
- Usa `ModalOverlay` para diálogos superpuestos del layout. El diálogo nativo mantiene inerte el fondo, admite Escape y devuelve el foco al cerrar. Conserva el comportamiento de descarte de cada formulario. Limita la altura del contenido con `100dvh` y deja que el contenido del diálogo se desplace.
- Usa `.responsive-scroll` en el calendario y las tablas. Marca la región con un nombre accesible y `tabIndex={0}` cuando sea necesario navegarla por teclado. Mantén nombres de columnas, filas y acciones dentro de la región. Las barras de estadísticas se ajustan al tamaño disponible.
- Comprueba el ancho del documento. Si una vista desborda, corrige el ancho intrínseco o el layout que lo provoca. Reserva el desplazamiento horizontal para contenido que lo necesita, como la cuadrícula del mes o una tabla con varias columnas.

### Validación de pantallas nuevas

Prueba 320, 375, 390, 430, 768, 1024, 1280, 1440 y 1920 px CSS. Comprueba ambos temas, ventanas bajas en horizontal, teclado, tacto, movimiento reducido y contenidos largos. Recorre los estados vacíos, de carga, de error y con datos de cada rol que puede abrir la pantalla. Captura el antes y después con datos sintéticos en un entorno aislado.
