import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { formatEgpFromPiasters, getClassImage, getLocalized } from '../../utils/formatters.js';

export default function LicenseClassDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const rawKey = id || searchParams.get('class') || 'CLASS_3';

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    publicService
      .getLicenseClasses()
      .then((items) => {
        if (mounted) setClasses(items);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Failed to load license class.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const normalizedKey = String(rawKey).toUpperCase().replace('-', '_');
  const numericKey = Number(String(rawKey).replace(/\D/g, ''));
  const cls =
    classes.find(
      (c) =>
        String(c.code) === String(rawKey) ||
        c.code === numericKey ||
        String(c.code) === normalizedKey ||
        c.id === rawKey ||
        c._id === rawKey
    ) || classes[0];

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/road_driving_scene.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">LICENSE CLASS DETAILS</div>
          <h1 className="hero-title">{cls ? getLocalized(cls.name) : 'Driving License Class'}</h1>
          <p className="hero-subtitle">
            {cls ? getLocalized(cls.description) : 'Detailed eligibility, validity, and fee specifications.'}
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
          ) : cls ? (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="p-4 rounded-4 border bg-surface shadow-sm">
                  <div className="row align-items-center g-4 mb-4">
                    <div className="col-md-5 text-center">
                      <img
                        src={getClassImage(cls.code)}
                        alt={getLocalized(cls.name)}
                        className="img-fluid"
                        style={{ maxHeight: '160px', objectFit: 'contain' }}
                      />
                    </div>
                    <div className="col-md-7">
                      <span className="badge bg-danger-subtle text-danger mb-2">{cls.code}</span>
                      <h3 className="fw-bold text-navy">{getLocalized(cls.name)}</h3>
                      <p className="text-secondary small">{getLocalized(cls.description)}</p>
                    </div>
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-sm-4">
                      <div className="p-3 rounded-3 bg-surface-alt border text-center">
                        <div className="small text-muted">Minimum Age</div>
                        <div className="fs-5 fw-bold text-navy">{cls.minimumAge} Years</div>
                      </div>
                    </div>
                    <div className="col-sm-4">
                      <div className="p-3 rounded-3 bg-surface-alt border text-center">
                        <div className="small text-muted">Validity Period</div>
                        <div className="fs-5 fw-bold text-navy">{cls.validityYears ?? cls.defaultValidityYears} Years</div>
                      </div>
                    </div>
                    <div className="col-sm-4">
                      <div className="p-3 rounded-3 bg-surface-alt border text-center">
                        <div className="small text-muted">Official Fee</div>
                        <div className="fs-5 fw-bold text-red">
                          {formatEgpFromPiasters(cls.feePiasters ?? cls.feesPiasters)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    <Link
                      to={`/apply?class=${encodeURIComponent(cls._id || cls.code)}`}
                      className="btn btn-licentra-primary px-4"
                    >
                      Apply for {getLocalized(cls.name)} <i className="bi bi-arrow-right ms-2" />
                    </Link>
                    <Link to="/license-classes" className="btn btn-outline-secondary px-4">
                      Back to All Classes
                    </Link>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="p-4 rounded-4 border bg-surface shadow-sm">
                  <h6 className="fw-bold text-navy mb-3">All License Classes</h6>
                  <div className="list-group list-group-flush">
                    {classes.map((item) => (
                      <Link
                        key={item.id || item._id || item.code}
                        to={`/license-classes/${item.code}`}
                        className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center px-2 py-2 border-0 rounded-3 mb-1 ${
                          item.code === cls.code ? 'bg-danger-subtle text-danger fw-semibold' : ''
                        }`}
                      >
                        <span className="small">{getLocalized(item.name)}</span>
                        <span className="small fw-semibold">
                          {formatEgpFromPiasters(item.feePiasters ?? item.feesPiasters)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="alert alert-info">License class not found.</div>
          )}
        </div>
      </section>
    </>
  );
}
