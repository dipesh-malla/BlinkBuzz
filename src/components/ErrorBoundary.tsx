import { Component, type ReactNode } from 'react';

type State = { error: Error | null };

/** Shows a readable message instead of a blank page if something crashes while rendering. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('[BlinkBuzz] render error', error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', background: '#0B1913', color: '#F4F2E9', display: 'grid', placeItems: 'center', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ maxWidth: 520 }}>
          <p style={{ color: '#FF851B', fontWeight: 700, letterSpacing: '.2em', fontSize: 12 }}>BLINK BUZZ</p>
          <h1 style={{ fontSize: 28, margin: '12px 0' }}>Something went wrong loading this page.</h1>
          <p style={{ opacity: 0.75 }}>Please refresh. If it keeps happening, email info@blinkbuzz.com.np.</p>
          <pre style={{ marginTop: 20, whiteSpace: 'pre-wrap', fontSize: 12, opacity: 0.5 }}>{this.state.error.message}</pre>
        </div>
      </div>
    );
  }
}
