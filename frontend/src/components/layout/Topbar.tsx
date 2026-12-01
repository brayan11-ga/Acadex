// src/components/layout/Topbar.tsx
import { useId, useRef, useState } from 'react';
import { ThemeToggle } from '../landing/ThemeToggle';
import { useNavigate } from 'react-router-dom';
import '../../styles/Topbar.css'

interface TopbarProps {
  nombreUsuario: string;
  rolUsuario: string;
  token: string | null;
  onAbrirModalLogout: () => void;
}

export const Topbar = ({ nombreUsuario, rolUsuario, token, onAbrirModalLogout }: TopbarProps) => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();
  const menuId = useId();
  const profileButton = useRef<HTMLButtonElement>(null);

  return (
    <header className="panel-topbar">
      <div className="search-container pixel-panel-flat">
        <span className="search-icon">🔍</span>
        <input type="text" aria-label="Buscar tareas o comandos" placeholder="Buscar tareas o comandos..." className="pixel-input-search" />
      </div>

      <div className="topbar-actions">
        <ThemeToggle />
        <div
          className="user-profile-wrapper"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setMenuAbierto(false);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && menuAbierto) {
              setMenuAbierto(false);
              profileButton.current?.focus();
            }
          }}
        >
          <button
            ref={profileButton}
            type="button"
            className="user-profile-clickable"
            aria-expanded={menuAbierto}
            aria-controls={menuId}
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            <div className="user-profile">
              <div className="btn-notificacion" aria-label="Notificaciones">🔔</div>
              <div className="user-info">
                <span className="user-name">{nombreUsuario}</span>
                <span className="user-role">{rolUsuario}</span>
              </div>
              <div className="user-avatar pixel-avatar"></div>
            </div>
          </button>

          <div className="user-dropdown-menu" id={menuId} hidden={!menuAbierto}>
              {token ? (
                <>
                  <button
                    onClick={() => {
                      setMenuAbierto(false);
                      navigate('/perfil');
                    }}
                    className="btn-dropdown-opcion"
                  >
                    ⚙️ Configuración
                  </button>
                  <button
                    onClick={() => {
                      setMenuAbierto(false);
                      profileButton.current?.focus();
                      onAbrirModalLogout();
                    }}
                    className="btn-cerrar-sesion"
                  >
                    🚪 Cerrar Sesión
                  </button>
                </>
              ) : (
                <button onClick={() => navigate('/iniciarSesion')} className="btn-cerrar-sesion btn-login-link">
                  🔑 Iniciar Sesión
                </button>
              )}
          </div>
      </div>
      </div>
    </header>
  );
};