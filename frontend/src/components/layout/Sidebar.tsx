// Sidebar-panel
import { useId, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import moonIcon from "../../assets/backgrounds/moon-icon.png";
import iconoTareas from "../../assets/icons/sidebar/tareas_sidebar.png";
import iconoCalendario from "../../assets/icons/sidebar/calendario_sidebar.png";
import iconoEstadisticas from "../../assets/icons/sidebar/estadisticas_sidebar.png";
import logoAcadex from "../../assets/logos/1.png";
import { useAppSelector } from "../../hooks/hooks";

interface SidebarProps {
  onCrearRapido: () => void;
}

function Sidebar({ onCrearRapido }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { key } = useLocation();
  const [openOnLocation, setOpenOnLocation] = useState<string | null>(null);
  const mobileOpen = openOnLocation === key;
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const contentId = useId();

  const closeMobile = () => {
    if (!mobileOpen) return;
    setOpenOnLocation(null);
    mobileToggle.current?.focus();
  };

  const esAdmin=useAppSelector((state)=>state.auth.usuario?.es_admin);

const enlaces=[
{ to:"/panel", label:"panel", icono:null},  
{ to:"/tareas", label:"tareas", icono:iconoTareas},
{ to:"/calendario", label:"calendario", icono:iconoCalendario},
{ to:"/estadisticas", label:"estadisticas", icono:iconoEstadisticas},
{ to:"/grupos", label:"grupos", icono:null},
...(esAdmin?[{to:"/admin",label:"admin",icono:null}]:[]),
];

  return (
    <aside
      className={`pixel-sidebar ${isCollapsed ? "collapsed" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && mobileOpen) closeMobile();
      }}
    >
      <button
        ref={mobileToggle}
        type="button"
        className="pixel-mobile-menu-toggle"
        aria-expanded={mobileOpen}
        aria-controls={contentId}
        onClick={() => setOpenOnLocation(mobileOpen ? null : key)}
      >
        <i className={`bi ${mobileOpen ? "bi-x-lg" : "bi-list"}`} aria-hidden="true" />
        Menú
      </button>
      {/* Botón de toggle con Bootstrap Icons y estilo para pixel-art */}
      <button
        type="button"
        className="btn-toggle-sidebar"
        aria-label="Compactar navegación"
        aria-pressed={isCollapsed}
        aria-controls={contentId}
        onClick={() => setIsCollapsed(!isCollapsed)}
        title={isCollapsed ? "Expandir menú" : "Colapsar menú"}
      >
        <i className={`bi ${isCollapsed ? "bi-caret-right-fill" : "bi-caret-left-fill"}`}></i>
      </button>

      <div id={contentId} className="pixel-sidebar-body" data-mobile-open={mobileOpen}>
        <div className="pixel-sidebar-logo">
          <div className="pixel-brand-container">
            <img src={logoAcadex} alt="Acadex Logo" className="pixel-brand-icon" />
            <span className="pixel-sidebar-title">ACADEX</span>
          </div>

          {!isCollapsed && (
            <>
              <img src={moonIcon} alt="Modo Enfoque Luna" className="pixel-logo-moon" />
              <span className="pixel-sidebar-subtitle">Modo Enfoque</span>
            </>
          )}
        </div>

        <nav className="pixel-sidebar-nav" aria-label="Navegación principal">
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.to}
              to={enlace.to}
              aria-label={enlace.label}
              onClick={closeMobile}
              className={({ isActive }) =>
                isActive ? "pixel-nav-link active" : "pixel-nav-link"
              }
            >
              {enlace.icono ? (
                <img src={enlace.icono} alt="" className="pixel-nav-icono" />
              ) : (
                <span className="pixel-grid-icono" aria-hidden="true">
                  <span></span><span></span><span></span><span></span>
                </span>
              )}

              <span className="nav-text">{enlace.label}</span>
              {isCollapsed && <span className="pixel-tooltip" aria-hidden="true">{enlace.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="pixel-btn-crear"
          onClick={() => {
            closeMobile();
            onCrearRapido();
          }}
          aria-label="Crear rápido"
          title="Crear rápido"
        >
          + <span>CREAR RÁPIDO</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;