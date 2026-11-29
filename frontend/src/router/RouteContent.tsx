import { Component, Suspense } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/route-content.css';

type BoundaryProps = { locationKey: string; children: ReactNode };
type BoundaryState = { locationKey: string; failed: boolean };

class RouteLoadBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { locationKey: this.props.locationKey, failed: false };

  static getDerivedStateFromProps({ locationKey }: BoundaryProps, state: BoundaryState): BoundaryState | null {
    return locationKey === state.locationKey ? null : { locationKey, failed: false };
  }

  static getDerivedStateFromError(): Pick<BoundaryState, 'failed'> {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="route-content">
        <h1>No pudimos cargar esta página</h1>
        <p role="alert">Comprueba tu conexión y vuelve a cargar.</p>
        <button type="button" onClick={() => window.location.reload()}>Volver a cargar</button>
      </main>
    );
  }
}

export function RouteContent({ children }: { children: ReactNode }) {
  const { key } = useLocation();
  return (
    <RouteLoadBoundary locationKey={key}>
      <Suspense fallback={<p className="route-content" role="status">Cargando página…</p>}>
        {children}
      </Suspense>
    </RouteLoadBoundary>
  );
}
