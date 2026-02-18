import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    void error;
    void errorInfo;
  }

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-stone-100 px-4">
          <div className="max-w-md w-full text-center">
            <h1 className="text-2xl font-semibold text-stone-800 mb-2">Something went wrong</h1>
            <p className="text-stone-600 mb-6">{this.state.error.message}</p>
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2 bg-stone-800 text-white rounded-xl hover:bg-stone-700 transition-colors border border-stone-300"
            >
              Go home
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
