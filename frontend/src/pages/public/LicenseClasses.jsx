import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { formatEgpFromPiasters, getClassImage, getLocalized } from '../../utils/formatters.js';

export default function LicenseClasses() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCompare, setShowCompare] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    publicService
      .getLicenseClasses()
      .then((items) => {
        if (mounted) setClasses(items);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Failed to load license classes.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/road_driving_scene.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">LICENSE CLASSES</div>
          <h1 className="hero-title">
            Find the Right License Class <span className="text-red">for Your Journey.</span>
          </h1>
          <p className="hero-subtitle">
            Explore the 7 official driving license categories in Egypt, their age requirements,
            validity periods, and official EGP fees.
          </p>
        </div>
      </header>

      <section className="py-5">
        <div className="container py-3">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-3">
            <div>
              <div className="section-tag tag-start">OUR LICENSE CLASSES</div>
              <h2 className="section-title mb-0">Driving License Classes</h2>
            </div>
            <button
              type="button"
              className="btn btn-licentra-primary"
              onClick={() => setShowCompare((prev) => !prev)}
            >
              <i className="bi bi-layout-split me-2" />
              {showCompare ? 'Hide Comparison Table' : 'Compare Side by Side'}
            </button>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {showCompare && classes.length > 0 && (
            <div className="table-responsive rounded-4 border bg-surface shadow-sm mb-5 p-3">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr>
                    <th>Class</th>
                    <th>Minimum Age</th>
                    <th>Validity</th>
                    <th>Official Fee</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((cls) => (
                    <tr key={cls.id || cls._id || cls.code}>
                      <td className="fw-bold text-navy">{getLocalized(cls.name)}</td>
                      <td>{cls.minimumAge} years</td>
                      <td>{cls.validityYears ?? cls.defaultValidityYears} years</td>
                      <td className="fw-bold text-red">{formatEgpFromPiasters(cls.feePiasters ?? cls.feesPiasters)}</td>
                      <td>
                        <Link
                          to={`/apply?class=${encodeURIComponent(cls.id || cls._id || cls.code)}`}
                          className="btn btn-sm btn-outline-danger rounded-pill"
                        >
                          Apply
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" />
            </div>
          ) : (
            <div className="row g-4 justify-content-center">
              {classes.map((cls, idx) => (
                <div className="col-sm-6 col-lg-4 col-xl-3" key={cls.id || cls._id || cls.code}>
                  <div className="license-class-card h-100 d-flex flex-column p-4">
                    <div className="text-center mb-3 d-flex align-items-center justify-content-center" style={{ height: '104px' }}>
                      <img
                        src={getClassImage(cls.code ?? idx + 1)}
                        alt={getLocalized(cls.name)}
                        className="img-fluid"
                        style={{ maxHeight: '96px', objectFit: 'contain' }}
                      />
                    </div>
                    <h6 className="fw-bold text-navy mb-2">{getLocalized(cls.name)}</h6>
                    <p className="small text-muted flex-grow-1 mb-3">{getLocalized(cls.description)}</p>
                    <div className="p-2 px-3 rounded-3 bg-surface-alt border mb-3 text-start">
                      <ul className="list-unstyled small mb-0 d-flex flex-column gap-1">
                        <li><i className="bi bi-person-check text-red me-2" />Min. Age: <strong>{cls.minimumAge} yrs</strong></li>
                        <li><i className="bi bi-calendar3 text-red me-2" />Validity: <strong>{cls.validityYears ?? cls.defaultValidityYears} yrs</strong></li>
                        <li><i className="bi bi-cash-coin text-red me-2" />Fees: <strong className="licentra-tabular">{formatEgpFromPiasters(cls.feePiasters ?? cls.feesPiasters)}</strong></li>
                      </ul>
                    </div>
                    <Link
                      to={`/license-classes/${cls.code || cls.id || cls._id}`}
                      className="btn btn-licentra-primary btn-sm w-100 py-2"
                    >
                      Learn More <i className="bi bi-arrow-right ms-1" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
