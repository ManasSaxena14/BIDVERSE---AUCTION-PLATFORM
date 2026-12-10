import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    // Context errors during hot reload are transient; recover on their own.
    if (error.message?.includes('must be used within')) {
      setTimeout(() => this.setState({ hasError: false, error: null }), 100);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-ink-950 p-8">
          <div className="max-w-md text-center">
            <p className="kicker">Something broke</p>
            <h1 className="display mt-3 text-4xl">This page didn't load</h1>
            <p className="mt-3 text-sm text-bone-2">{this.state.error?.message || 'An unexpected error stopped the page.'} Reloading usually fixes it.</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="btn btn-primary mt-8"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
