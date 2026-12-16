import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('[Licentra ErrorBoundary]', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-4 bg-surface-alt">
        <div
          className="card border-0 shadow-lg rounded-4 p-4 p-md-5 text-center bg-surface-card"
          style={{ maxWidth: '520px', width: '100%' }}
        >
          <div className="mb-3">
            <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger-subtle text-danger" style={{ width: '64px', height: '64px' }}>
              <i className="bi bi-exclamation-octagon-fill fs-2" />
            </span>
          </div>
          <h4 className="fw-bold text-navy mb-2">Something Went Wrong</h4>
          <p className="small text-muted mb-4">{this.state.errorMessage}</p>
          <div className="d-flex justify-content-center gap-2">
            <button
              type="button"
              className="btn btn-licentra-primary px-4"
              onClick={() => window.location.reload()}
            >
              <i className="bi bi-arrow-clockwise me-1" /> Reload Page
            </button>
            <a href="/" className="btn btn-outline-secondary px-4">
              Return Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
