import React, { Component, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { recordTelemetryError } from '../utils/telemetry';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('AuraCraft Studio ErrorBoundary caught an error:', error, errorInfo);
    recordTelemetryError(error.message || 'React render exception', 'ErrorBoundary', error.stack || errorInfo.componentStack || '');
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-6"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--text-1)' }}
        >
          <div
            className="max-w-md w-full rounded-2xl p-8 text-center space-y-5 shadow-2xl"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <div
              className="mx-auto w-14 h-14 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
              }}
            >
              <AlertTriangle className="w-7 h-7" style={{ color: 'var(--danger)' }} />
            </div>
            <div className="space-y-2">
              <p
                className="text-xs font-mono uppercase tracking-widest"
                style={{ color: 'var(--accent)' }}
              >
                Studio Recovery
              </p>
              <h1 className="text-xl font-semibold">Something interrupted AuraCraft Studio</h1>
              <p className="text-sm" style={{ color: 'var(--text-2)' }}>
                An unexpected UI error occurred. You can try recovering the view or reloading the studio.
              </p>
            </div>

            {import.meta.env.DEV && this.state.error?.message ? (
              <pre
                className="rounded-lg p-3 text-left text-xs font-mono overflow-x-auto"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  color: 'var(--danger)',
                }}
              >
                {this.state.error.message}
              </pre>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <RotateCcw className="w-4 h-4" />
                Try Again
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-1)',
                }}
              >
                <RotateCcw className="w-4 h-4" />
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
