import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    // Em produção poderia enviar para Sentry/Datadog; por ora, console.
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div
        role="alert"
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: '1.5rem',
        }}
      >
        <div className="card" style={{ maxWidth: 460, textAlign: 'center' }}>
          <div style={{ fontSize: '2rem' }}>💥</div>
          <h2 style={{ marginTop: '0.5rem' }}>Algo deu errado</h2>
          <p className="muted">
            Tivemos um problema ao renderizar esta tela. Você pode tentar voltar e abrir novamente.
          </p>
          <pre
            style={{
              textAlign: 'left',
              fontSize: '0.78rem',
              background: 'var(--bg-muted)',
              padding: '0.7rem',
              borderRadius: 8,
              overflowX: 'auto',
              marginTop: '0.75rem',
            }}
          >
            {this.state.error.message}
          </pre>
          <button className="btn" style={{ marginTop: '0.75rem' }} onClick={this.reset}>
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }
}
