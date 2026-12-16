import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { formatEgpFromPiasters, getLocalized } from '../../utils/formatters.js';

const LEGACY_SERVICE_ALIASES = {
  'first-license': 'NEW_LOCAL_LICENSE',
  renewal: 'RENEW_LICENSE',
  replacement: 'REPLACE_LOST_LICENSE',
  'detailed-license': 'RELEASE_DETAINED_LICENSE',
  international: 'NEW_INTERNATIONAL_LICENSE',
  retest: 'RETAKE_TEST',
};

export default function ServiceDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const rawKey = id || searchParams.get('id') || 'NEW_LOCAL_LICENSE';
  const resolvedCode = LEGACY_SERVICE_ALIASES[rawKey] || rawKey;

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    publicService
      .getServices()
      .then((items) => {
        if (mounted) setServices(items);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Failed to load service details.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const service =
    services.find((s) => s.code === resolvedCode || s.id === resolvedCode || s._id === resolvedCode) || services[0];

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/licentra_building.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">SERVICE DETAILS</div>
          <h1 className="hero-title">
            {service ? getLocalized(service.title || service.name) : 'DVLD Licensing Service'}
          </h1>
          <p className="hero-subtitle">
            {service ? getLocalized(service.description) : 'Official driving license service details.'}
          </p>
        </div>
      </header>

      <section className="py-5">
        <div className="container py-3">
          {error && <div className="alert alert-danger">{error}</div>}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" />
            </div>
          ) : service ? (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="p-4 rounded-4 border bg-surface shadow-sm mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="badge bg-danger-subtle text-danger">{service.code}</span>
                    <span className="fw-bold fs-5 text-red">
                      {formatEgpFromPiasters(service.feePiasters ?? service.feesPiasters)}
                    </span>
                  </div>
                  <h3 className="fw-bold text-navy mb-3">{getLocalized(service.title || service.name)}</h3>
                  <p className="text-secondary">{getLocalized(service.description)}</p>
                  <hr />
                  <h6 className="fw-bold text-navy mb-3">Key Requirements</h6>
                  <ul className="list-unstyled d-flex flex-column gap-2 small text-secondary">
                    <li><i className="bi bi-check-circle-fill text-red me-2" />Valid 14-digit Egyptian National ID</li>
                    <li><i className="bi bi-check-circle-fill text-red me-2" />Registered Citizen Portal Account</li>
                    <li><i className="bi bi-check-circle-fill text-red me-2" />Official EGP Fee Settlement ({formatEgpFromPiasters(service.feePiasters ?? service.feesPiasters)})</li>
                    <li><i className="bi bi-check-circle-fill text-red me-2" />Compliance with DVLD eligibility &amp; testing sequence rules</li>
                  </ul>
                  <div className="mt-4 d-flex flex-wrap gap-2">
                    <Link
                      to={`/apply?service=${encodeURIComponent(service.code)}`}
                      className="btn btn-licentra-primary px-4"
                    >
                      Apply for This Service <i className="bi bi-arrow-right ms-2" />
                    </Link>
                    <Link to="/services" className="btn btn-outline-secondary px-4">
                      All Services
                    </Link>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="p-4 rounded-4 border bg-surface shadow-sm">
                  <h6 className="fw-bold text-navy mb-3">Other DVLD Services</h6>
                  <div className="list-group list-group-flush">
                    {services.map((s) => (
                      <Link
                        key={s.id || s._id || s.code}
                        to={`/services/${s.code}`}
                        className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center px-2 py-2 border-0 rounded-3 mb-1 ${
                          s.code === service.code ? 'bg-danger-subtle text-danger fw-semibold' : ''
                        }`}
                      >
                        <span className="small">{getLocalized(s.title || s.name)}</span>
                        <span className="small fw-semibold">
                          {formatEgpFromPiasters(s.feePiasters ?? s.feesPiasters)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="alert alert-info">Service not found.</div>
          )}
        </div>
      </section>
    </>
  );
}
