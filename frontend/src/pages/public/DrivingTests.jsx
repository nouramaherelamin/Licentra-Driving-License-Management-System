import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { publicService } from '../../services/publicService.js';
import { citizenService } from '../../services/citizenService.js';
import { formatDateTime, formatEgpFromPiasters, getLocalized } from '../../utils/formatters.js';

const TEST_IMAGE_MAP = {
  VISION: '/assets/images/tests/vision_test_exam.png',
  WRITTEN: '/assets/images/tests/theory_test_lab.png',
  PRACTICAL: '/assets/images/tests/practical_test_track.png',
};

const TEST_CENTERS = [
  {
    name: 'Cairo Main Center',
    city: 'Nasr City, Cairo',
    tests: 'Vision, Written, Practical',
    image: '/assets/images/tests/cairo_center.png',
  },
  {
    name: 'Giza Test Center',
    city: '6th of October, Giza',
    tests: 'Vision, Written, Practical',
    image: '/assets/images/tests/giza_center.png',
  },
  {
    name: 'Alexandria Center',
    city: 'Smouha, Alexandria',
    tests: 'Vision, Written, Practical',
    image: '/assets/images/tests/alexandria_center.png',
  },
];

export default function DrivingTests() {
  const { user, isAdmin } = useAuth();
  const [testTypes, setTestTypes] = useState([]);
  const [liveSlots, setLiveSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    publicService
      .getTestTypes()
      .then((items) => {
        if (mounted) setTestTypes(items);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Failed to load driving test types.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user || isAdmin) return;
    citizenService
      .getAvailableSlots()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.slots || [];
        setLiveSlots(list.slice(0, 6));
      })
      .catch(() => {});
  }, [user, isAdmin]);

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/test_car_thumb.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">DRIVING TESTS</div>
          <h1 className="hero-title">
            Test Today, <span className="text-red">Drive Tomorrow.</span>
          </h1>
          <p className="hero-subtitle">
            Complete the official DVLD sequential examination process: Vision Test, Computerized
            Written Theory Test, and Practical Road Test.
          </p>
        </div>
      </header>

      <section className="py-5">
        <div className="container py-3">
          <div className="text-center mb-5">
            <div className="section-tag">OUR TESTS</div>
            <h2 className="section-title">Types of Driving Tests</h2>
            <p className="section-subtitle">
              Live official examination sequence and EGP fees from the DVLD backend.
            </p>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" />
            </div>
          ) : (
            <div className="row g-4">
              {testTypes.map((test) => (
                <div className="col-md-6 col-lg-4" key={test.id || test._id || test.code}>
                  <div className="test-type-card h-100 d-flex flex-column">
                    <div className="position-relative overflow-hidden" style={{ height: '195px' }}>
                      <img
                        src={TEST_IMAGE_MAP[test.code] || '/assets/images/tests/theory_test_lab.png'}
                        alt={getLocalized(test.title || test.name)}
                        className="w-100 h-100 object-fit-cover"
                      />
                      <span className="badge bg-danger position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill shadow-sm">
                        Step {test.sequence ?? test.sequenceOrder ?? '—'}
                      </span>
                    </div>
                    <div className="p-4 d-flex flex-column flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="small fw-semibold text-muted text-uppercase">{test.code}</span>
                        <span className="fw-bold text-red licentra-tabular">
                          {formatEgpFromPiasters(test.feePiasters ?? test.feesPiasters)}
                        </span>
                      </div>
                      <h5 className="fw-bold text-navy mb-2">{getLocalized(test.title || test.name)}</h5>
                      <p className="small text-secondary flex-grow-1 mb-3">
                        {getLocalized(test.description)}
                      </p>
                      <div className="small text-muted mb-3 pt-2 border-top">
                        <div>
                          <i className="bi bi-calendar-check text-red me-1" />
                          {test.code === 'PRACTICAL'
                            ? 'Scheduled via DVLD branch unit'
                            : 'Self-bookable online via Citizen Portal'}
                        </div>
                        {test.requiresScore && test.passingScore && (
                          <div className="mt-1">
                            <i className="bi bi-award text-red me-1" />
                            Passing Score: <strong>{test.passingScore}/100</strong>
                          </div>
                        )}
                      </div>
                      <Link to="/user/appointments" className="btn btn-licentra-primary btn-sm w-100 py-2">
                        Book / Manage Appointment <i className="bi bi-arrow-right ms-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Live Available Slots (for Signed-In Citizens) */}
      {user && !isAdmin && liveSlots.length > 0 && (
        <section className="py-4">
          <div className="container">
            <div className="p-4 rounded-4 border bg-surface-card shadow-sm">
              <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                <div>
                  <h5 className="fw-bold text-navy mb-0">Live Upcoming Examination Slots</h5>
                  <small className="text-muted">Real-time available capacity from DVLD test centers</small>
                </div>
                <Link to="/user/appointments" className="btn btn-sm btn-licentra-primary rounded-pill px-3">
                  Book a Slot &rarr;
                </Link>
              </div>
              <div className="row g-3">
                {liveSlots.map((slot) => (
                  <div className="col-md-6 col-lg-4" key={slot.id || slot._id}>
                    <div className="p-3 rounded-3 border bg-surface-alt small">
                      <div className="fw-bold text-navy">
                        {getLocalized(slot.testType?.title || slot.testType?.name) || 'Examination Slot'}
                      </div>
                      <div className="text-muted mt-1">
                        <i className="bi bi-clock text-red me-1" />
                        {formatDateTime(slot.startsAt || slot.startTime)}
                      </div>
                      <div className="text-muted">
                        <i className="bi bi-geo-alt text-red me-1" />
                        {slot.location || 'Cairo Central Traffic Unit'} ·{' '}
                        <strong>{Math.max((slot.capacity || 0) - (slot.bookedCount || 0), 0)} seats left</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Schedule Banner */}
      <section className="py-4">
        <div className="container">
          <div className="schedule-test-banner p-4 p-lg-5 rounded-4">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <div className="section-tag tag-start">BOOK YOUR TEST</div>
                <h2 className="fw-bold text-white mb-2">
                  Schedule Your <span className="text-red">Driving Test Online</span>
                </h2>
                <p className="text-white-50 mb-4">
                  Sign in to your Citizen Portal to view available examination slots for your active
                  application, book a slot, or reschedule according to DVLD 3-strike rules.
                </p>
                <Link to="/user/appointments" className="btn btn-licentra-primary px-4">
                  Book a Test Now <i className="bi bi-arrow-right ms-2" />
                </Link>
              </div>
              <div className="col-lg-5">
                <div className="p-4 bg-surface rounded-4 shadow-sm">
                  <h6 className="fw-bold text-navy mb-3">What You Need to Book</h6>
                  <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
                    <li><i className="bi bi-card-text text-red me-2" />Valid Egyptian National ID</li>
                    <li><i className="bi bi-file-earmark-check text-red me-2" />Submitted &amp; Paid Application</li>
                    <li><i className="bi bi-list-ol text-red me-2" />Sequential Completion (Vision &rarr; Written &rarr; Practical)</li>
                    <li><i className="bi bi-credit-card text-red me-2" />Settled Exam Fee</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Test Centers */}
      <section className="py-5 bg-surface-alt">
        <div className="container py-3">
          <div className="text-center mb-4">
            <div className="section-tag">TEST CENTERS</div>
            <h2 className="section-title">Our Driving Test Centers</h2>
          </div>
          <div className="row g-4">
            {TEST_CENTERS.map((center) => (
              <div className="col-md-4" key={center.name}>
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
                  <img
                    src={center.image}
                    alt={center.name}
                    className="w-100"
                    style={{ height: '180px', objectFit: 'cover' }}
                  />
                  <div className="card-body">
                    <h6 className="fw-bold text-navy mb-1">{center.name}</h6>
                    <div className="small text-muted mb-2">
                      <i className="bi bi-geo-alt text-red me-1" />{center.city}
                    </div>
                    <div className="small text-secondary">
                      <i className="bi bi-clipboard-check text-red me-1" />{center.tests}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
