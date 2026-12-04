
import { Component, Suspense } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/route-content.css';

type BoundaryProps = { locationKey: string; children: ReactNode };
type BoundaryState = { locationKey: string; failed: boolean };

function RouteSkeleton() {
  return (
    <div className="route-content" role="status">
      <span className="route-content-sr-only">
        Cargando página…
      </span>

      <div className="route-skeleton" aria-hidden="true">
        <div className="route-skeleton__eyebrow" />
        <div className="route-skeleton__title" />

        <div className="route-skeleton__description">
          <div />
          <div />
        </div>

        <div className="route-skeleton__actions">
          <div />
          <div />
        </div>

        <div className="route-skeleton__panel">
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
        </div>
      </div>
    </div>
  );
}

class RouteLoadBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = {
    locationKey: this.props.locationKey,
    failed: false,
  };

  static getDerivedStateFromProps(
    { locationKey }: BoundaryProps,
    state: BoundaryState,
  ): BoundaryState | null {
    return locationKey === state.locationKey
      ? null
      : { locationKey, failed: false };
  }

  static getDerivedStateFromError(): Pick<BoundaryState, 'failed'> {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="route-content">
        <h1>No pudimos cargar esta página</h1>
        <p role="alert">
          Comprueba tu conexión y vuelve a cargar.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          Volver a cargar
        </button>
      </main>
    );
  }
}

export function RouteContent({ children }: { children: ReactNode }) {
  const { key } = useLocation();

  return (
    <RouteLoadBoundary locationKey={key}>
      <Suspense fallback={<RouteSkeleton />}>
        {children}
      </Suspense>
    </RouteLoadBoundary>
  );
}
