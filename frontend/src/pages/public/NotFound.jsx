import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="py-5">
      <div className="container py-5 text-center" style={{ maxWidth: '600px' }}>
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger-subtle text-danger mb-4"
          style={{ width: '84px', height: '84px' }}
        >
          <i className="bi bi-sign-turn-right-fill fs-1" />
        </div>
        <div className="section-tag">ERROR 404</div>
        <h1 className="fw-bold text-navy mb-3">Page Not Found</h1>
        <p className="text-secondary mb-4">
          The page you are looking for may have moved or does not exist on the Licentra DVLD
          portal. Choose a verified destination below.
        </p>
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <Link to="/" className="btn btn-licentra-primary px-4">
            <i className="bi bi-house-door me-2" /> Back to Home
          </Link>
          <Link to="/services" className="btn btn-outline-secondary px-4">
            Explore Services
          </Link>
          <Link to="/apply" className="btn btn-outline-danger px-4">
            Citizen Portal
          </Link>
        </div>
      </div>
    </section>
  );
}
