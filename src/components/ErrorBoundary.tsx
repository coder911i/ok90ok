import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected display error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('UI ErrorBoundary caught:', error.message);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, message: '' });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface px-4 py-12">
        <div className="max-w-md w-full bg-white border border-light-outline-variant rounded-2xl p-8 text-center shadow-sm flex flex-col items-center gap-4">
          <img
            src="/favicon.png"
            alt="Astro Logical Solutions"
            className="w-14 h-14 object-contain"
          />
          <h1 className="font-headline text-xl font-bold text-light-on-surface">
            Something went wrong
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
            This page ran into an unexpected issue. Your cart and saved records are safe — please reload to continue.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="px-6 py-2.5 rounded-xl bg-light-primary text-white font-label text-sm font-semibold hover:opacity-95 cursor-pointer transition-opacity"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}
