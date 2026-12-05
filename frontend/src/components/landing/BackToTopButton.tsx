import { useNavigate } from 'react-router-dom';
import '../../styles/landing-back-to-top.css';

export function BackToTopButton({ visible }: { visible: boolean }) {
  const navigate = useNavigate();
  const returnToStart = () => navigate('/', { replace: true });

  return (
    <div className="landing-back-to-top" data-visible={visible} aria-hidden={!visible}>
      <button type="button" className="landing-button landing-button--primary" aria-label="Volver arriba"
        tabIndex={visible ? undefined : -1} onClick={returnToStart}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
          <path d="M10 16V5M4 10h2V8h2V6h4v2h2v2h2" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
    </div>
  );
}
