import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { getPublicFileUrl } from '../../services/apiClient.js';
import { CardGridSkeleton } from '../../components/common/Skeletons.jsx';
import Reveal from '../../components/common/Reveal.jsx';
import '../../styles/homeReference.css';
import {
  formatDate,
  formatEgpFromPiasters,
  formatStatusLabel,
  getClassImage,
  getLocalized,
} from '../../utils/formatters.js';

const SERVICE_ICON_MAP = {
  NEW_LOCAL_LICENSE: { icon: 'bi-car-front-fill', tone: 'bg-danger-subtle text-danger' },
  RENEW_LICENSE: { icon: 'bi-arrow-repeat', tone: 'bg-info-subtle text-info' },
  REPLACE_LOST_LICENSE: { icon: 'bi-arrow-left-right', tone: 'bg-warning-subtle text-warning' },
  REPLACE_DAMAGED_LICENSE: { icon: 'bi-shield-exclamation', tone: 'bg-warning-subtle text-warning' },
  RELEASE_DETAINED_LICENSE: { icon: 'bi-unlock-fill', tone: 'bg-primary-subtle text-primary' },
  NEW_INTERNATIONAL_LICENSE: { icon: 'bi-globe-americas', tone: 'bg-success-subtle text-success' },
  RETAKE_TEST: { icon: 'bi-clipboard-check', tone: 'bg-secondary-subtle text-secondary' },
};

const QUICK_ACTIONS = [
  {
    icon: 'bi-car-front',
    title: 'Apply Online',
    desc: 'For your license or service',
    to: '/apply',
  },
  {
    icon: 'bi-calendar2-check',
    title: 'Book a Driving Test',
    desc: 'Find and reserve a test slot',
    to: '/user/appointments',
  },
  {
    icon: 'bi-card-checklist',
    title: 'Track Application',
    desc: 'Check your application status',
    to: '/user/applications',
  },
  {
    icon: 'bi-wallet2',
    title: 'Pay Official Fees',
    desc: 'Secure and transparent payment',
    to: '/user/payments',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    num: '1',
    icon: 'bi-file-earmark-arrow-up',
    title: '1. Apply & Upload Docs',
    desc: 'Choose the service and upload the required documents.',
  },
  {
    num: '2',
    icon: 'bi-credit-card-2-front',
    title: '2. Pay Official Fees',
    desc: 'Pay the official fees securely online or at an authorized counter.',
  },
  {
    num: '3',
    icon: 'bi-calendar-check',
    title: '3. Take the Tests',
    desc: 'Book your driving tests and complete the required exams.',
  },
  {
    num: '4',
    icon: 'bi-person-vcard',
    title: '4. Get Your License',
    desc: 'Receive your official license after approval.',
  },
];

const NEWS_FALLBACK_IMAGES = [
  '/assets/images/news/safety_tips.png',
  '/assets/images/news/practical_tracks.png',
  '/assets/images/news/international_license.png',
];

export default function Home() {
  const [services, setServices] = useState([]);
  const [classes, setClasses] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [estServiceCode, setEstServiceCode] = useState('NEW_LOCAL_LICENSE');
  const [estClassCode, setEstClassCode] = useState('3');
  const [calcPulse, setCalcPulse] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      publicService.getServices(),
      publicService.getLicenseClasses(),
      publicService.getNews({ page: 1, limit: 2 }),
    ])
      .then(([svc, cls, newsRes]) => {
        if (!mounted) return;
        setServices(svc || []);
        setClasses(cls || []);
        setNews(newsRes.items || []);
        if (svc?.length > 0) {
          setEstServiceCode((prev) => (svc.some((s) => s.code === prev) ? prev : svc[0].code));
        }
        if (cls?.length > 0) {
          setEstClassCode((prev) =>
            cls.some((c) => String(c.code) === String(prev)) ? prev : String(cls[0].code)
          );
        }
        setError('');
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Unable to load live DVLD catalog.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const featuredServices = services.filter((s) => s.code !== 'RETAKE_TEST').slice(0, 4);
  const estService = services.find((s) => s.code === estServiceCode) || services[0];
  const estClass =
    classes.find((c) => String(c.code) === String(estClassCode)) || classes[2] || classes[0];
  const includeClassFee = estService?.code === 'NEW_LOCAL_LICENSE';
  const estAppFee = estService?.feePiasters ?? 0;
  const estClassFee = includeClassFee ? (estClass?.feePiasters ?? 0) : 0;
  const estTotalPiasters = estAppFee + estClassFee;
  const estReqDocs = estService?.requiredDocuments || [];

  const handleCalculateHighlight = () => {
    setCalcPulse(true);
    setTimeout(() => setCalcPulse(false), 450);
  };

  return (
    <>
      {/* ===================================================================
          C. SPLIT HERO SECTION (Deep Navy Left + Building Photo Right + Curve)
         =================================================================== */}
      <header className="ref-hero">
        <div
          className="ref-hero-bg-photo"
          style={{ backgroundImage: "url('/assets/images/hero/licentra_building.png')" }}
          aria-hidden="true"
        />
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="ref-hero-content">
            <div className="ref-hero-pill">
              <i className="bi bi-shield-check text-warning" />
              <span>Arab Republic of Egypt | Driving &amp; Vehicle License Department (DVLD)</span>
            </div>
            <h1 className="ref-hero-title">
              Drive Your Future With <span className="text-red">Confidence.</span>
            </h1>
            <p className="ref-hero-desc">
              The official digital platform for all driving license services &mdash; apply online,
              book your driving tests, pay official fees, and track your applications securely
              anytime, anywhere.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/apply" className="btn btn-licentra-primary px-4">
                Start Online Application <i className="bi bi-arrow-right ms-1" />
              </Link>
              <Link to="/services" className="btn ref-hero-btn-white">
                <i className="bi bi-play-circle-fill text-red" /> Explore Services
              </Link>
            </div>
          </div>
        </div>

        {/* Smooth decorative curved lower edge */}
        <svg
          className="ref-hero-wave"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,18 Q180,68 420,44 T1020,44 T1440,16 L1440,70 L0,70 Z"
            fill="#e72f3d"
            opacity="0.9"
          />
          <path
            d="M0,30 Q180,74 420,52 T1020,52 T1440,28 L1440,70 L0,70 Z"
            fill="var(--bg-body, #ffffff)"
          />
        </svg>
      </header>

      {/* ===================================================================
          D. OVERLAPPING WHITE QUICK ACTIONS STRIP
         =================================================================== */}
      <div className="container ref-quick-strip-wrap">
        <div className="ref-quick-strip">
          <div className="row g-0">
            {QUICK_ACTIONS.map((item, idx) => (
              <div
                key={item.title}
                className={`col-12 col-sm-6 col-lg-3 ${idx < QUICK_ACTIONS.length - 1 ? 'ref-quick-divider' : ''}`}
              >
                <Link to={item.to} className="ref-quick-item">
                  <span className="ref-quick-item-icon">
                    <i className={`bi ${item.icon}`} />
                  </span>
                  <div className="min-w-0">
                    <div className="fw-bold text-navy small">{item.title}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {item.desc}
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===================================================================
          E. OFFICIAL SERVICES (4-Column Responsive Cards)
         =================================================================== */}
      <section className="py-5">
        <div className="container pt-2">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="ref-eyebrow">Official Services</div>
              <h2 className="fw-bold text-navy mb-1">
                All Your Driving License Services in One Place
              </h2>
              <p className="small text-muted mb-0">
                Choose the service you need and apply online with a few simple steps.
              </p>
            </div>
            <Link to="/services" className="btn btn-sm btn-outline-danger rounded-pill px-3">
              View All Services <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>

          {error && (
            <div className="alert alert-warning rounded-4 small mb-4">
              <i className="bi bi-exclamation-triangle me-2" />
              {error}
            </div>
          )}

          {loading ? (
            <CardGridSkeleton count={4} />
          ) : (
            <div className="row g-3">
              {featuredServices.map((svc, idx) => {
                const meta = SERVICE_ICON_MAP[svc.code] || {
                  icon: 'bi-file-earmark-check',
                  tone: 'bg-danger-subtle text-danger',
                };
                return (
                  <div className="col-12 col-sm-6 col-lg-3" key={svc.id || svc._id || svc.code}>
                    <Reveal delay={idx * 50} className="h-100">
                      <div className="ref-service-card">
                        <div className={`ref-service-icon ${meta.tone}`}>
                          <i className={`bi ${meta.icon}`} />
                        </div>
                        <h6 className="fw-bold text-navy mb-2">
                          {getLocalized(svc.title || svc.name)}
                        </h6>
                        <p className="small text-muted flex-grow-1 mb-3">
                          {getLocalized(svc.description) || 'Official DVLD digital licensing service.'}
                        </p>
                        <div className="d-flex justify-content-between align-items-center pt-2">
                          <span className="ref-fee-pill">
                            {formatEgpFromPiasters(svc.feePiasters ?? svc.feesPiasters)}
                          </span>
                          <Link
                            to={`/apply?service=${encodeURIComponent(svc.code)}`}
                            className="ref-circle-arrow"
                            aria-label={`Apply for ${getLocalized(svc.title || svc.name)}`}
                            title="Start Application"
                          >
                            <i className="bi bi-arrow-right" />
                          </Link>
                        </div>
                      </div>
                    </Reveal>
                  </div>
                );
              })}
            </div>
          )}

          {/* =================================================================
              F. OFFICIAL EGP FEE ESTIMATOR (Dark Navy Left + Light Right)
             ================================================================= */}
          {services.length > 0 && classes.length > 0 && (
            <Reveal delay={60} className="mt-5">
              <div id="fee-estimator" className="ref-estimator-shell">
                <div className="row g-0 align-items-stretch">
                  {/* Dark Navy Left Panel */}
                  <div className="col-lg-5 ref-estimator-left d-flex flex-column justify-content-between">
                    <div>
                      <div className="ref-eyebrow text-danger">Fee Estimator</div>
                      <h3 className="fw-bold text-white mb-2">Official EGP Fee Estimator</h3>
                      <p className="small text-white-50 mb-4">
                        Select the service and license class to preview the official fees and
                        required documents.
                      </p>

                      <div className="d-flex flex-column gap-3 mb-4">
                        <div>
                          <label htmlFor="est-service" className="form-label small text-white-50 mb-1">
                            Service Type
                          </label>
                          <select
                            id="est-service"
                            className="form-select"
                            value={estServiceCode}
                            onChange={(e) => setEstServiceCode(e.target.value)}
                          >
                            {services.map((s) => (
                              <option key={s.id || s.code} value={s.code}>
                                {getLocalized(s.title || s.name)}
                              </option>
                            ))}
                          </select>
                        </div>

                        {includeClassFee && (
                          <div>
                            <label htmlFor="est-class" className="form-label small text-white-50 mb-1">
                              License Class
                            </label>
                            <select
                              id="est-class"
                              className="form-select"
                              value={estClassCode}
                              onChange={(e) => setEstClassCode(e.target.value)}
                            >
                              {classes.map((c) => (
                                <option key={c.id || c.code} value={String(c.code)}>
                                  Class {c.code} &mdash; {getLocalized(c.name)}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCalculateHighlight}
                        className="btn btn-licentra-primary flex-grow-1"
                      >
                        <i className="bi bi-calculator me-1" /> Calculate Fees
                      </button>
                      <Link
                        to={`/apply?service=${encodeURIComponent(estServiceCode)}${
                          includeClassFee && estClass?.id
                            ? `&class=${encodeURIComponent(estClass.id)}`
                            : ''
                        }`}
                        className="btn btn-outline-light rounded-pill px-3"
                      >
                        Apply <i className="bi bi-arrow-right ms-1" />
                      </Link>
                    </div>
                  </div>

                  {/* Light Right Panel */}
                  <div className="col-lg-7 ref-estimator-right d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <span
                          className="rounded-3 bg-danger-subtle text-danger d-inline-flex align-items-center justify-content-center"
                          style={{ width: '36px', height: '36px' }}
                        >
                          <i className="bi bi-receipt" />
                        </span>
                        <h5 className="fw-bold text-navy mb-0">Estimated Fee Breakdown</h5>
                      </div>

                      <div className="d-flex justify-content-between py-2 border-bottom small">
                        <span className="text-muted">Application Fee</span>
                        <strong className="text-navy licentra-tabular">
                          {formatEgpFromPiasters(estAppFee)}
                        </strong>
                      </div>
                      <div className="d-flex justify-content-between py-2 border-bottom small">
                        <span className="text-muted">Class Issuance Fee</span>
                        <strong className="text-navy licentra-tabular">
                          {includeClassFee ? formatEgpFromPiasters(estClassFee) : 'Not applicable'}
                        </strong>
                      </div>

                      <div
                        className={`ref-estimator-total-bar d-flex justify-content-between align-items-center my-3 ${
                          calcPulse ? 'border-danger' : ''
                        }`}
                      >
                        <span className="fw-bold text-navy">Estimated Total</span>
                        <span className="fs-4 fw-bold text-red licentra-tabular">
                          {formatEgpFromPiasters(estTotalPiasters)}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="row g-2 mb-2">
                        <div className="col-sm-4">
                          <div className="ref-estimator-spec">
                            <i className="bi bi-person-badge text-red fs-5" />
                            <div>
                              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                Min. Age
                              </div>
                              <div className="fw-bold text-navy small">
                                {estClass?.minimumAge || 18} years
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-4">
                          <div className="ref-estimator-spec">
                            <i className="bi bi-calendar2-range text-red fs-5" />
                            <div>
                              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                Validity
                              </div>
                              <div className="fw-bold text-navy small">
                                {estClass?.validityYears || 10} years
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-4">
                          <div className="ref-estimator-spec">
                            <i className="bi bi-file-earmark-text text-red fs-5" />
                            <div>
                              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                Required Documents
                              </div>
                              <div className="fw-bold text-navy small">
                                {estReqDocs.length > 0
                                  ? `${estReqDocs.length} document${estReqDocs.length > 1 ? 's' : ''}`
                                  : 'None required'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      {estReqDocs.length > 0 && (
                        <div className="d-flex flex-wrap gap-1 mt-2">
                          {estReqDocs.map((doc) => (
                            <span
                              key={doc}
                              className="badge bg-surface-alt text-navy border rounded-pill px-2 py-1 fw-normal"
                              style={{ fontSize: '0.74rem' }}
                            >
                              <i className="bi bi-check2 text-red me-1" />
                              {formatStatusLabel(doc)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ===================================================================
          G. HOW IT WORKS (4-Step Horizontal Process with Arrows)
         =================================================================== */}
      <section className="py-5 bg-surface-alt">
        <div className="container">
          <div className="text-center mb-4">
            <div className="ref-eyebrow ref-eyebrow-center">How It Works</div>
            <h2 className="fw-bold text-navy mb-1">
              From Application to Official License in 4 Simple Steps
            </h2>
            <p className="small text-muted mb-0">
              A clear and fully digital process to get your driving license.
            </p>
          </div>

          <div className="ref-process-row">
            {HOW_IT_WORKS_STEPS.map((step, idx) => (
              <Reveal delay={idx * 60} key={step.num}>
                <div className="ref-process-step">
                  <div className="ref-process-icon">
                    <i className={`bi ${step.icon}`} />
                  </div>
                  <h6 className="fw-bold text-navy mb-1">{step.title}</h6>
                  <p className="small text-muted mb-0">{step.desc}</p>
                  {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                    <i className="bi bi-arrow-right ref-process-arrow" aria-hidden="true" />
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          H. LICENSE CATEGORIES (7-Column Desktop Strip)
         =================================================================== */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="ref-eyebrow">License Categories</div>
              <h2 className="fw-bold text-navy mb-1">Choose the Right License Class for You</h2>
              <p className="small text-muted mb-0">
                Compare license classes, requirements, and fees to find the one that suits your needs.
              </p>
            </div>
            <Link to="/license-classes" className="btn btn-sm btn-outline-danger rounded-pill px-3">
              Compare All Classes <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>

          <div className="ref-classes-grid">
            {classes.map((cls, idx) => (
              <Reveal delay={idx * 40} key={cls.id || cls._id || cls.code} className="h-100">
                <div className="ref-class-card h-100">
                  <div className="mb-2" style={{ height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img
                      src={getClassImage(cls.code ?? idx + 1)}
                      alt={getLocalized(cls.name)}
                      loading="lazy"
                      className="img-fluid"
                      style={{ maxHeight: '58px', objectFit: 'contain' }}
                    />
                  </div>
                  <div className="fw-bold text-navy small lh-sm mb-1">
                    {getLocalized(cls.name)}
                  </div>
                  <div className="ref-class-specs flex-grow-1">
                    <div className="d-flex justify-content-between mb-1">
                      <span className="text-muted">Min. Age:</span>
                      <strong className="text-navy">{cls.minimumAge} yrs</strong>
                    </div>
                    <div className="d-flex justify-content-between mb-1">
                      <span className="text-muted">Validity:</span>
                      <strong className="text-navy">
                        {cls.validityYears ?? cls.defaultValidityYears} yrs
                      </strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Fee:</span>
                      <strong className="text-red licentra-tabular">
                        {formatEgpFromPiasters(cls.feePiasters ?? cls.feesPiasters)}
                      </strong>
                    </div>
                  </div>
                  <Link
                    to={`/license-classes/${cls.code || cls.id || cls._id}`}
                    className="btn btn-licentra-primary btn-sm w-100 py-1 px-2"
                    style={{ fontSize: '0.76rem' }}
                  >
                    View Details <i className="bi bi-arrow-right ms-1" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          I. ABOUT LICENTRA (3-Column Split: Building | Copy | 3 Trust Points)
         =================================================================== */}
      <section className="py-5 bg-surface-alt">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-3 col-md-5">
              <Reveal>
                <img
                  src="/assets/images/hero/licentra_building.png"
                  alt="Licentra Headquarters"
                  loading="lazy"
                  className="img-fluid rounded-4 shadow-sm w-100"
                  style={{ objectFit: 'cover', maxHeight: '210px' }}
                />
              </Reveal>
            </div>
            <div className="col-lg-5 col-md-7">
              <Reveal delay={50}>
                <div className="ref-eyebrow">About Licentra</div>
                <h3 className="fw-bold text-navy mb-2">
                  Making Roads Safer for a <span className="text-red">Better Tomorrow</span>
                </h3>
                <p className="small text-secondary mb-3">
                  Licentra modernizes Egypt&rsquo;s Driving &amp; Vehicle License Department with
                  automated eligibility checks, role-based officer workflows, and verifiable citizen
                  records across all governorates.
                </p>
                <Link to="/about" className="text-red fw-semibold small text-decoration-none">
                  Learn More About Licentra <i className="bi bi-arrow-right ms-1" />
                </Link>
              </Reveal>
            </div>
            <div className="col-lg-4">
              <Reveal delay={90}>
                <div className="d-flex flex-column gap-2">
                  <div className="ref-about-pillar">
                    <span className="ref-about-pillar-icon">
                      <i className="bi bi-shield-check" />
                    </span>
                    <div>
                      <div className="fw-bold text-navy small">Verified Citizen Identity</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        14-digit National ID &amp; secure document review
                      </div>
                    </div>
                  </div>
                  <div className="ref-about-pillar">
                    <span className="ref-about-pillar-icon">
                      <i className="bi bi-cpu" />
                    </span>
                    <div>
                      <div className="fw-bold text-navy small">Automated Rule Engine</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        Instant age, detention &amp; prerequisite checks
                      </div>
                    </div>
                  </div>
                  <div className="ref-about-pillar">
                    <span className="ref-about-pillar-icon">
                      <i className="bi bi-journal-check" />
                    </span>
                    <div>
                      <div className="fw-bold text-navy small">Full Audit Transparency</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        Every decision, exam, and payment is logged
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          J. LATEST NEWS & ANNOUNCEMENTS (2-Column Horizontal Cards)
         =================================================================== */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <div>
              <div className="ref-eyebrow">Official Advisories</div>
              <h2 className="fw-bold text-navy mb-0">Latest News &amp; Announcements</h2>
            </div>
            <Link to="/news" className="text-red fw-semibold small text-decoration-none">
              View All News <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>

          {news.length === 0 && !loading ? (
            <div className="p-4 rounded-4 border bg-surface-card text-center text-muted small">
              <i className="bi bi-newspaper fs-4 d-block mb-1 opacity-50" />
              No published news articles yet. Official DVLD advisories will appear here once published.
            </div>
          ) : (
            <div className="row g-4">
              {news.map((item, idx) => (
                <div className="col-lg-6" key={item.id || item._id || item.slug}>
                  <Reveal delay={idx * 65} className="h-100">
                    <article className="ref-news-card">
                      <div className="ref-news-thumb">
                        <img
                          src={
                            item.coverImage || item.coverFileId
                              ? getPublicFileUrl(item.coverImage || item.coverFileId)
                              : NEWS_FALLBACK_IMAGES[idx % NEWS_FALLBACK_IMAGES.length]
                          }
                          alt={getLocalized(item.title)}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src =
                              NEWS_FALLBACK_IMAGES[idx % NEWS_FALLBACK_IMAGES.length];
                          }}
                        />
                      </div>
                      <div className="p-3 p-md-4 d-flex flex-column justify-content-between flex-grow-1">
                        <div>
                          <div className="small text-muted mb-1">
                            <i className="bi bi-calendar3 text-red me-1" />
                            {formatDate(item.publishedAt || item.createdAt)}
                          </div>
                          <h6 className="fw-bold text-navy mb-2">{getLocalized(item.title)}</h6>
                          <p className="small text-muted mb-2">{getLocalized(item.summary)}</p>
                        </div>
                        <div className="text-end">
                          <Link
                            to={`/news/${item.slug || item.id || item._id}`}
                            className="text-red fw-semibold small text-decoration-none"
                          >
                            Read Notice <i className="bi bi-arrow-right ms-1" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================
          K. FINAL RED CTA BANNER
         =================================================================== */}
      <section className="ref-cta-banner">
        <div
          className="ref-cta-bg-car"
          style={{ backgroundImage: "url('/assets/images/hero/road_driving_scene.png')" }}
          aria-hidden="true"
        />
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-3">
            <div className="col-lg-7">
              <h3 className="fw-bold text-white mb-1">
                Ready to Start Your Driving License Application?
              </h3>
              <p className="small text-white opacity-90 mb-0">
                Verify your eligibility, upload supporting documents, and track your examinations
                online through the official Licentra Citizen Portal.
              </p>
            </div>
            <div className="col-lg-5 d-flex flex-wrap gap-2 justify-content-lg-end">
              <Link to="/apply" className="btn ref-hero-btn-white px-4">
                Apply Online Now <i className="bi bi-arrow-right text-red" />
              </Link>
              <Link to="/contact" className="btn btn-outline-light rounded-pill px-4">
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
