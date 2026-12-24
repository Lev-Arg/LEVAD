import React from 'react';

interface ConvexErrorBoundaryProps {
  children: React.ReactNode;
}

interface ConvexErrorBoundaryState {
  error: Error | null;
  retryKey: number;
}

export class ConvexErrorBoundary extends React.Component<
  ConvexErrorBoundaryProps,
  ConvexErrorBoundaryState
> {
  state: ConvexErrorBoundaryState = {
    error: null,
    retryKey: 0,
  };

  static getDerivedStateFromError(error: Error): Partial<ConvexErrorBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('[Convex] Attendance request failed:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
        >
          <p className="font-bold">Could not load secure workspace data.</p>
          <p className="mt-1 break-words">{this.state.error.message}</p>
          <button
            type="button"
            className="mt-3 rounded-lg border border-rose-300 bg-white px-3 py-1.5 font-bold hover:bg-rose-100"
            onClick={() =>
              this.setState((state) => ({
                error: null,
                retryKey: state.retryKey + 1,
              }))
            }
          >
            Try again
          </button>
        </div>
      );
    }

    return <React.Fragment key={this.state.retryKey}>{this.props.children}</React.Fragment>;
  }
}
