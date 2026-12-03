import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('FLAVORA ErrorBoundary caught:', error, info);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="container"
          style={{
            paddingBlock: '5rem',
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
          }}
        >
          <div
            className="editorial-card"
            style={{ padding: '2.5rem', maxWidth: '32rem', display: 'grid', gap: '1rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--color-terracotta)' }}>
              <AlertTriangle size={36} aria-hidden="true" />
            </div>
            <h2>Something went wrong in the kitchen</h2>
            <p style={{ color: 'var(--color-ink-secondary)', fontSize: 'var(--text-sm)' }}>
              {this.state.errorMessage}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
              <button type="button" className="btn btn-primary" onClick={this.handleReset}>
                <RotateCcw size={16} aria-hidden="true" />
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
