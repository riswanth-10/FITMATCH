import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('FITMATCH ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let displayMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          displayMessage = `Data access notice (${parsed.operationType || 'operation'} on ${parsed.path || 'record'}): ${parsed.error}`;
        }
      } catch {
        // Keep original message
      }

      return (
        <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              Something interrupted your session
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed break-words">
              {displayMessage}
            </p>
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.reload();
                }}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 transition-opacity cursor-pointer"
              >
                Reload FITMATCH
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
