# Auditoría de layout — ancho del contenido (solo lectura)

> Ruta: frontend/docs/tema-claro/auditoria-layout.md
> Fase: 3b (previa). Este documento **no aplica cambios**; solo describe cómo está hoy el ancho
> del contenido para decidir si se unifica en un contenedor central.
> Fecha: 2026-12-05. Rama: `feature/tema-claro`.

## 0. Resumen ejecutivo

Hoy **no existe un contenedor central único**. `AppLayout` solo aporta un `<main class="pixel-content">`
que ocupa **todo el ancho restante** después del sidebar y aplica un padding lateral de
`clamp(12px, 3vw, 40px)`. Cada página decide si se limita el ancho:

- **Centradas con `max-width` propio**: Panel (1180), Estadísticas y DetalleCategoría (1100),
  Calendario (1200), Detalle Tarea Grupal (1120) y el contenido de Tareas Grupales (1120).
- **Ancho completo, alineadas a la izquierda**: Tareas, Grupos, Integrantes del grupo, Líder y Perfil.
- **Fuera de `AppLayout`**: Admin (layout propio con sidebar de 270 px) y las páginas legales
  (públicas, con tarjeta de 820 px centrada).

Por eso las capturas son correctas: Tareas ocupa todo, Grupos va pegado a la izquierda y
Calendario/Estadísticas van centrados con anchos distintos.

---

## 1. Contenedor común

### 1.1 Estructura

`src/layouts/AppLayout.tsx`:

- Línea 65: `<div className="pixel-app">`.
- Línea 66: `<Sidebar />`.
- Línea 68: `<main className="pixel-content">`.
- Línea 70: banner global (opcional).
- Línea 73: `<Topbar />`.
- Línea 81: `<Outlet />` (aquí se pinta cada página).

`src/styles/layout.css`:

- Líneas 3–10 `.pixel-app`: `display: flex`, `min-height: 100vh`, `width: 100%`,
  fondo con degradado y `color: var(--pixel-ink)`.
- Líneas 14–15 `.pixel-sidebar`: `width: 220px`, `flex-shrink: 0`.
- Líneas 45–52 `.pixel-sidebar.collapsed`: `width: 84px`, `padding: 24px 12px`.
- Líneas 307–314 `.pixel-content`: `flex: 1`, `min-width: 0`,
  `padding: clamp(12px, 2.5vw, 32px) var(--page-gutter)`, `box-sizing: border-box`.
- `--page-gutter` se define en `src/styles/global.css:7` como `clamp(12px, 3vw, 40px)`.

### 1.2 Qué impone a todas las páginas

- **Horizontal**: solo el padding de `--page-gutter` (12–40 px). No hay `max-width` ni `margin: auto`.
- **Vertical**: 12–32 px arriba y abajo, más el alto del banner y de la barra superior.
- **Ancho disponible**: `viewport - sidebar (220 px ó 84 px colapsado) - padding lateral`.
- **Posición**: el contenido fluye a la derecha del sidebar (que es `position: sticky`), y debajo
  de la barra superior. No hay una caja centrada común: el centrado lo hace cada página.

---

## 2. Detalle por página

### 2.1 Panel (dashboard)

- TSX: `src/pages/Panel.tsx:70` y `:113` → `<div className="panel-contenedor">`.
- CSS: `src/styles/Panel.css:1-9`.
- Medidas: `display: flex; flex-direction: column; gap: 28px; width: 100%;
  max-width: var(--container-width, 1180px); margin: 0 auto;
  padding: clamp(20px, 4vw, 28px) 0 40px`.
- `--container-width` = `1180px` (`src/styles/global.css:51`).
- Grid/flex: columna; las tarjetas internas usan grid en `@media (min-width: 1200px)`
  (`Panel.css:147-177`), pero no fijan el ancho de la página.
- Responsive: `Panel.css:185` reduce `gap` y `padding-bottom` a ≤640 px.
- Resultado: **centrada, 1180 px máximo**.

### 2.2 Tareas

- TSX: `src/pages/Tareas.tsx:11` → `<div className="pixel-tareas-page">`.
- CSS: `src/styles/tareas.css:3-7` (`width: 100%`, `height: 100%`) y
  `src/styles/contenido-tareas.css:6-11` (`.pixel-tareas-main`: `width: 100%`,
  `padding: clamp(20px, 4vw, 32px) 0`, sin `max-width`).
- Grid/flex: `.pixel-tareas-grupos.vista-cuadricula` usa
  `grid-template-columns: repeat(auto-fill, minmax(320px, 1fr))`
  (`contenido-tareas.css:276-278`).
- Responsive: solo hay ajustes de modal a ≤600 px (`tareas.css:49`) y puntero grueso.
- Resultado: **ancho completo, alineada a la izquierda**.

### 2.3 Detalle de categoría

- TSX: `src/pages/DetalleCategoriaPage.tsx:39` → `<div className="stats-page">`.
- CSS: **no importa ningún CSS** (revisar líneas 1–6). Reutiliza `.stats-page`, pero
  `estadisticas.css` solo se importa desde `Estadisticas.tsx:11`. Si se entra directo por URL
  (recarga), faltan esos estilos hasta que se cargue otra ruta.
- Medidas de `.stats-page` (`estadisticas.css:2-8`): `max-width: 1100px`, `margin: 0 auto`,
  `padding: 1.5rem 1rem 3rem`, columna con `gap: 2rem`.
- Grid: `.stats-cat-detalle` usa `minmax(0, 1fr) 340px` (`estadisticas.css:275`);
  a ≤720 px pasa a una columna (`estadisticas.css:288`).
- Resultado: **centrada, 1100 px máximo** (cuando su CSS está cargado).

### 2.4 Calendario

- TSX: `src/pages/Calendario.tsx:122` → `<div className="calendario-container">`.
- CSS: `src/styles/calendario.css:2-9`.
- Medidas: `width: 100%; max-width: 1200px; margin: 0 auto; padding: 24px 0`.
- Grid: calendario de 7 columnas `repeat(7, minmax(0, 1fr))` (`calendario.css:55-56`).
- Responsive: **no tiene `@media`**; es fluido hasta 1200 px y luego se centra.
- Resultado: **centrada, 1200 px máximo**. Es la página que más ancho necesita por la rejilla de 7 días.

### 2.5 Estadísticas

- TSX: `src/pages/Estadisticas.tsx:47` → `<div className="stats-page">`.
- CSS: `src/styles/estadisticas.css:2-8`.
- Medidas: `display: flex; flex-direction: column; gap: 2rem; max-width: 1100px;
  margin: 0 auto; padding: 1.5rem 1rem 3rem`.
- Grid: filas de barras `4.5rem auto auto` (`estadisticas.css:142`); detalle de categoría
  `minmax(0,1fr) 340px` (`:275`).
- Responsive: a ≤720 px cambia grids a una columna (`:177`, `:288`).
- Resultado: **centrada, 1100 px máximo**.

### 2.6 Grupos

- TSX: `src/pages/Grupos.tsx` renderiza `MyGroups`.
- Componente: `src/components/grupos/MyGroups.tsx:21` → `<section className="groups-view">`.
- CSS: `src/styles/my-groups.css:2-6`: `width: 100%`, `padding: clamp(20px, 4vw, 32px) 0`;
  **sin `max-width` ni `margin: auto`**.
- Grid/flex: la lista usa `.tarjetas-lista` con
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr))`
  (`tarjetas.css:99-104`).
- Responsive: `my-groups.css:75` a ≤640 px.
- Resultado: **ancho completo, alineada a la izquierda**.

### 2.7 Integrantes del grupo

- TSX: `src/pages/GrupoIntegrantesPage.tsx:99` renderiza `<GroupDetail />`.
- Componente: `src/components/grupos/GroupDetail.tsx:31` → `<section className="detail-view">`.
- CSS: `src/styles/group-detail.css:2-6`: `width: 100%; padding-block: 20px`;
  **sin `max-width` ni `margin: auto`**.
- Responsive: `group-detail.css:198` a ≤640 px.
- Resultado: **ancho completo, alineada a la izquierda**.

### 2.8 Tareas del grupo

- TSX: `src/pages/TareasGrupoPage.tsx:157` y `:177` → `<div className="tareas-grupo-pagina">`.
- CSS: `src/styles/tareas-grupo.css:30-39`: `min-height: 100vh/100dvh;
  padding: 24px 0 64px; background: linear-gradient(...)`.
- Contenido interno: `.tareas-grupo-contenido` (`tareas-grupo.css:76-81`):
  `display: flex; flex-direction: column; gap: 24px; max-width: 1120px; margin: 0 auto`.
- Grid: varias rejillas internas (`tareas-grupo.css:611`, `:854`, `:860`).
- Responsive: `@media (min-width: 640px)`, `(min-width: 768px)`, `(max-width: 639px)`, etc.
- Resultado: **contenido centrado a 1120 px**, pero el fondo degradado ocupa todo el ancho
  y la página fuerza `min-height: 100vh` dentro del `main` (puede duplicar el fondo del layout).

### 2.9 Detalle de tarea grupal

- TSX: `src/pages/DetalleTareaGrupoPage.tsx:1742` (y variantes) →
  `<div className="detalle-tarea-pagina">`.
- CSS: `src/styles/detalle-tarea-grupo.css:4-11`: `min-height: 100vh/100dvh;
  background: linear-gradient(...)`.
- Contenedor: `.detalle-tarea-contenedor` (`detalle-tarea-grupo.css:20-27`):
  `width: 100%; max-width: 1120px; margin: 0 auto; padding: 20px 0 64px;
  display: flex; flex-direction: column; gap: 16px`.
- Responsive: `@media (min-width: 900px)` (`:193`) y `(max-width: 480px)` (`:945`).
- Resultado: **contenedor centrado a 1120 px**; fondo a ancho completo.

### 2.10 Líder

- TSX: `src/pages/Lider.tsx:131` → `<section className="detail-view">`.
- CSS real: `src/styles/group-detail.css:2-6` (importado en `Lider.tsx:7`).
- Medidas: `width: 100%; padding-block: 20px`; **sin `max-width`**.
- Observación: existe `src/styles/lider.css` con `.lider-page`
  (`lider.css:1-8`, padding `2.5rem 3rem`), pero **Lider.tsx no lo importa**;
  es CSS heredado/no usado por esta pantalla.
- Resultado: **ancho completo, alineada a la izquierda**.

### 2.11 Admin

- TSX: `src/pages/Admin.tsx:81` → `<div className="admin-page">`, con su propio `<Sidebar>`
  (línea 82) y `<main className="admin-content">` (línea 89).
- Ruta: fuera de `AppLayout` (`AppRouter.tsx:74-77`), con `RutaAdmin`.
- CSS: `src/styles/admin.css:19-26` (`.admin-page`: `display: flex; min-height: 100vh;
  background: linear-gradient(...)`).
- `.admin-content` (`admin.css:27-36`): `flex: 1; min-width: 0; max-width: 1200px;
  margin: 0 auto; padding: clamp(20px, 4vw, 40px) var(--page-gutter); width: 100%`.
- Sidebar propio: `.admin-sidebar` `width: 270px` (`admin.css:56-57`).
- Responsive: a ≤768 px el sidebar pasa a `width: 100%` (`admin.css:128-133`).
- Resultado: **centrado a 1200 px** dentro de su propio layout; no usa el sidebar de `AppLayout`.

### 2.12 Perfil

- TSX: `src/pages/Perfil.tsx:88` → `<section className="pixel-perfil-main">`.
- CSS: `src/styles/perfil.css:3-7`: `display: flex; flex-direction: column; gap: 20px;
  padding: 28px 0`; **sin `max-width` ni `margin: auto`**.
- Grid interno: `.pixel-perfil-grid` con
  `repeat(auto-fit, minmax(min(100%, 15rem), 1fr))` (`perfil.css:65-69`).
- Resultado: **ancho completo, alineada a la izquierda**.

### 2.13 Información legal

- TSX: `src/pages/LegalInformation.tsx:51` → `<main className="legal-page">` y
  `<article className="legal-card">` (línea 52).
- Rutas: públicas, fuera de `AppLayout` (`AppRouter.tsx:51-52`).
- CSS: `src/styles/legal-information.css:1-5` (`.legal-page`: `min-height: 70vh;
  padding: clamp(16px, 7vh, 48px) var(--page-gutter)`; sin `max-width`).
- `.legal-card` (`legal-information.css:7-16`): `width: min(820px, 100%);
  margin: 0 auto; padding: clamp(16px, 5vw, 42px)`.
- Resultado: **tarjeta centrada a 820 px**; la página no lleva sidebar ni topbar.

---

## 3. Tabla resumen

| Página | Ancho actual | Alineación | Observaciones |
|---|---|---|---|
| Panel | `max-width: 1180px` | Centrada | Usa `--container-width`; layout de dashboard. |
| Tareas | 100 % | Izquierda / completo | Sin `max-width`; rejilla `auto-fill` de 320 px. |
| Detalle categoría | `max-width: 1100px` | Centrada | No importa su CSS; depende de Estadísticas. |
| Calendario | `max-width: 1200px` | Centrada | 7 columnas; sin `@media`; necesita ancho. |
| Estadísticas | `max-width: 1100px` | Centrada | Grids que pasan a 1 columna a 720 px. |
| Grupos | 100 % | Izquierda / completo | Sin `max-width`; rejilla `auto-fill` de 320 px. |
| Integrantes | 100 % | Izquierda / completo | `.detail-view` sin `max-width`. |
| Tareas del grupo | Contenido 1120px | Centrada | Fondo degradado a ancho completo + `min-height: 100vh`. |
| Detalle tarea grupal | Contenido 1120px | Centrada | Fondo degradado a ancho completo + `min-height: 100vh`. |
| Líder | 100 % | Izquierda / completo | Usa `group-detail.css`, no `lider.css`. |
| Admin | `max-width: 1200px` | Centrada | Layout propio, sidebar de 270 px, fuera de `AppLayout`. |
| Perfil | 100 % | Izquierda / completo | Sin `max-width`; grid interno fluido. |
| Legal | Tarjeta 820px | Centrada | Pública, fuera de `AppLayout`. |

---

## 4. Comportamiento responsivo

### 4.1 Global (`layout.css`)

- `@media (width <= 1024px)` (`layout.css:334-351`): `.pixel-app` pasa a `flex-direction: column`;
  el sidebar deja de ser columna lateral y se convierte en barra superior
  (`width: 100%; height: auto; position: static`), con borde inferior. El contenido deja de
  descontar 220 px y usa todo el ancho.
- `@media (width > 1024px)` (`layout.css:316-320`): al colapsar, se ocultan textos del sidebar.
- `@media (width > 1024px) and (height < 49rem)` (`layout.css:322-332`): el sidebar pasa a
  `position: static` para no ocupar toda la altura en pantallas bajas.
- Sidebar colapsado: 84 px en escritorio (`layout.css:45-52`); el `main` es `flex: 1`, así que
  el contenido **gana ~136 px** automáticamente. Las páginas centradas siguen centradas en el
  nuevo espacio; las de ancho completo se expanden.
- En móvil, `.pixel-sidebar.collapsed` también pasa a `width: 100%` y `position: static`
  (`layout.css:339-351`), por lo que el colapso no reduce el ancho del contenido.

### 4.2 Por página

- **Panel**: ≤640 px reduce gaps/padding (`Panel.css:185`); ≥1200 px reordena tarjetas en grid
  (`Panel.css:147`).
- **Tareas**: ≤600 px ajusta el modal (`tareas.css:49`); la rejilla de tarjetas es fluida.
- **Estadísticas / Detalle categoría**: ≤720 px los grids pasan a una columna
  (`estadisticas.css:177` y `:288`).
- **Grupos**: ≤640 px (`my-groups.css:75`).
- **Integrantes / Líder**: ≤640 px (`group-detail.css:198`).
- **Tareas del grupo**: varios cortes en 639/640/768 px (`tareas-grupo.css:467, 484, 762, 858`).
- **Detalle tarea grupal**: ≥900 px cabecera en fila (`detalle-tarea-grupo.css:193`);
  ≤480 px ajustes (`:945`).
- **Admin**: ≤768 px sidebar a ancho completo (`admin.css:128-133`).
- **Calendario y Legal**: sin breakpoints propios; dependen del ancho fluido.

---

## 5. Recomendación para unificar

### 5.1 Opciones

**Opción A — Un solo contenedor en `AppLayout` (recomendada si se quiere uniformidad real).**
Envolver solo el `<Outlet />` en un `<div className="pixel-content-inner">` con
`width: 100%; max-width: var(--ancho-contenido); margin-inline: auto;`.
No envolver la barra superior ni el banner si se quiere que sigan de lado a lado.
Ventaja: una sola regla controla todas las páginas. Desventaja: hay que abrir excepciones
explícitas para las páginas que deben seguir anchas.

**Opción B — Token + `max-width` en cada raíz de página.**
Definir `--ancho-contenido: 1180px` (o reutilizar `--container-width`) y aplicar
`max-width: var(--ancho-contenido); margin-inline: auto` en las raíces que hoy no lo tienen
(Perfil, Grupos, Integrantes, Líder). Ventaja: cambio gradual y controlado por página.
Desventaja: sigue habiendo varias reglas que mantener.

**Opción C — Híbrida (mi recomendación práctica).**
Unificar solo las pantallas “de lectura” (Panel, Perfil, Estadísticas, Detalle categoría,
Tareas del grupo, Detalle tarea grupal) a un ancho común, y dejar como **espacios de trabajo**
las que necesitan amplitud: Tareas, Grupos, Calendario e Integrantes. Admin y Legal quedan fuera
porque tienen layout propio.

### 5.2 Excepciones que deberían conservar su ancho

- **Calendario**: 1200 px o incluso más; la rejilla de 7 días se aprieta con 1100 px.
- **Tareas y Grupos**: rejillas `auto-fill` de 320 px; limitarlas a 1180 px reduce columnas
  en monitores grandes, pero puede ser aceptable si se busca uniformidad.
- **Admin**: layout independiente de 1200 px con sidebar de 270 px.
- **Legal**: pública, tarjeta de 820 px; no pasa por `AppLayout`.
- **Tareas del grupo y Detalle tarea grupal**: ya están centradas a 1120 px, pero su fondo
  degradado y `min-height: 100vh` deben revisarse si se mete un contenedor externo.

### 5.3 Qué cambiaría visualmente

- En **oscuro** y en **claro** el cambio es el mismo (el layout no depende del tema): las páginas
  de ancho completo dejarían de pegarse a los bordes y aparecería margen a los lados.
- **Perfil, Grupos, Integrantes y Líder** son las que más cambiarían: hoy ocupan todo el ancho.
- **Panel, Estadísticas y Calendario** casi no cambiarían si el token se ajusta a su ancho actual.
- La barra superior y el banner seguirían de lado a lado (recomendado), por lo que el contenedor
  central solo afectaría al contenido de la ruta.

### 5.4 Riesgos

- **Tablas y grids**: Tareas, Grupos, Estadísticas y Admin usan `auto-fill`/columnas fijas;
  un ancho menor puede provocar menos columnas, scroll horizontal o tarjetas más estrechas.
- **Modales**: los overlays suelen ser `position: fixed`; no deberían verse afectados, pero hay
  que comprobar los que se renderizan dentro del árbol de la página.
- **Fondos propios**: Tareas del grupo y Detalle tarea grupal pintan su propio degradado y
  `min-height: 100vh`; si se limitan a un contenedor, podrían aparecer bordes sin fondo.
- **Doble padding**: si el contenedor nuevo añade padding y la página ya lo tiene, el contenido
  se estrechará dos veces. Mejor que el contenedor solo ponga `max-width` y `margin-inline`.
- **Sidebar colapsado**: al ser `flex`, el ancho del contenido cambia; el `max-width` debe ser
  en px, no en `%`, para que el centrado no “balle” al colapsar.
- **Móvil**: a ≤1024 px el sidebar ya no resta ancho; el contenedor debe seguir funcionando con
  `width: 100%` y no generar scroll horizontal.

---

## 6. Hallazgos adicionales

1. **`DetalleCategoriaPage` no importa `estadisticas.css`**: usa `.stats-page` pero depende de
   que otra ruta haya cargado el CSS. En una recarga directa se ve sin esos estilos.
2. **`Lider` no usa `lider.css`**: importa `group-detail.css` y su raíz es `.detail-view`.
   `lider.css` (`.lider-page`) parece código heredado sin uso en esta pantalla.
3. **Tareas del grupo y Detalle tarea grupal** tienen su propio `background` y
   `min-height: 100vh` dentro de `AppLayout`, lo que puede duplicar el fondo y forzar altura.
4. **Legal es pública** (`AppRouter.tsx:51-52`) y **Admin tiene layout propio**
   (`AppRouter.tsx:74-77`): no deberían entrar en el contenedor de `AppLayout`.
5. **Ya existe `--container-width: 1180px`** en `global.css:51`; se puede reutilizar o renombrar
   como `--ancho-contenido` para evitar dos tokens con el mismo propósito.
