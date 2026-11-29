import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import logoDark from '../../assets/logos/logo_acadex_dark_nav.webp';
import logoLight from '../../assets/logos/logo_acadex_light_nav.webp';
import { useTheme } from '../../contexts/ThemeContext';
import { ThemeToggle } from '../shared/ThemeToggle';
import { landingNavigation } from './landingNavigation';
import type { LandingSectionId } from './landingNavigation';
import '../../styles/public-buttons.css';
import '../../styles/public-navbar.css';

const actions = [
  { href: '/iniciarSesion', label: 'Iniciar sesión', style: 'secondary' },
  { href: '/registrarse', label: 'Registrarse', style: 'primary' },
] as const;

export function PublicNavbar({ activeSection }: { activeSection?: LandingSectionId }) {
  const { isDarkMode } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const closeMenu = () => setIsMenuOpen(false);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape' || !isMenuOpen) return;
    event.preventDefault();
    closeMenu();
    menuButtonRef.current?.focus();
  };

  const renderSections = (onClick?: () => void) => landingNavigation.map(({ id, href, label }) => (
    <Link key={id} to={href} onClick={onClick} className="public-nav-link"
      aria-current={activeSection === id ? 'location' : undefined}>
      {label}
    </Link>
  ));

  const renderActions = (onClick?: () => void) => actions.map(({ href, label, style }) => (
    <Link key={href} to={href} onClick={onClick} className={`landing-button landing-button--${style}`}>{label}</Link>
  ));

  return (
    <header className="header public-navbar public-navbar--with-menu" onKeyDown={handleMenuKeyDown}>
      <nav className="navbar container" aria-label="Navegación principal">
        <div className="logo">
          <Link to="/" onClick={closeMenu} aria-label="Ir al inicio de Acadex">
            <img src={isDarkMode ? logoDark : logoLight} alt="" />
          </Link>
        </div>

        <div className="nav-links">{renderSections()}</div>

        <div className="nav-actions">
          {renderActions()}
          <ThemeToggle label="Tema claro" />
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          className="menu-toggle"
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <i className={isMenuOpen ? 'bi bi-x-lg' : 'bi bi-list'} aria-hidden="true" />
        </button>
      </nav>

      <nav id={menuId} className="mobile-menu" aria-label="Navegación móvil" hidden={!isMenuOpen}>
        {renderSections(closeMenu)}
        <div className="mobile-menu-actions">{renderActions(closeMenu)}</div>
      </nav>
    </header>
  );
}
