import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-main)', background: 'var(--bg-main)', minHeight: '50vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <h2>Oops, something went wrong.</h2>
          <p style={{ color: 'var(--text-muted)' }}>We are having trouble loading this section. Please try refreshing the page.</p>
          <button onClick={() => window.location.reload()} className="cta-button primary" style={{ marginTop: '1rem' }}>
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
