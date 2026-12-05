# Inventario actual — Tema claro de Acadex

> Ruta: `frontend/docs/tema-claro/inventario-actual.md` | Informe de investigación (sin cambios de código).

---

## 0. UBICACIÓN Y STACK

- **Rama:** `feature/tema-claro` | Último commit: `656e490`
- **Stack frontend:** React 19 + TypeScript + Vite + pnpm, enrutador `react-router-dom`, Redux Toolkit.
- **Estilos:** CSS normal en `src/styles/` (sin Tailwind/shadcn). Colores centralizados en `src/styles/pixel-theme.css` (tema oscuro por defecto).
- **Páginas clave:** `LandingPage.tsx`, `Login.tsx`, `Panel.tsx`, `Tareas.tsx`, `Calendario.tsx`, `Grupos.tsx`, `Lider.tsx`, `Admin.tsx`, `Perfil.tsx`, `Estadisticas.tsx`.
- **Comandos:** `npm run dev` (localhost:5173), `npm run test` (vitest), `npm run build`.
- **Pruebas:** 22 archivos en `frontend/test/`, ninguno depende de colores ni snapshots visuales.

---

## 1. LUNA DE LA PÁGINA DE INICIO

- **Archivos:** `src/components/landing/hero/HeroLandscape.tsx` (SVG inline), `src/components/landing/hero/useHeroMotion.ts` (GSAP), `src/styles/landing-hero.css`, `src/styles/landing-hero-scene.css`.
- **Técnica:** SVG inline con `shapeRendering="crispEdges"`; no es imagen, ni canvas, ni librería de ilustración.
- **Pixel art y nitidez:** `shapeRendering="crispEdges"` + coordenadas enteras y aristas duras. Tamaño `width: 13%`, `max-width: 112px`.
- **Colores y tamaño:** Variables en `landing-hero.css`:
  - Oscuro: `--landing-moon-base: #6658a9`, `--landing-moon-face: #8eb5ec`, `--landing-moon-light: #c1e7ff` (líneas 17-19).
  - Claro (`html.light-mode`): `#6753a5`, `#99bcea`, `#e5f2ff` (líneas 47-49).
  - Se aplican en `landing-hero-scene.css:57-60` mediante `fill`.
- **Reutilizable:** No. `HeroLandscape` no recibe props; el SVG es estático.
- **Animaciones:** GSAP mueve la luna (`x: 2, y: -4`, bucle), estrellas y baliza; resplandor con `filter: drop-shadow(0 0 18px var(--landing-glow))`.

---

## 2. SIDEBAR ACTUAL

- **Archivos:** `src/components/layout/Sidebar.tsx`, `src/styles/layout.css`.
- **Luna:** Imagen PNG fija `src/assets/backgrounds/moon-icon.png`, mostrada solo si no está colapsado (línea 80 de Sidebar.tsx). Estilo `.pixel-logo-moon` en `layout.css:121-128`.
- **Fondo (montañas):** `src/assets/backgrounds/sidebar-mountains.png` superpuesto a un degradado CSS (`layout.css:18-29`). Variables del degradado en `pixel-theme.css:55-57` (oscuro) y `:97-99` (claro).
- **Íconos del menú:** PNG con color fijo en `src/assets/icons/sidebar/` (`tareas_sidebar.png`, `calendario_sidebar.png`, `estadisticas_sidebar.png`, `Ajustes_sidebar.png`). Panel y grupos usan píxeles CSS (`.pixel-grid-icono`). También Bootstrap Icons en botones de toggle.
- **Reuso:** Luna, montañas e íconos PNG solo se usan en el sidebar. No aparecen en otras pantallas.

---

## 3. MECANISMO DE TEMA

- **Existe:** `src/contexts/ThemeContext.tsx` (`ThemeProvider`). Lee `localStorage` (`acadex_dark_mode`) al iniciar; por defecto oscuro. Al togglear guarda en `localStorage` y añade/quita `html.light-mode` en `<html>`.
- **Hook:** `src/contexts/useTheme.tsx` devuelve `isDarkMode` y `toggleTheme`.
- **Botón junto a la campana:** `ThemeToggle` (`src/components/shared/ThemeToggle.tsx`) en `Topbar.tsx:34`. Alterna oscuro/claro, guarda preferencia y aplica la clase.
- **Preparado para claro:** Sí. `pixel-theme.css:63-100` y `global.css:73-98` ya definen `html.light-mode`. Varios CSS de componentes ya tienen sobrescrituras `html.light-mode`.

---

## 4. INVENTARIO DE COLORES

### Tabla por rol (variable → oscuro → claro → archivo)

| Rol | Oscuro | Claro | Archivo:línea | Centralizado | Uso |
|---|---|---|---|---|---|
| Fondo página | `#0d1526` | `#f4f0ff` | pixel-theme.css:7,64 | Sí | `.pixel-app`, `body` |
| Fondo secundario | `#070c17` | `#e8e2f8` | pixel-theme.css:8,65 | Sí | degradados |
| Superficie / tarjeta | `#151b28` | `#ffffff` | pixel-theme.css:11,68 | Sí | `.pixel-panel`, tarjetas |
| Superficie alternativa | `#1f2e52` | `#f1edfe` | pixel-theme.css:12,69 | Sí | formularios |
| Texto principal | `#f1eaff` | `#1a1528` | pixel-theme.css:14,71 | Sí | textos generales |
| Texto secundario | `#b9aee0` | `#4a4261` | pixel-theme.css:15,72 | Sí | etiquetas, placeholders |
| Texto tenue | `#7e739e` | `#756a94` | pixel-theme.css:16,73 | Sí | estados inactivos |
| Borde sutil | `rgba(255,255,255,0.08)` | `rgba(124,92,255,0.15)` | pixel-theme.css:18,75 | Sí | tarjetas, inputs |
| Borde fuerte | `#2a3548` | `#cbd5e1` | pixel-theme.css:19,76 | Sí | focos, selects |
| Acento / primario | `#7c5cff` | `#5b3df0` | pixel-theme.css:21,78 | Sí | botones, enlaces, focos |
| Acento suave | `#a68bff` | `#7c5cff` | pixel-theme.css:22,79 | Sí | hover, role-badge líder |
| Prioridad baja/media/alta | `#38bdf8` / `#5b3df0` / `#ff6fa5` | mismos | pixel-theme.css:27-29,84-87 | Sí | chips, bordes de tarjeta |
| Completada | `#45e0a8` | mismo | pixel-theme.css:32,85 | Sí | éxito, completada |
| Vencida / peligro | `#ef4444` | mismo | pixel-theme.css:33 | Sí | vencida, eliminar |
| Resumen vencidas | `#ef4444` | mismo | pixel-theme.css:36 | Sí | panel vencidas |
| Resumen hoy | `#2452fb` | mismo | pixel-theme.css:37 | Sí | panel hoy |
| Resumen semana | `#a78bfa` | mismo | pixel-theme.css:38 | Sí | panel 7 días |
| Resumen pendientes | `#fbbf24` | mismo | pixel-theme.css:39 | Sí | panel pendientes (amarillo = atención) |
| Niveles 1-5 | `#3ecbf0`,`#57d68d`,`#a374f2`,`#f2a33e`,`#f24e4e` | mismos | pixel-theme.css:42-46,90-94 | Sí | dificultad, insignias |

### Colores hardcodeados (más críticos)
- `contenido-tareas.css:102-103,107-108`: `#ff4d6d`, `rgba(255,77,109,0.4/0.12)` (botón peligro).
- `tareas.css:11,32`: `rgba(7,12,23,0.85)` (overlay modal oscuro, hardcodeado).
- `tareas.css:166,433-434`: fallback `#b42336` (error).
- `admin.css:195`, `lider.css:100`: `rgba(255,111,165,0.1/0.12)` (peligro).
- `group-detail.css:224,228`: `#146b51`, `#a61c37` (light-mode hardcodeado).

### Transparencias críticas (fallan en claro)
`rgba(7,12,23,0.85)` overlay modal; `rgba(0,0,0,0.4)` sombras; `rgba(255,77,109,0.4)` borde peligro; `rgba(255,111,165,0.1)` admin; `rgb(117 88 232 / 21%)` y `rgb(127 87 224 / 20%)` glow luna.

### Sombras, resplandores y bordes con color
- `layout.css:7` gradiente fondo app; `landing-hero.css:68` glow radial; `landing-hero-scene.css:53` drop-shadow luna; `layout.css:70,235` sombra sólida retro; `tareas.css:123` sombra panel; `ThemeToggle.css:36,58` sombra toggle; `global.css:121` foco `outline: 2px solid var(--azure)`.

### Íconos con colores fijos (no cambian con tema)
Todos los PNG de `src/assets/icons/sidebar/`, `src/assets/icons/ui/`, `src/assets/icons/dificultad/`, `src/assets/backgrounds/moon-icon.png`, `src/assets/backgrounds/sidebar-mountains.png`, `src/assets/logos/1.png`. El SVG de `HeroLandscape.tsx` y `ThemeToggle.tsx` SÍ usan variables CSS.

---

## 5. COLORES SEMÁNTICOS

| Concepto | Valor | Archivo | Componentes |
|---|---|---|---|
| Pendiente | `#fbbf24` | pixel-theme.css:39 | calendario.css:146, Panel.css |
| En progreso | `#38bdf8` | pixel-theme.css:27 | calendario.css:151, tareas-grupo.css:506 |
| Completada | `#45e0a8` | pixel-theme.css:32 | calendario.css:157, tareas-grupo.css:513 |
| Vencida | `#ef4444` | pixel-theme.css:33 | calendario.css:167, tarjetas.css:25, Panel.css:369 |
| Nivel 1-5 | `#3ecbf0`,`#57d68d`,`#a374f2`,`#f2a33e`,`#f24e4e` | pixel-theme.css:42-46 | detalle-tarea-grupo.css:103-106 |
| Prioridad baja/media/alta | `#38bdf8`,`#5b3df0`,`#ff6fa5` | pixel-theme.css:27-29 | tarjetas.css:22-24 |
| Insignia TUYA | `#7c5cff` / `#ffffff` | detalle-tarea-grupo.css:109-110 | detalle tarea |
| Insignia VENCIDA | `#f24e4e` | detalle-tarea-grupo.css:114-115 | detalle tarea |
| Role-badge líder | `#a68bff` texto, mix acento | tarjetas.css:37-39 | grupos |
| Role-badge miembro | `#38bdf8` | tarjetas.css:42-44 | grupos |
| Botón primario | `#7c5cff` / `#ffffff` | pixel-theme.css:102-112 | acciones principales |
| Botón éxito | `#45e0a8` | Panel.css:130-131 | completar tarea |
| Botón peligro | `#ff6fa5` o `#ff4d6d` | lider.css:93, admin.css:194 | eliminar |
| Botón deshabilitado | `opacity: 0.55` | tareas.css:278,360 | botones inactivos |
| Panel Pendientes | `#fbbf24` (borde izq 3px) | Panel.css:410 | resaltada por atención inmediata |
| Día hoy (calendario) | borde `#7c5cff`, fondo mix 15% | calendario.css:96-99 | `dia-celda.hoy` |
| Evento pendiente | `#fbbf24` | calendario.css:146 | `.estado-pendiente` |
| Evento en proceso | `#38bdf8` | calendario.css:151 | `.estado-en_proceso` |
| Evento completada | `#45e0a8` | calendario.css:157 | `.estado-completada` |
| Evento vencida | `#ef4444` | calendario.css:167 | `.estado-vencida` |
| Error | `#b42336` | tareas.css:166 | inputs inválidos, mensajes error |
| Modal overlay | `rgba(7,12,23,0.85)` | tareas.css:11,32 | fondo modal oscuro |

---

## 6. COMPONENTES COMPARTIDOS

| Componente | Ruta | ¿Usa variables de tema? | Notas para claro |
|---|---|---|---|
| ModalOverlay | `src/components/ui/ModalOverlay.tsx` + `modal-overlay.css` | Parcial | Overlay oscuro hardcodeado en `tareas.css` |
| EmptyState | `src/components/ui/EmptyState.tsx` + `empty-state.css` | Sí | |
| Skeleton | `src/components/ui/Skeleton.tsx` + `skeleton.css` | Sí | Usa `--pixel-panel-alt`, `--pixel-border` |
| ToggleVista | `src/components/ui/ToggleVista.tsx` + `toggle-vista.css` | Íconos lucide `currentColor` | |
| BarraBusqueda | `src/components/ui/BarraBusqueda.tsx` + `BarraBusqueda.css` | Ícono lucide `currentColor` | |
| ThemeToggle | `src/components/shared/ThemeToggle.tsx` + `ThemeToggle.css` | Sí | Ya soporta claro |
| Sidebar | `src/components/layout/Sidebar.tsx` + `layout.css` | Sí (fondos, bordes) | Íconos y luna PNG fijos |
| Topbar | `src/components/layout/Topbar.tsx` + `Topbar.css` | Sí | Contiene el ThemeToggle |
| Tarjeta de tarea | `src/styles/tarjetas.css` | Sí | `--tono` por estado |
| Input `.pixel-input` | `src/styles/tareas.css:497` | Sí | Placeholder, borde, fondo via variables |

---

## 7. LIBRERÍAS EXTERNAS CON COLORES PROPIOS

| Librería | Uso | Colores propios | Personalización |
|---|---|---|---|
| `chart.js` | Estadísticas | Sí | Sobreescritos en componente |
| `bootstrap-icons` | Íconos Sidebar/Topbar | Sí (`color` CSS) | Con `color`/`currentColor` |
| `lucide-react` | Íconos BarraBúsqueda, ToggleVista | Sí (`color`/`stroke`) | Con CSS `color` |
| `gsap` | Animaciones landing | No | — |
| `aos` | Animaciones scroll | No | — |
| `bootstrap` | Estilos base (limitado) | Sí | No prevalece sobre estilos propios |

---

## 8. RIESGOS PARA EL TEMA CLARO

1. Colores hardcodeados en `contenido-tareas.css`, `tareas.css`, `admin.css`, `lider.css`, `group-detail.css`.
2. Transparencias oscuras (`rgba(7,12,23,0.85)` overlay, `rgba(0,0,0,0.4)` sombras) que se ven mal en fondo claro.
3. Íconos PNG con colores fijos (sidebar, dificultad, ui, luna, montañas, logos).
4. Imagen `sidebar-mountains.png` diseñada para fondo oscuro.
5. Doble sistema de variables: `pixel-theme.css`, `global.css`, `index.css` (nombres distintos, riesgo de inconsistencia).
6. Algunos componentes no tienen bloque `html.light-mode` (ej. `contenido-tareas.css`, `lider.css`, `admin.css`).
7. Pruebas: ninguna depende de colores, así que no se rompen.

---

## 9. VIABILIDAD DEL SOL

**Sí.** La luna de la landing es un SVG inline con `shapeRendering="crispEdges"` y colores por variables CSS que ya existen en `html.light-mode` (`landing-hero.css:47-49`). La animación GSAP es genérica (clase `.landing-hero__moon`).

**Qué cambiar:**
1. Reemplazar los `<path>` de la luna en `HeroLandscape.tsx` por un sol pixel art (coordenadas enteras).
2. Definir variables de color del sol (amarillo/naranja) en `:root` y `html.light-mode` de `landing-hero.css`.
3. Ajustar `filter: drop-shadow` en `landing-hero-scene.css:53` (`--landing-glow`).
4. Opcional: renombrar clases `landing-hero__moon-*` a `landing-hero__sun-*`.

**Analogía:** Es como cambiar el dibujo de un recortable de papel pegado en una pared: el marco (SVG, variables CSS, GSAP) se queda igual, solo cambia el dibujo y los colores.

---

## Segunda pasada — Datos exactos

### 1. CONTEO REAL DE COLORES ESCRITOS A MANO (por archivo)

Se buscó con `grep` en `src/` los patrones: hex (`#[0-9a-fA-F]{3,8}`), `rgb()`, `rgba()`, `hsl()`, `hsla()`, `color-mix(`. Se excluyen las líneas que solo definen variables CSS en `pixel-theme.css`, `global.css`, `index.css` y `landing-*.css`. Se separa CSS de TSX/TS.

#### CSS — archivos con colores escritos a mano (número de ocurrencias)

| Archivo | Ocurrencias | Observación |
|---|---|---|
| `src/styles/tareas-grupo.css` | 29 | Muchos `color-mix` y hex de error/nivel |
| `src/styles/detalle-tarea-grupo.css` | 27 | `color-mix` extensivo + hex de nivel 5 (#f24e4e) |
| `src/styles/Panel.css` | 19 | Incluye hex `#45e0a8`, `#000`, variables con fallback hex |
| `src/styles/Topbar.css` | 16 | Casi todo son variables con fallback hex (`--azure: #0275ff`) |
| `src/styles/tarjetas.css` | 15 | Casi todo `color-mix` con variables |
| `src/styles/public-buttons.css` | 15 | Incluye `#fff` |
| `src/styles/group-detail.css` | 13 | Incluye `#fff`, `#c4b5fd`, `#e5e7eb`, `#7ee0bd`, `#f87171`, `#146b51`, `#a61c37` |
| `src/styles/ModalConfirmacion.css` | 12 | Incluye `#ff4d4d`, `#cc0000`, `#ff3333`, `white` |
| `src/components/service-status/service-status.css` | 11 | Hex oscuros hardcodeados (`#211941`, `#070c17`, `#544377`, `#a68bff`, `#0d1526`, `#f1eaff`, `#c4afff`, `#c4bada`) |
| `src/styles/tareas.css` | 10 | Incluye `#fff`, fallbacks `#b42336` |
| `src/styles/adjuntos-tarea.css` | 10 | Incluye `#fff`, `#ff4d6d`, `#222`, `#e9e9e9` |
| `src/styles/layout.css` | 8 | Incluye `#ffffff`, `white`, `#000000` |
| `src/styles/empty-state.css` | 8 | Casi todo variables con fallback hex |
| `src/styles/Cronometro.css` | 7 | Incluye `#ffd54a`, `#0056b3`, `#ff5c5c`, `white` |
| `src/styles/public-navbar.css` | 6 | Solo definiciones de variable (`--public-nav-*`) |
| `src/styles/estadisticas.css` | 6 | Fallbacks hex (`#ef4444`) |
| `src/styles/contenido-tareas.css` | 5 | `#ff4d6d` (×3), `rgba(255,77,109,0.4)`, `rgba(255,77,109,0.12)` |
| `src/styles/admin.css` | 5 | `#ffffff`, `#fff`, `#ff4d4d` (×2), `rgba(255,111,165,0.1)` |
| `src/styles/skeleton.css` | 4 | Fallbacks hex (`#1f2e52`, `#151b28`, `#2a3548`) |
| `src/styles/login.css` | 4 | `#f87171`, `#fecaca`, `#34d399`, `#a7f3d0` (error/salida) |
| `src/styles/create-group-modal.css` | 4 | `#8b5cf6`, `#f87171`, `#fff`, `#34d399` |
| `src/styles/join-group-modal.css` | 3 | `#f87171`, `#8b5cf6`, `#fff` |
| `src/styles/toggle-vista.css` | 2 | `color-mix` solo |
| `src/styles/route-content.css` | 2 | `color-mix` solo |
| `src/styles/Pixelhourglass.css` | 2 | `#3a3a3a`, `#ffd54a` |
| `src/styles/my-groups.css` | 2 | `#fff` |
| `src/styles/difuminado.css` | 2 | `#000` (máscaras) |
| `src/styles/BannerPrueba.css` | 2 | Fallback `#f2a33e`, `#ffffff` |
| `src/styles/legal-information.css` | 1 | `color-mix` solo |
| `src/styles/calendario.css` | 1 | `color-mix` solo |

#### TSX/TS — colores escritos a mano (style inline o constantes)

| Archivo | Ocurrencias | Detalle |
|---|---|---|
| `src/components/common/PanelNotificaciones.tsx` | 10 | `#ff4d4d` (badge no leídas), `white`, `rgba(124, 92, 255, 0.05)`, `#222`, `#777`, `#888`, `#555` (todo en `style={{}}`) |
| `src/components/lider/EstadisticasLider.tsx` | 3 | `#b9aee0`, `#f1eaff` (config chart.js ticks/título) |
| `src/components/estadisticas/ProgresoGrupoTira.tsx` | 2 | `PALETA=["#2f6fde","#e07b00","#1f9d6b","#c2398b","#7a4dd8","#0e9aa7","#b98f00","#d64545"]`, `COLOR_DESCONOCIDO="#6b7280"` |

#### Archivos excluidos (pixel-theme.css, global.css, index.css, landing-*.css)

Estos archivos contienen principalmente **definiciones de variables CSS** (`--nombre: valor;`). Conteo total de coincidencias de color (hex/rgba) sin filtrar definiciones:

| Archivo | Total coincidencias | Nota |
|---|---|---|
| `src/styles/pixel-theme.css` | 62 | Casi todo definiciones de variable (`--pixel-*`) |
| `src/styles/global.css` | 49 | Casi todo definiciones de variable (`--paper`, `--ink`, `--line`, `--azure`…) |
| `src/styles/index.css` | — | No se pudo contar con el filtro; tiene su propio sistema (`--text`, `--bg`, `--accent`, `--shadow`) |
| `src/styles/landing-hero.css` | 54 | Variables `--landing-*` en `:root` y `html.light-mode` |
| `src/styles/landing-benefits.css` | 30 | Variables en `html.light-mode` |
| `src/styles/landing-workflow.css` | 28 | Variables en `html.light-mode` |
| `src/styles/landing-problem.css` | 28 | Variables en `html.light-mode` |
| `src/styles/landing-solution.css` | 22 | Variables en `html.light-mode` |
| `src/styles/landing-cta.css` | 32 | Variables en `html.light-mode` |
| `src/styles/landing-hero-scene.css` | 1 | Solo `color-mix`/uso, no hex directo |

**Colores con nombre puro (no hex) fuera de archivos excluidos:** `white` aparece en `layout.css:168,257`, `ModalConfirmacion.css:76`, `Cronometro.css:48`, `tareas.css:658`. `currentColor` aparece en `tareas.css:261`, `detalle-tarea-grupo.css:166`, `layout.css:216`, `tareas-grupo.css:523`. `transparent` es muy frecuente (fondos de botones, máscaras, bordes de tooltips).

---

### 2. ARCHIVOS PREVIOMENTE NO LEÍDOS — COLORES ENCONTRADOS

#### PanelNotificaciones (`src/components/common/PanelNotificaciones.tsx`)
Todos los colores están en `style={{}}` inline (no hay CSS aparte):
- Badge de no leídas: `background: '#ff4d4d'`, `color: 'white'` (línea 47)
- Panel desplegable: `background: 'var(--pixel-panel, #fff)'`, `border: '2px solid var(--pixel-border-strong, #ccc)'`, `boxShadow: '0 8px 24px rgba(0,0,0,0.2)'` (líneas 67-71)
- Contador total: `color: 'var(--pixel-ink-faint, #777)'` (línea 75)
- Estado vacío: `color: 'var(--pixel-ink-faint, #777)'` (línea 81)
- Título de notificación: `color: 'var(--pixel-ink, #222)'` (línea 94)
- Fecha: `color: 'var(--pixel-ink-faint, #888)'` (línea 95)
- Detalles: `color: 'var(--pixel-ink-soft, #555)'` (línea 97)
- Fondo de notificación no leída: `rgba(124, 92, 255, 0.05)` (línea 91)

#### Calendario.tsx (líneas 1-166)
- No define colores directamente; usa clases CSS de `calendario.css`.
- Línea 99: `const claseEstado = esVencida ? 'estado-vencida' : 'estado-${estadoLimpio.replace(' ','_')}'`
  - Estados generados: `estado-pendiente`, `estado-en_proceso`, `estado-completada`, `estado-cancelada`, `estado-vencida`.
- Día de hoy: clase `hoy` (línea 93).

#### calendario.css (completo, líneas 118-170 — colores de evento)
| Clase | Fondo | Texto |
|---|---|---|
| `.estado-pendiente` | `var(--resumen-pendientes)` = `#fbbf24` (amarillo) | `var(--pixel-on-accent)` = `#ffffff` |
| `.estado-en_proceso`, `.estado-en-progreso` | `var(--pixel-baja)` = `#38bdf8` (azul) | `var(--pixel-on-accent)` = `#ffffff` |
| `.estado-completada` | `var(--pixel-completado)` = `#45e0a8` (verde) | `var(--pixel-on-accent)` = `#ffffff` |
| `.estado-cancelada` | `var(--pixel-ink-faint)` = `#7e739e` (gris) | `var(--pixel-on-accent)` = `#ffffff` |
| `.estado-vencida` | `var(--resumen-vencidas)` = `#ef4444` (rojo) | `var(--pixel-on-accent)` = `#ffffff` |
- `.dia-celda.hoy` (línea 96-99): borde `2px solid var(--pixel-accent)`, fondo `color-mix(var(--pixel-accent) 15%, var(--pixel-panel))`.

#### Estadisticas.tsx
- **No usa chart.js directamente**. Delega en componentes hijos (`MetaSemanalTira`, `TablaCategorias`, `EstadisticasGrupal`).
- `src/components/lider/EstadisticasLider.tsx:45-50` sí usa chart.js con hex hardcodeados: `ticks: { color: '#b9aee0' }`, `title: { color: '#f1eaff' }`.

#### detalle-tarea-grupo.css
Colores semánticos clave (líneas ya verificadas):
- `.detalle-tarea-insignia-tuya`: fondo `var(--pixel-accent)`, texto `var(--pixel-on-accent)` (línea 109-110)
- `.detalle-tarea-insignia-vencida`: color/borde `var(--pixel-nivel-5)` = `#f24e4e` (línea 114-115)
- `.detalle-tarea-insignia-completo`: color `var(--pixel-completado)`, fondo mix 12% (línea 407-408)
- `.detalle-tarea-insignia-pendiente`: color `var(--pixel-ink-faint)`, borde `var(--pixel-border-strong)` (línea 412-413)
- Niveles 1-5: `var(--pixel-nivel-1)` a `var(--pixel-nivel-5)` (líneas 118-122)

#### tareas-grupo.css
- `.tareas-grupo-etiqueta-tuya`: fondo `var(--pixel-accent)`, color `var(--pixel-ink)` (línea 587-588)
- `.tareas-grupo-etiqueta-vencida`: borde/color `var(--tareas-grupo-error)` (línea 592-593)
- `.tareas-grupo-nivel`: borde `var(--tareas-grupo-nivel)`, color `var(--tareas-grupo-nivel)`, fondo mix 12% (líneas 562-565)
- Prioridades: baja `#38bdf8`, media `#5b3df0`, alta `#ff6fa5` (líneas 527-536)

#### Login (`src/pages/Login.tsx` + `src/styles/login.css`)
- Usa `login.css` con variables de `global.css` (`--azure`, `--panel`, `--ink`, `--paper-deep`, `--line-strong`, `--radius-chip`, etc.)
- Hex hardcodeados en mensajes: `.form-error`: borde `#f87171`, fondo `rgba(248,113,113,0.1)`, texto `#fecaca` (líneas 129-133); `.form-success`: borde `#34d399`, fondo `rgba(52,211,153,0.1)`, texto `#a7f3d0` (líneas 135-139)
- `text-shadow: 2px 2px 0px rgba(0,0,0,0.5)` en `.login-header h1` (línea 15)

#### Register (`src/pages/Register.tsx`)
- Usa el mismo `login.css` que Login. No tiene CSS propio.

#### Perfil (`src/pages/Perfil.tsx` + `src/styles/perfil.css`)
- Usa `perfil.css` (no se leyó completo). Usa clases `pixel-btn-primario`, `pixel-btn-icono`, `pixel-perfil-input`, `pixel-switch`. No se encontraron hex hardcodeados en el TSX.

#### Admin (`src/pages/Admin.tsx` + `src/styles/admin.css`)
- Importa `pixel-theme.css` (línea 9) y `admin.css` (línea 11)
- `admin.css` hex hardcodeados: `#ffffff` (línea 176), `#fff` (línea 202), `#ff4d4d` (líneas 261, 262, 317)
- `.btn-peligro`: fondo `rgba(255,111,165,0.1)`, color `var(--pixel-alta)`, borde `1px solid var(--pixel-alta)` (líneas 194-198)

#### Lider (`src/pages/Lider.tsx` + `src/styles/group-detail.css`)
- Usa `group-detail.css`. Clase `detail-btn-danger` para eliminar grupo (línea 155).
- `group-detail.css:227-228`: en `html.light-mode`, `.detail-btn-danger` tiene `color: #a61c37` (hardcodeado).
- `group-detail.css:224`: `html.light-mode` `.role-badge--member` tiene `color: #146b51` (hardcodeado).

#### ModalOverlay (`src/components/ui/ModalOverlay.tsx` + `src/styles/modal-overlay.css`)
- `modal-overlay.css:14,25`: `background: transparent` (úsalo en dos reglas)
- El overlay oscuro real está en `src/styles/tareas.css:11,32`: `background-color: rgba(7, 12, 23, 0.85)` (hardcodeado, no cambia en modo claro).

#### Modales de formularios
- `FormularioNuevaTarea` (en `AppLayout.tsx`): overlay `pixel-tarea-form-overlay` con `background-color: rgba(7, 12, 23, 0.85)` en `tareas.css:32` (hardcodeado).
- `ModalConfirmacion` (`src/styles/ModalConfirmacion.css`): fondo `var(--pixel-panel, #151b28)`, borde `var(--pixel-border-strong, #2a3548)`, sombra `var(--pixel-accent-strong, #5b3df0)`, botón peligro `#ff4d4d`/`#cc0000`/`#ff3333`.

---

### 3. CALENDARIO — ¿QUÉ PRODUCE EL CHIP BLANCO?

En `Calendario.tsx:99`, la clase se genera así:
```ts
const claseEstado = esVencida ? 'estado-vencida' : `estado-${estadoLimpio.replace(' ','_')}`;
```
Donde `estadoLimpio` viene de `t.estado?.toLowerCase()`.

En `calendario.css` las clases definidas son:
- `.estado-pendiente` → amarillo `#fbbf24`
- `.estado-en_proceso`, `.estado-en-progreso` → azul `#38bdf8`
- `.estado-completada` → verde `#45e0a8`
- `.estado-cancelada` → gris `var(--pixel-ink-faint)`
- `.estado-vencida` → rojo `#ef4444`

**No existe ninguna clase `.estado-blanco` ni `.estado--blanco` en `calendario.css`.**

El "chip blanco" que se ve en la app no es un color designado: es la **ausencia de `background-color`** en `.evento-badge` (líneas 118-134 de `calendario.css` no definen `background-color` en la clase base). Por lo tanto, el evento hereda el fondo de su contenedor `.dia-celda`, que es `var(--pixel-panel)`. En modo claro, `var(--pixel-panel)` = `#ffffff` (blanco, `pixel-theme.css:68`), por lo que el chip aparece blanco sobre fondo blanco (ilegible).

**Posible desajuste de nombres:** `Calendario.tsx` genera `estado-en_proceso` (con guion bajo) cuando el estado es "en progreso" (con espacio → se reemplaza espacio por guion bajo). El CSS tiene ambos selectores `.estado-en_proceso` y `.estado-en-progreso` (líneas 151-152), por lo que ambos formatos están cubiertos. Si la API devuelve un estado no contemplado (ej. "en_revision"), el chip quedaría sin fondo (blanco/transparente).

---

### 4. SISTEMAS DE VARIABLES — MAPA DE EQUIVALENCIAS

| Rol | `pixel-theme.css` | `global.css` | `index.css` |
|---|---|---|---|
| Fondo página | `--pixel-bg-start` / `--pixel-bg-end` | `--paper` / `--paper-deep` | `--bg` |
| Superficie tarjeta | `--pixel-panel` | `--panel` | — |
| Superficie alt | `--pixel-panel-alt` | `--panel-alt` | — |
| Texto principal | `--pixel-ink` | `--ink` / `--panel-ink` / `--text-main` | `--text` / `--text-h` |
| Texto secundario | `--pixel-ink-soft` | `--ink-soft` / `--panel-ink-soft` / `--text-muted` | — |
| Texto tenue | `--pixel-ink-faint` | — | — |
| Borde sutil | `--pixel-border` | `--line` / `--line-panel` | `--border` |
| Borde fuerte | `--pixel-border-strong` | `--line-strong` | — |
| Acento / primario | `--pixel-accent` | `--azure` | `--accent` |
| Acento suave | `--pixel-accent-soft` | `--azure-soft` | — |
| Texto sobre acento | `--pixel-on-accent` | `--text-on-azure` | — |
| Sombra | — | — | `--shadow` |

**¿Qué páginas (no landing) usan `global.css` o `index.css` en vez de `pixel-theme.css`?**

- **`index.css`**: se importa en `main.tsx` (CSS global de Vite). Define su propio sistema (`--text`, `--bg`, `--accent`, `--shadow`) que se aplica a todo el `body` y `#root`. Todas las páginas lo heredan indirectamente.
- **`global.css`**: se importa en `AppLayout.tsx` (línea 17: `import "../styles/global.css"`). Todas las páginas dentro de `AppLayout` (panel, tareas, calendario, grupos, líder, admin, perfil) heredan sus variables (`--paper`, `--panel`, `--ink`, `--line`, `--azure`, etc.).
- **`login.css`** (usado por `Login.tsx` y `Register.tsx`): usa variables de `global.css` (`--azure`, `--panel`, `--ink`, `--paper-deep`, `--line-strong`, etc.), **no** de `pixel-theme.css`.

En resumen: las páginas privadas (dentro de `AppLayout`) usan principalmente `pixel-theme.css` pero heredan `global.css` y `index.css`. Las páginas públicas (Login, Register) usan `login.css` que se apoya en `global.css`.

---

### 5. MODO CLARO ACTUAL — ¿QUÉ QUEDA ROTO O ILEGIBLE?

**¿Hay script anti-parpadeo en `index.html`?**
**No.** `frontend/index.html` solo tiene:
```html
<script type="module" src="/src/main.tsx"></script>
```
No hay script que lea `localStorage` ni `prefers-color-scheme` antes de renderizar para evitar el parpadeo (flash of incorrect theme).

**¿`ThemeContext` respeta `prefers-color-scheme`?**
**No.** `src/contexts/ThemeContext.tsx` (líneas 8-11) solo lee `localStorage.getItem('acadex_dark_mode')` con default `true` (oscuro). No usa `window.matchMedia('(prefers-color-scheme: dark)')`.

**Páginas/componentes que quedan ilegibles o rotos con `html.light-mode`:**

| Componente/archivo | Problema en modo claro |
|---|---|
| `src/styles/tareas.css:11,32` | Overlay de modal `rgba(7, 12, 23, 0.85)` — fondo muy oscuro que no cambia; texto sobre él puede verse oscuro sobre oscuro |
| `src/styles/contenido-tareas.css:102-108` | Botón peligro con `#ff4d6d` y `rgba(255,77,109,0.4/0.12)` hardcodeado — no es variable, no se adapta |
| `src/styles/admin.css:195,202` | `rgba(255,111,165,0.1)` y `#fff` — botón peligro admin no adaptado |
| `src/styles/lider.css:100` | `rgba(255,111,165,0.12)` — hover de btn-peligro líder hardcodeado |
| `src/styles/group-detail.css:224,228` | `#146b51` (miembro) y `#a61c37` (peligro) en `html.light-mode` — colores fijos que pueden no contrastar bien |
| `src/assets/icons/sidebar/*.png` | Íconos PNG con color fijo — no cambian con el tema (pueden verse oscuros sobre fondo claro) |
| `src/assets/backgrounds/moon-icon.png` | Luna PNG fija — no cambia |
| `src/assets/backgrounds/sidebar-mountains.png` | Ilustración oscura diseñada para fondo oscuro — en claro puede perder contraste o encajar mal estéticamente |
| `src/assets/logos/1.png` | Logo del sidebar — no hay versión claro/oscuro aplicada dinámicamente |
| `src/components/service-status/service-status.css` | Todo hex oscuro hardcodeado (`#211941`, `#070c17`, `#0d1526`, etc.) — diseñado solo para modo oscuro |

**Componentes que SÍ están preparados para claro:** `pixel-theme.css` (`html.light-mode`), `global.css` (`html.light-mode`), `ThemeToggle.css`, `landing-*.css` (varios tienen bloque `html.light-mode`), `group-detail.css` (tiene bloques `html.light-mode` parciales).

---

### 6. LOGO

| Archivo | Uso | Colores |
|---|---|---|
| `src/assets/logos/1.png` | Favicon en `frontend/index.html:5` (`<link rel="icon" ... href="./src/assets/logos/1.png">`) y logo del sidebar en `src/components/layout/Sidebar.tsx:8` (`<img src={logoAcadex} ... />`) | No se pudieron verificar (archivo binario PNG) |
| `src/assets/logos/logo_acadex_dark.png` / `logo_acadex_light.png` | Usados en `src/components/landing/cta/CtaScene.tsx:1-2` (import `logoDark` y `logoLight`) | Dark y Light versiones para la landing CTA |
| `src/assets/logos/logo_acadex_dark_nav.webp` / `logo_acadex_light_nav.webp` | Usados en `src/components/public-navigation/PublicNavbar.tsx:4-5` | Dark y Light versiones para la navbar pública |

**Conclusión sobre el logo:** El sidebar (`Sidebar.tsx`) usa siempre `1.png` sin alternar entre versiones claro/oscuro. Las versiones `logo_acadex_light/dark` solo se usan en la landing (`CtaScene.tsx`) y la navbar pública (`PublicNavbar.tsx`), no en el sidebar principal ni en el resto de la app privada.

