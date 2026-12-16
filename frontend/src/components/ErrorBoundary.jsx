import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="p-6 sm:p-8 font-sans max-w-2xl w-full bg-white border border-slate-200 rounded-2xl shadow-card">
            <div className="flex items-start gap-3.5 mb-5">
              <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">Something went wrong</h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  An unexpected rendering error occurred in Happy Home Rental.
                </p>
              </div>
            </div>

            <div className="bg-slate-900 text-rose-300 p-4 rounded-xl text-xs font-mono overflow-x-auto mb-4">
              {this.state.error?.toString()}
            </div>

            {this.state.errorInfo?.componentStack && (
              <details className="text-xs text-slate-600 mb-5">
                <summary className="cursor-pointer font-semibold text-slate-700 mb-1.5">
                  Technical Stack Trace
                </summary>
                <pre className="bg-slate-100 p-3 rounded-lg overflow-x-auto text-[11px] leading-relaxed">
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-semibold hover:bg-brand-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
