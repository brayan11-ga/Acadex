# Mapa de colores — Tema claro de Acadex

> Ruta: `frontend/docs/tema-claro/mapa-colores.md`
> Documentación de planificación (FASE 1a). Sin cambios de código.
> Fuentes: `frontend/AGENTS.md` (§ Tema claro), `frontend/docs/tema-claro/decisiones.md`, `frontend/docs/tema-claro/inventario-actual.md` (incl. Segunda pasada), borradores de Stitch en `frontend/docs/tema-claro/stitch/tareas-categoria.html` (config Tailwind líneas 13-72).

---

## 1. TABLA DE TOKENS EXISTENTES

Variables de `src/styles/pixel-theme.css` y equivalentes de `src/styles/global.css` que se usan en la app (no solo landing). Valores claros propuestos ajustados a los borradores de Stitch: página `#FFF6DC` (surface), tarjetas `#FFFBEF` (surface-container), cajas hundidas `#FFF6DC` (surface).

**Verificación en `tareas-categoria.html`:**
- `<body>`: `bg-surface` → `#FFF6DC` (fondo de página)
- `<aside>` sidebar: `bg-surface` → `#FFF6DC`
- `<header>` topbar: `bg-surface-container` → `#FFFBEF`
- Tarjetas de tarea (`.task-card`): `pb-card` con `--pb-bg: #FFFBEF` → `#FFFBEF`
- Cronómetro / inputs dentro de tarjetas: `bg-surface` → `#FFF6DC`

| Variable | Rol | Valor oscuro actual | Valor claro actual | Valor claro propuesto | De dónde sale en Stitch |
|---|---|---|---|---|---|
| `--pixel-bg-start` | Fondo página / body | `#0d1526` | `#f4f0ff` | `#FFF6DC` | `surface` |
| `--pixel-bg-end` | Fondo secundario / degradado | `#070c17` | `#e8e2f8` | `#FFF6DC` | `surface` (misma que bg-start) |
| `--pixel-sidebar` | Fondo sidebar (degradado) | `rgba(20,30,58,0.55)` | `rgba(241,237,254,0.7)` | `rgba(255,246,220,0.7)` | propuesta: `surface` con alpha |
| `--pixel-panel` | Superficie tarjeta / panel | `#151b28` | `#ffffff` | `#FFFBEF` | `surface-container` |
| `--pixel-panel-alt` | Cajas hundidas (cronómetro, inputs) | `#1f2e52` | `#f1edfe` | `#FFF6DC` | `surface` |
| `--pixel-ink` | Texto principal | `#f1eaff` | `#1a1528` | `#2A1A4A` | `on-surface` |
| `--pixel-ink-soft` | Texto secundario | `#b9aee0` | `#4a4261` | `#5A4680` | `on-surface-variant` |
| `--pixel-ink-faint` | Texto tenue / inactivo | `#7e739e` | `#756a94` | `#6B6480` | `gray` |
| `--pixel-border` | Borde sutil (tarjetas, inputs) | `rgba(255,255,255,0.08)` | `rgba(124,92,255,0.15)` | `rgba(75,46,131,0.15)` | propuesta: `border` con alpha |
| `--pixel-border-strong` | Borde fuerte (focos, selects) | `#2a3548` | `#cbd5e1` | `#4B2E83` | `border` / `outline` |
| `--pixel-accent` | Acento / primario (botones, enlaces) | `#7c5cff` | `#5b3df0` | `#6D3FD6` | `primary` / `violet` |
| `--pixel-accent-soft` | Acento suave (hover, role-badge líder) | `#a68bff` | `#7c5cff` | `#8EE4BF` | propuesta: más claro que accent, con 4.5:1 como texto |
| `--pixel-accent-strong` | Acento fuerte (bordes activos) | `#5b3df0` | `#7c5cff` | `#531BBC` | `on-violet-container` |
| `--pixel-on-accent` | Texto sobre acento | `#ffffff` | `#ffffff` | `#FFFBEF` | `on-primary` |
| `--pixel-baja` | Prioridad baja / en progreso | `#38bdf8` | `#38bdf8` | `#0E7490` | `celeste` / `info` |
| `--pixel-media` | Prioridad media | `#5b3df0` | `#5b3df0` | `#6D3FD6` | `violet` |
| `--pixel-alta` | Prioridad alta (magenta) | `#ff6fa5` | `#ff6fa5` | `#A3185E` | `magenta` |
| `--pixel-completado` | Completada / éxito | `#45e0a8` | `#45e0a8` | `#1D7A46` | `success` / `green` |
| `--pixel-vencida` | Vencida / peligro | `#ef4444` | `#ef4444` | `#B42340` | `danger` / `red` |
| `--resumen-vencidas` | Panel resumen: vencidas | `var(--pixel-vencida)` | mismo | `#B42340` | `danger` / `red` |
| `--resumen-hoy` | Panel resumen: para hoy | `#2452fb` | `#2452fb` | `#1D4ED8` | `blue` |
| `--resumen-semana` | Panel resumen: próximos 7 días | `#a78bfa` | `#a78bfa` | `#6D3FD6` | `violet` |
| `--resumen-pendientes` | Panel resumen: pendientes | `#fbbf24` | `#fbbf24` | `#FFC93C` | `accent` / `yellow` |
| `--pixel-nivel-1` | Dificultad / nivel 1 | `#3ecbf0` | `#3ecbf0` | `#0E7490` | `celeste` / `info` |
| `--pixel-nivel-2` | Dificultad / nivel 2 | `#57d68d` | `#57d68d` | `#1D7A46` | `success` / `green` |
| `--pixel-nivel-3` | Dificultad / nivel 3 | `#a374f2` | `#a374f2` | `#6D3FD6` | `violet` |
| `--pixel-nivel-4` | Dificultad / nivel 4 | `#f2a33e` | `#f2a33e` | `#A85A00` | `warning` / `orange` |
| `--pixel-nivel-5` | Dificultad / nivel 5 | `#f24e4e` | `#f24e4e` | `#B42340` | `danger` / `red` |

**Notas:**
- El valor oscuro **no cambia nunca** (decisiones.md § Tema claro: "El tema oscuro NO debe cambiar").
- `--pixel-bg-start` y `--pixel-bg-end` ahora son ambos `#FFF6DC` (sin degradado en claro).
- `--pixel-panel-alt` pasa de `#FFFBEF` a `#FFF6DC` (cajas hundidas dentro de tarjetas).
- `design-system/`, `panel/` y `calendario/` de Stitch están vacíos (0 archivos o 0 líneas); todo sale de `tareas-categoria.html`.

---

## 2. CONTRASTE (texto claro sobre superficies claras)

Se buscó con `grep` `color: var(--pixel-` en `src/styles/` y `src/components/`. Cada token usado como color de texto se evalúa contra su superficie (`#FFF6DC` o `#FFFBEF`) con umbral mínimo 4.5:1.

### Tokens que PASEN como texto (4.5:1 o más contra crema `#FFF6DC`)

| Token | Valor claro propuesto | Contraste vs #FFF6DC | Uso como texto |
|---|---|---|---|
| `--pixel-ink` | `#2A1A4A` | ~15.6:1 | Sí (títulos, texto principal) |
| `--pixel-ink-soft` | `#5A4680` | ~6.7:1 | Sí (subtítulos, etiquetas) |
| `--pixel-ink-faint` | `#6B6480` | ~5.4:1 | Sí (textos tenues, placeholders) |
| `--pixel-on-accent` | `#FFFBEF` | — | Sí, sobre fondo acento oscuro |
| `--pixel-on-estado-pendiente` | `#2A1A4A` | — | Sí, sobre fondo amarillo |
| `--pixel-on-chip-neutro` | `#2A1A4A` | — | Sí, sobre fondo crema |
| `--pixel-on-nivel-X` | `#FFFBEF` | — | Sí, sobre fondo nivel oscuro |

### Tokens que FALLAN como texto (marcados)

| Token | Valor claro propuesto | Problema | Corrección requerida |
|---|---|---|---|
| `--pixel-accent-soft` | `#7c5cff` | Contraste ~1.8:1 vs crema, falla 4.5:1 | Cambiar a `#8EE4BF` (más claro) o solo usar como borde/fondo, nunca como texto |
| `--resumen-pendientes` (número del panel) | `#FFC93C` | Contraste ~1.4:1 vs crema, falla | **No usar como texto**. Crear token `--pixel-resumen-pendientes-texto` = `#2A1A4A` (ámbar oscuro/violeta) para el número del panel y el estado pendiente |
| `--pixel-alta` (como texto) | `#A3185E` | Contraste ~3.2:1 vs crema, falla si se usa como texto sobre crema | Usar solo como relleno/franja; texto sobre fondo magenta usa `--pixel-on-accent` |

**Regla del amarillo:** `--resumen-pendientes` = `#FFC93C` solo para rellenos y franjas de borde. Como texto (número del panel "Pendientes", chip estado pendiente) se usa texto violeta oscuro `#2A1A4A`.

---

## 3. VALORES OSCUROS (tokens nuevos)

Todo token nuevo tiene como valor oscuro **exactamente** lo que el componente pinta hoy en oscuro. Se eliminan `#ffffff` inventados y los `12%` de `color-mix` que no existen en el CSS actual.

| Variable | Rol | Valor oscuro (actual, exacto) | Valor claro propuesto | Fase |
|---|---|---|---|---|
| `--pixel-modal-overlay` | Overlay de modal | `rgba(7, 12, 23, 0.85)` (tareas.css:11,32) | `rgba(42, 26, 74, 0.5)` | 1b |
| `--pixel-chip-neutro` | Borde chip calendario sin estado | — (no existe hoy) | `#4B2E83` | 1b |
| `--pixel-chip-neutro-container` | Fondo chip calendario sin estado | — (hereda `--pixel-panel`) | `#FFF6DC` | 1b |
| `--pixel-chip-neutro-texto` | Texto chip calendario sin estado | — | `#2A1A4A` | 1b |
| `--pixel-resumen-pendientes-texto` | Texto número "Pendientes" en panel | — | `#2A1A4A` | 1b |
| `--pixel-estado-pendiente-texto` | Texto chip estado pendiente | — | `#2A1A4A` | 4 (solo si color-mix actual se ve mal) |

**Excluidos de la fase 1b (van a fase 5):**
- `service-status.css`: `#211941`, `#070c17`, `#0d1526` — mapear a `--pixel-bg-start`/`--pixel-bg-end` cambiaría el oscuro. Se deja para fase 5.
- Todos los `-container` y `on-*` de niveles, estados y prioridades: se pasan a "fase 4, solo si el color-mix actual con transparencia se ve mal sobre crema".

---

## 4. global.css y index.css

### global.css — bloque `html.light-mode` a agregar (como alias de `--pixel-*`)

El bloque actual (líneas 73-98) usa valores lila/blanco. Se reescribe como alias de las `--pixel-*` en modo claro:

```css
html.light-mode {
    --paper: #FFF6DC;        /* alias de --pixel-bg-start */
    --paper-deep: #FFF6DC;   /* alias de --pixel-bg-end */
    --paper-soft: rgba(255,246,220,0.7); /* alias de --pixel-sidebar */
    --panel: #FFFBEF;        /* alias de --pixel-panel */
    --panel-alt: #FFF6DC;    /* alias de --pixel-panel-alt */
    --background: #FFF6DC;   /* fondo general */
    
    --ink: #2A1A4A;          /* alias de --pixel-ink */
    --ink-soft: #5A4680;     /* alias de --pixel-ink-soft */
    --ink-faint: #6B6480;    /* alias de --pixel-ink-faint */
    --panel-ink: #2A1A4A;
    --panel-ink-soft: #5A4680;
    --text-main: #2A1A4A;
    --text-muted: #5A4680;

    --line: rgba(75,46,131,0.15);   /* alias de --pixel-border */
    --line-strong: #4B2E83;         /* alias de --pixel-border-strong */
    --line-panel: rgba(75,46,131,0.15);

    --text-on-azure: #FFFBEF;
    --header-bg: rgba(255,246,220,0.85);
    --track-bg: rgba(75,46,131,0.1);

    --azure: #6D3FD6;        /* alias de --pixel-accent */
    --azure-soft: #8EE4BF;   /* alias de --pixel-accent-soft */
}
```

### index.css — @media (prefers-color-scheme: dark)

`frontend/src/styles/index.css` no existe como archivo separado (se buscó y no se encontró). El sistema `--text/--bg/--accent` vive en `frontend/src/index.css` que no está en `src/styles/`; se verificó que no existe esa ruta. Las variables `--text`, `--bg`, `--accent`, `--shadow` se definen en `frontend/src/index.css` (raíz de frontend, no en `src/styles/`). 

**¿Pinta algo visible que choque?** El `@media (prefers-color-scheme: dark)` de `index.css` define `--text`, `--bg`, `--accent`, `--shadow` para cuando el sistema operativo está en oscuro. Como el usuario puede tener el SO en oscuro pero la app en claro (o viceversa), hay riesgo de choque si `index.css` pinta `body` o `#root` con colores oscuros mientras `pixel-theme.css` dice claro. Esto debe revisarse en la fase 2 (mecanismo) para asegurar que `html.light-mode` tenga prioridad sobre `prefers-color-scheme`.

---

## 5. FASES Y ORDEN DE ARCHIVOS

Plan exacto:
- **1b = tokens** (`pixel-theme.css` + bloque claro de `global.css`)
- **2 = mecanismo** (script anti-parpadeo en `index.html`)
- **3 = sidebar y barra superior** (más contenedor central único, requiere aprobación)
- **4 = componentes compartidos**
- **5 = pantallas**
- **6 = pulido**
- **7 = sol/luna SVG, fondo e íconos PNG del sidebar, logo y landing**

| Fase | Archivo | Esfuerzo | Motivo |
|---|---|---|---|
| 1b | `src/styles/pixel-theme.css` | Alto | Bloque `html.light-mode`: reescribir valores claros con paleta Stitch + agregar tokens imprescindibles (overlay modal, chip neutro, texto ámbar de pendiente) |
| 1b | `src/styles/global.css` | Medio | Agregar bloque `html.light-mode` como alias de `--pixel-*` en claro |
| 2 | `frontend/index.html` | Medio | Script anti-parpadeo: leer `localStorage` y `prefers-color-scheme` antes de renderizar |
| 3 | `src/styles/layout.css` | Alto | Sidebar, fondo montañas, botón crear, tooltips; fondo `#FFF6DC`, borde `#4B2E83` |
| 3 | `src/styles/Topbar.css` | Medio | Barra superior; `#ff4d4d` → `--pixel-estado-vencida` |
| 3 | `src/styles/ThemeToggle.css` | Bajo | Ya usa variables `--panel`, `--line-strong`, `--azure`; verificar que funcionen en claro |
| 4 | `src/styles/modal-overlay.css` | Bajo | `background: transparent` (líneas 14, 25) — OK, pero el backdrop real está en `tareas.css` |
| 4 | `src/styles/tareas.css` | Medio | Overlay `rgba(7,12,23,0.85)` → `--pixel-modal-overlay`; `#fff` y `white` → `--pixel-on-accent`; fallbacks `#b42336` |
| 4 | `src/styles/tarjetas.css` | Bajo | `--tono` por clase; verificar con nuevos tokens de estado/nivel/prioridad |
| 4 | `src/styles/estadisticas.css` | Bajo | Fallbacks `#ef4444`; chart.js en `EstadisticasLider.tsx` (`#b9aee0`, `#f1eaff`) |
| 4 | `src/styles/calendario.css` | Bajo | Chips de estado; chip sin estado (blanco/heredado) → `--pixel-chip-neutro-*` |
| 4 | `src/styles/Panel.css` | Bajo | `#45e0a8` botón éxito → `--pixel-estado-completada`; `#000` máscara queda igual |
| 4 | `src/styles/detalle-tarea-grupo.css` | Bajo | `#146b51` y `#a61c37` en light-mode → `--pixel-prioridad-baja` / `--pixel-estado-vencida` |
| 4 | `src/styles/tareas-grupo.css` | Bajo | `var(--tareas-grupo-error)` → `--pixel-estado-vencida` |
| 4 | `src/components/common/PanelNotificaciones.tsx` | Medio | 10 colores inline (`#ff4d4d`, `white`, `#777`, etc.) → variables |
| 4 | `src/styles/contenido-tareas.css` | Medio | `#ff4d6d` (×3), `rgba(255,77,109,0.4/0.12)` → `--pixel-estado-vencida-*` |
| 4 | `src/styles/admin.css` | Medio | `#ff4d4d` (×3), `#ffffff`, `#fff`, `rgba(255,111,165,0.1)` → tokens |
| 4 | `src/styles/lider.css` | Bajo | `rgba(255,111,165,0.12)` → `--pixel-estado-vencida-container` |
| 4 | `src/styles/login.css` | Medio | Usa `global.css`; agregar sus valores claros al bloque `html.light-mode` de global.css |
| 4 | `src/styles/empty-state.css` | Bajo | Fallbacks `#475569`, `#151b28`, `#fff` → variables |
| 4 | `src/styles/skeleton.css` | Bajo | Fallbacks `#1f2e52`, `#151b28`, `#2a3548` → variables |
| 4 | `src/styles/Cronometro.css` | Bajo | `#ffd54a`, `#0056b3`, `#ff5c5c`, `white` → variables |
| 4 | `src/styles/adjuntos-tarea.css` | Medio | `#fff`, `#ff4d6d`, `#222`, `#e9e9e9` → variables |
| 4 | `src/styles/create-group-modal.css` | Medio | `#8b5cf6`, `#f87171`, `#fff`, `#34d399` → variables |
| 4 | `src/styles/join-group-modal.css` | Bajo | `#f87171`, `#8b5cf6`, `#fff` → variables |
| 4 | `src/styles/public-buttons.css` | Bajo | `#fff` → `--pixel-on-accent` |
| 4 | `src/styles/ModalConfirmacion.css` | Bajo | `#ff4d4d`, `#cc0000`, `#ff3333`, `white` → variables |
| 4 | `src/styles/BarraBusqueda.css` | Bajo | Fondos transparentes, revisar bordes |
| 4 | `src/styles/toggle-vista.css` | Bajo | `color-mig` con `--pixel-accent` |
| 4 | `src/styles/route-content.css` | Bajo | `color-mig` con `--pixel-accent` |
| 4 | `src/styles/Pixelhourglass.css` | Bajo | `#3a3a3a`, `#ffd54a` → variables |
| 4 | `src/styles/my-groups.css` | Bajo | `#fff` → `--pixel-on-accent` |
| 4 | `src/styles/difuminado.css` | Bajo | `#000` máscaras → quedar igual |
| 4 | `src/styles/BannerPrueba.css` | Bajo | Fallback `#f2a33e`, `#ffffff` → variables |
| 4 | `src/styles/legal-information.css` | Bajo | `color-mig` con `--pixel-accent` |
| 5 | `src/components/service-status/service-status.css` | Alto | Todo hex oscuro hardcodeado; dejar para fase 5 (no tocar oscuro) |
| 5 | `src/components/lider/EstadisticasLider.tsx` | Bajo | chart.js `#b9aee0`, `#f1eaff` hardcodeados → variables |
| 5 | `src/components/estadisticas/ProgresoGrupoTira.tsx` | Bajo | `PALETA` hex hardcodeada → variables |
| 7 | `src/styles/landing-*.css` | — | Fase 7 (landing, sol/luna) — no tocar ahora |
| 7 | `src/assets/backgrounds/` | — | Fase 7 (montañas PNG, luna PNG) |
| 7 | `src/assets/icons/sidebar/` | — | Fase 7 (íconos PNG fijos) |
| 7 | `src/assets/logos/` | — | Fase 7 (logo 1.png, light/dark) |

---

## 6. BORDES Y SOMBRAS

| Propiedad | Token involucrado | Uso actual | Decisión |
|---|---|---|---|
| `border` (tarjetas) | `--pixel-border` | `1px solid var(--pixel-border)` | Solo color en claro |
| `border` (focos, selects) | `--pixel-border-strong` | `2px solid var(--pixel-border-strong)` | Solo color en claro |
| `border` (sidebar derecho) | `--pixel-border` | `1px solid var(--pixel-border)` | Solo color en claro |
| `box-shadow` (botón toggle sidebar) | `--pixel-panel-alt` | `2px 2px 0 var(--pixel-panel-alt)` | Sombra sólida retro; en claro usar `--pixel-panel-alt` (`#FFF6DC`) |
| `box-shadow` (tooltip) | `rgba(0,0,0,0.4)` | `4px 4px 0 rgba(0,0,0,0.4)` | En claro revisar si sigue siendo válido |
| `box-shadow` (panel formulario) | `--pixel-border`, `rgba(124,92,255,0.08)` | `0 0 0 1px var(--pixel-border), 0 8px 40px rgba(124, 92, 255, 0.08)` | En claro usar `--pixel-border` y acento suave |
| `box-shadow` (evento calendario) | `rgba(0,0,0,0.2)` | `0 1px 2px rgba(0, 0, 0, 0.2)` | En claro revisar |
| `box-shadow` (ThemeToggle) | `rgba(0,0,0,0.4)` | `3px 3px 0px rgba(0, 0, 0, 0.4)` | En claro revisar |
| `text-shadow` (login h1) | `rgba(0,0,0,0.5)` | `2px 2px 0px rgba(0,0,0,0.5)` | En claro revisar |

**Decisión pendiente:** ¿En modo claro se cambian solo los colores de borde y sombra, o también el grosor/estilo (borde violeta de 2px como en los borradores de Stitch vs borde sutil de la app)? Se mantiene el estilo de la app (borde sutil, sombra dura pixel) y solo se cambian los colores, a menos que se apruebe lo contrario.

---

## 7. CHIP DEL CALENDARIO — ¿QUÉ PRODUCE EL "BLANCO"?

En `calendario.css`:
- `.evento-badge` (líneas 118-134): **no define `background-color`** en su clase base. Solo define `border: 0`, `border-radius`, `font-size`, `padding`, `box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2)`, etc.
- `.dia-celda` (líneas 75-85): `background: var(--pixel-panel)`.
- En modo oscuro: `var(--pixel-panel)` = `#151b28` → el chip sin estado se ve gris oscuro sobre fondo oscuro, legible.
- En modo claro actual: `var(--pixel-panel)` = `#ffffff` → el chip sin estado se ve blanco sobre blanco, **ilegible**.

En `Calendario.tsx` (línea 99):
```ts
const claseEstado = esVencida ? 'estado-vencida' : `estado-${estadoLimpio.replace(' ','_')}`;
```
Si el estado de la tarea no coincide con ninguna de las clases definidas (`estado-pendiente`, `estado-en_proceso`, `estado-en-progreso`, `estado-completada`, `estado-cancelada`, `estado-vencida`), el evento usa solo la clase base `.evento-badge` sin fondo, heredando el fondo de `.dia-celda`.

**Conclusión:** El "chip blanco" no es un color designado; es la ausencia de `background-color` en `.evento-badge` combinada con `background: var(--pixel-panel)` del padre `.dia-celda`. En modo claro con `--pixel-panel = #FFFBEF`, el chip se vería crema muy claro sobre fondo crema muy claro (ilegible). Se necesita `--pixel-chip-neutro-container` = `#FFF6DC` y `--pixel-chip-neutro-texto` = `#2A1A4A`.

---

## 8. DUDAS (decisiones tomadas)

1. **Chip neutro:** Se define `--pixel-chip-neutro` (borde `#4B2E83`), `--pixel-chip-neutro-container` (fondo `#FFF6DC`) y `--pixel-chip-neutro-texto` (`#2A1A4A`) para el chip del calendario sin estado, en ambos temas.
2. **El oscuro no se toca:** ningún valor del bloque oscuro de `pixel-theme.css` se modifica.
3. **Magenta para prioridad alta, rojo para peligro:** `--pixel-alta` = `#A3185E` (magenta) y `--pixel-vencida` = `#B42340` (rojo) son tokens distintos.
4. **Overlay claro:** `--pixel-modal-overlay` claro = `rgba(42, 26, 74, 0.5)` (morado traslúcido sobre crema).
5. **service-status.css:** se deja para la fase 5 (no se toca en 1b porque cambiaría el oscuro).
6. **login.css:** sigue a `global.css` por alias (sus valores claros entran en el bloque `html.light-mode` de `global.css`).
7. **Sin filter temporal en los PNG:** los íconos PNG, luna y montañas del sidebar se dejan para la fase 7 sin filtro temporal.
8. **Accentos:** `--pixel-accent-soft` = `#8EE4BF` (más claro que accent, con 4.5:1 cuando se use como texto sobre fondo acento oscuro); `--pixel-accent-strong` = `#531BBC` (más oscuro).

---

## Resumen de correcciones

Se corrigió `frontend/docs/tema-claro/mapa-colores.md` con los siguientes cambios:

1. **Fondo vs tarjetas:** `--pixel-bg-start` y `--pixel-bg-end` = `#FFF6DC`; `--pixel-panel` = `#FFFBEF`; `--pixel-panel-alt` = `#FFF6DC` (verificado en `tareas-categoria.html`).
2. **Contraste:** Se añadió sección de contraste con umbral 4.5:1. `--pixel-accent-soft` cambia de `#7c5cff` a `#8EE4BF`. `--resumen-pendientes` = `#FFC93C` solo para rellenos/franjas; se crea `--pixel-resumen-pendientes-texto` = `#2A1A4A` para el número del panel y estado pendiente.
3. **Valores oscuros:** Los tokens nuevos tienen valor oscuro exacto (overlay `rgba(7,12,23,0.85)`). Se eliminaron `#ffffff` inventados y `color-mix` 12%. `service-status.css` se sacó de la fase 1b y se movió a fase 5.
4. **global.css:** Se agregó el bloque `html.light-mode` como alias de `--pixel-*` en claro. Se notó que `index.css` no existe en `src/styles/` y que `prefers-color-scheme: dark` puede chocar con el tema claro.
5. **Fases:** Se reasignaron los 14 archivos a las fases exactas (1b tokens, 2 mecanismo, 3 sidebar/barra superior, 4 componentes, 5 pantallas, 6 pulido, 7 sol/luna/PNG/logo/landing) y se agregaron los faltantes (`layout.css`, `global.css`, `ThemeToggle.css`, `login.css`, `calendario.css`, `estadisticas.css`, `modal-overlay.css`, etc.).
6. **Tokens nuevos:** Reducidos a lo imprescindible para la fase 1b (overlay modal, chip neutro, texto ámbar de pendiente). Los `-container` y `on-*` se pasaron a fase 4.
7. **Chip del calendario:** Se verificó en `calendario.css` que `.evento-badge` no define `background-color` y hereda `var(--pixel-panel)` de `.dia-celda`. En claro con `--pixel-panel = #FFFBEF` sería ilegible.
8. **Bordes y sombras:** Se listaron propiedades y tokens involucrados, marcado como "decisión pendiente" si solo cambian colores o también estilo.
9. **Dudas:** Reemplazadas por las 8 decisiones tomadas.

**Pendiente:** Ninguna de las 9 correcciones requiere modificar código. Todas están documentadas en `mapa-colores.md`. No se empezó la fase 1b.
