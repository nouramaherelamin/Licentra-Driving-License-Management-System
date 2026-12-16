import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { CardGridSkeleton } from '../../components/common/Skeletons.jsx';
import Reveal from '../../components/common/Reveal.jsx';
import { formatEgpFromPiasters, formatStatusLabel, getLocalized } from '../../utils/formatters.js';
import EmptyState from '../../components/common/EmptyState.jsx';

const ICON_BY_CODE = {
  NEW_LOCAL_LICENSE: { icon: 'bi-person-vcard', bg: 'bg-danger-subtle text-danger', category: 'licensing' },
  RENEW_LICENSE: { icon: 'bi-arrow-repeat', bg: 'bg-primary-subtle text-primary', category: 'licensing' },
  REPLACE_LOST_LICENSE: { icon: 'bi-file-earmark-medical', bg: 'bg-warning-subtle text-warning', category: 'replacement' },
  REPLACE_DAMAGED_LICENSE: { icon: 'bi-shield-exclamation', bg: 'bg-warning-subtle text-warning', category: 'replacement' },
  RELEASE_DETAINED_LICENSE: { icon: 'bi-unlock-fill', bg: 'bg-secondary-subtle text-secondary', category: 'compliance' },
  NEW_INTERNATIONAL_LICENSE: { icon: 'bi-globe-americas', bg: 'bg-success-subtle text-success', category: 'international' },
  RETAKE_TEST: { icon: 'bi-clipboard-check', bg: 'bg-info-subtle text-info', category: 'testing' },
};

export default function Services() {
  const [services, setServices] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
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
        if (mounted) setError(err.message || 'Failed to load services.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = services.filter((s) => {
    const matchesCat = filter === 'all' || (ICON_BY_CODE[s.code]?.category || 'licensing') === filter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      getLocalized(s.title || s.name).toLowerCase().includes(q) ||
      getLocalized(s.description).toLowerCase().includes(q) ||
      String(s.code || '').toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/licentra_building.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">OUR SERVICES</div>
          <h1 className="hero-title">
            Complete Driving <span className="text-red">License Services.</span>
          </h1>
          <p className="hero-subtitle">
            At Licentra, we provide a full range of driving and licensing services backed by the
            official DVLD Egypt engine to make your experience easy, fast, and secure.
          </p>
        </div>
      </header>

      <section className="py-5">
        <div className="container py-3">
          <div className="text-center mb-4">
            <div className="section-tag">OUR SERVICES</div>
            <h2 className="section-title">All Your Driving License Services in One Place</h2>
            <p className="section-subtitle">
              Live official DVLD services and server-computed EGP fees.
            </p>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div className="d-flex flex-wrap gap-2">
              {[
                { id: 'all', label: `All Services (${services.length})` },
                { id: 'licensing', label: 'New & Renewal' },
                { id: 'replacement', label: 'Replacements' },
                { id: 'international', label: 'International' },
                { id: 'testing', label: 'Retake Tests' },
                { id: 'compliance', label: 'Detained Release' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 ${
                    filter === tab.id ? 'btn-licentra-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div style={{ minWidth: '240px' }}>
              <input
                type="search"
                className="form-control form-control-sm rounded-pill px-3"
                placeholder="Search services..."
                aria-label="Search services"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <CardGridSkeleton count={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon="bi-search"
              title="No Matching Services"
              description="Try clearing your search keyword or switching to All Services."
              actionLabel="Reset Filters"
              onAction={() => {
                setFilter('all');
                setSearch('');
              }}
            />
          ) : (
            <div className="row g-4">
              {filtered.map((svc, idx) => {
                const meta = ICON_BY_CODE[svc.code] || {
                  icon: 'bi-file-earmark-check',
                  bg: 'bg-danger-subtle text-danger',
                };
                return (
                  <div className="col-md-6 col-lg-4" key={svc.id || svc._id || svc.code}>
                    <Reveal delay={idx * 60} className="h-100">
                      <div className="service-card h-100 d-flex flex-column">
                        <div className={`service-card-icon my-2 ${meta.bg}`}>
                          <i className={`bi ${meta.icon} fs-3`} />
                        </div>
                        <h5 className="service-card-title">{getLocalized(svc.title || svc.name)}</h5>
                        <p className="service-card-desc flex-grow-1">
                          {getLocalized(svc.description)}
                        </p>
                        {(svc.requiredDocuments || []).length > 0 && (
                          <div className="d-flex flex-wrap gap-1 mb-3">
                            {svc.requiredDocuments.map((doc) => (
                              <span key={doc} className="badge bg-light text-secondary border" style={{ fontSize: '0.68rem' }}>
                                <i className="bi bi-paperclip me-1" />
                                {formatStatusLabel(doc)}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                          <span className="fw-bold text-navy licentra-tabular">
                            {formatEgpFromPiasters(svc.feePiasters ?? svc.feesPiasters)}
                          </span>
                          <div className="d-flex align-items-center gap-2">
                            <Link
                              to={`/services/${svc.code || svc.id || svc._id}`}
                              className="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 d-inline-flex align-items-center"
                            >
                              Details
                            </Link>
                            <Link
                              to={`/apply?service=${encodeURIComponent(svc.code)}`}
                              className="btn btn-sm btn-licentra-primary rounded-pill px-3 py-1 d-inline-flex align-items-center"
                            >
                              Apply
                            </Link>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="py-5 bg-surface-alt">
        <div className="container py-3">
          <div className="text-center mb-5">
            <div className="section-tag">HOW IT WORKS</div>
            <h2 className="section-title">Get Your Driving License in 4 Easy Steps</h2>
          </div>
          <div className="row g-4">
            {[
              { num: '01', icon: '/assets/images/icons/icon_14_step_submit_application.svg', title: 'Choose a Service', desc: 'Select the official service you need from our catalog.' },
              { num: '02', icon: '/assets/images/icons/icon_15_step_book_test.svg', title: 'Submit Application', desc: 'Confirm eligibility and upload required documents.' },
              { num: '03', icon: '/assets/images/icons/icon_16_step_pay_fees.svg', title: 'Pass the Tests & Pay', desc: 'Complete required Vision, Written, and Practical tests.' },
              { num: '04', icon: '/assets/images/icons/icon_17_step_get_license.svg', title: 'Get Your License', desc: 'Receive your official driving license and digital card.' },
            ].map((step) => (
              <div className="col-sm-6 col-lg-3" key={step.num}>
                <div className="step-card h-100 text-center">
                  <span className="step-badge">{step.num}</span>
                  <div className="step-icon-box mx-auto">
                    <img src={step.icon} alt={step.title} width="36" height="36" />
                  </div>
                  <h5 className="step-title">{step.title}</h5>
                  <p className="step-desc">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
