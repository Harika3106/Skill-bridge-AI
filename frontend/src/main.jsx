import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Top-level error boundary to catch white screen crashes
class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: '#f4f6fc', fontFamily: 'sans-serif', padding: '32px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
          <h2 style={{ color: '#ef4444', margin: '0 0 12px' }}>App Startup Error</h2>
          <pre style={{
            background: '#fff', border: '1px solid #fecaca', borderRadius: '8px',
            padding: '16px', fontSize: '13px', color: '#991b1b',
            maxWidth: '700px', overflowX: 'auto', whiteSpace: 'pre-wrap'
          }}>
            {this.state.error?.message}
            {'\n\n'}
            {this.state.error?.stack}
          </pre>
          <button
            onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
            style={{
              marginTop: '20px', background: '#635bff', color: 'white',
              border: 'none', padding: '10px 24px', borderRadius: '8px',
              fontSize: '14px', fontWeight: '700', cursor: 'pointer'
            }}
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <RootErrorBoundary>
    <App />
  </RootErrorBoundary>
);