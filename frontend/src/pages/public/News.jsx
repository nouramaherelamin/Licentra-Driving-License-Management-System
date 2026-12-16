import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { getPublicFileUrl } from '../../services/apiClient.js';
import { formatDate, getLocalized } from '../../utils/formatters.js';
import { showToast } from '../../components/common/Toast.jsx';

const FALLBACK_IMAGES = [
  '/assets/images/news/renewal_online.png',
  '/assets/images/news/extended_hours.png',
  '/assets/images/news/practical_tracks.png',
  '/assets/images/news/updated_fees.png',
  '/assets/images/news/safety_tips.png',
  '/assets/images/news/traffic_signs.png',
];

export default function News() {
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterNotice, setNewsletterNotice] = useState(false);

  useEffect(() => {
    let mounted = true;
    publicService
      .getNews({ page: 1, limit: 24 })
      .then((res) => {
        if (mounted) setArticles(res.items || []);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Failed to load official news.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = articles.filter((item) => {
    const title = getLocalized(item.title).toLowerCase();
    const summary = getLocalized(item.summary).toLowerCase();
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || title.includes(q) || summary.includes(q);
    const matchesCat = category === 'all' || (item.category || '').toLowerCase() === category;
    return matchesSearch && matchesCat;
  });

  const featured = filtered[0] || null;
  const rest = filtered.slice(1);

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/licentra_building.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">NEWS &amp; UPDATES</div>
          <h1 className="hero-title">
            Stay Informed, <span className="text-red">Drive with Confidence.</span>
          </h1>
          <p className="hero-subtitle">
            Get the latest official news, announcements, and regulatory updates from the Driving
            &amp; Vehicle License Department across Egypt.
          </p>
        </div>
      </header>

      <section className="py-5">
        <div className="container py-3">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div className="d-flex flex-wrap gap-2">
              {['all', 'announcement', 'regulation', 'service', 'safety'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 ${
                    category === cat ? 'btn-licentra-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setCategory(cat)}
                >
                  {cat === 'all' ? 'All News' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
            <div style={{ minWidth: '260px' }}>
              <input
                type="search"
                className="form-control form-control-sm rounded-pill px-3"
                placeholder="Search news, topics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-5 rounded-4 border text-center text-muted">
              <i className="bi bi-newspaper fs-1 d-block mb-2 opacity-50" />
              No published news articles match your current filter.
            </div>
          ) : (
            <>
              {featured && (
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-5">
                  <div className="row g-0 align-items-center">
                    <div className="col-lg-6">
                      <img
                        src={
                          featured.coverImage || featured.coverFileId
                            ? getPublicFileUrl(featured.coverImage || featured.coverFileId)
                            : FALLBACK_IMAGES[0]
                        }
                        alt={getLocalized(featured.title)}
                        className="w-100 h-100 object-fit-cover"
                        style={{ minHeight: '280px', maxHeight: '360px' }}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGES[0];
                        }}
                      />
                    </div>
                    <div className="col-lg-6 p-4 p-lg-5">
                      <span className="badge bg-danger mb-2">FEATURED</span>
                      <div className="small text-muted mb-2">
                        <i className="bi bi-calendar3 me-1" />
                        {formatDate(featured.publishedAt || featured.createdAt)}
                      </div>
                      <h3 className="fw-bold text-navy mb-3">{getLocalized(featured.title)}</h3>
                      <p className="text-secondary mb-4">{getLocalized(featured.summary)}</p>
                      <Link
                        to={`/news/${featured.slug || featured._id}`}
                        className="btn btn-licentra-primary px-4"
                      >
                        Read Full Article <i className="bi bi-arrow-right ms-2" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              <div className="row g-4 align-items-stretch">
                {rest.map((item, idx) => (
                  <div
                    className={
                      rest.length === 1
                        ? 'col-lg-8'
                        : rest.length === 2
                        ? 'col-md-6'
                        : 'col-md-6 col-lg-4'
                    }
                    key={item.id || item._id || item.slug}
                  >
                    <article className="news-card h-100 d-flex flex-column">
                      <div className="news-card-img-wrap" style={{ height: rest.length === 1 ? '240px' : '195px' }}>
                        <img
                          src={
                            item.coverImage || item.coverFileId
                              ? getPublicFileUrl(item.coverImage || item.coverFileId)
                              : FALLBACK_IMAGES[(idx + 1) % FALLBACK_IMAGES.length]
                          }
                          alt={getLocalized(item.title)}
                          className="w-100 h-100 object-fit-cover"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGES[(idx + 1) % FALLBACK_IMAGES.length];
                          }}
                        />
                      </div>
                      <div className="news-card-body d-flex flex-column flex-grow-1 p-4">
                        <div className="news-card-date mb-2">
                          <i className="bi bi-calendar3 me-1 text-red" />
                          {formatDate(item.publishedAt || item.createdAt)}
                        </div>
                        <h5 className="news-card-title mb-2">{getLocalized(item.title)}</h5>
                        <p className="news-card-desc flex-grow-1">{getLocalized(item.summary)}</p>
                        <Link
                          to={`/news/${item.slug || item._id}`}
                          className="text-red fw-semibold text-decoration-none small mt-3"
                        >
                          Read More <i className="bi bi-arrow-right ms-1" />
                        </Link>
                      </div>
                    </article>
                  </div>
                ))}

                {rest.length === 1 && (
                  <div className="col-lg-4">
                    <div className="h-100 p-4 rounded-4 bg-navy text-white d-flex flex-column justify-content-between shadow-sm">
                      <div>
                        <span className="badge bg-danger mb-3">OFFICIAL ADVISORY</span>
                        <h5 className="fw-bold text-white mb-2">Digital Licensing Guidelines</h5>
                        <p className="small text-white-50 mb-3">
                          All driving license services, sequential exam bookings (Vision &rarr; Written &rarr; Practical), and official EGP fee payments are available through the Licentra Citizen Portal.
                        </p>
                        <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2">
                          <li><i className="bi bi-check-circle-fill text-red me-2" />7 Official License Classes</li>
                          <li><i className="bi bi-check-circle-fill text-red me-2" />Real-Time Application Tracking</li>
                          <li><i className="bi bi-check-circle-fill text-red me-2" />Cairo, Giza &amp; Alexandria Centers</li>
                        </ul>
                      </div>
                      <Link to="/services" className="btn btn-licentra-primary w-100 mt-3">
                        Explore Official Services <i className="bi bi-arrow-right ms-1" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Newsletter Strip (Backend Gap Widget — honest unavailable notice) */}
          <div className="mt-5 p-4 p-lg-5 rounded-4 bg-navy text-white">
            <div className="row align-items-center g-3">
              <div className="col-lg-6">
                <h5 className="fw-bold text-white mb-1">Subscribe to Our Newsletter</h5>
                <p className="small text-white-50 mb-0">
                  Receive the latest official announcements and road safety updates directly from Licentra.
                </p>
              </div>
              <div className="col-lg-6">
                <form
                  className="d-flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setNewsletterNotice(true);
                    showToast('Newsletter service is coming soon (no backend subscription endpoint yet).', 'info');
                  }}
                >
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Your email address"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn btn-licentra-primary px-4">
                    Subscribe
                  </button>
                </form>
                {newsletterNotice && (
                  <div className="small text-warning mt-2">
                    <i className="bi bi-info-circle me-1" />
                    Coming soon: Newsletter subscriptions are not yet connected to the DVLD backend.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
