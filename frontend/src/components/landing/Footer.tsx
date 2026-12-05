import '../../styles/landing-footer.css';

const description = 'Plataforma inteligente para la gestión de actividades académicas.';
const copyright = '© 2026 Acadex. Todos los derechos reservados.';

export const Footer = ({ isLandingPage = false }: { isLandingPage?: boolean }) => (
  <footer className={isLandingPage ? 'footer landing-footer' : 'footer'}>
    <div className="container footer-content">
      <div>
        <h3>Acadex</h3>
        <p>{description}</p>
      </div>

      <p className="footer-copy">{copyright}</p>
    </div>
  </footer>
);

export default Footer;
