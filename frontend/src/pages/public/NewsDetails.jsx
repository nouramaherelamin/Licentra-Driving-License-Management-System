import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { getPublicFileUrl } from '../../services/apiClient.js';
import { formatDate, getLocalized } from '../../utils/formatters.js';

export default function NewsDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const slugOrId = id || searchParams.get('id');

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slugOrId) {
      setLoading(false);
      setError('No article identifier provided.');
      return;
    }
    let mounted = true;
    publicService
      .getNewsArticle(slugOrId)
      .then((data) => {
        if (mounted) setArticle(data);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Article not found.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [slugOrId]);

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/licentra_building.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">OFFICIAL ARTICLE</div>
          <h1 className="hero-title">
            {article ? getLocalized(article.title) : 'News & Announcements'}
          </h1>
          <nav aria-label="breadcrumb" className="mt-3">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to="/" className="text-white-50 text-decoration-none">Home</Link>
              </li>
              <li className="breadcrumb-item">
                <Link to="/news" className="text-white-50 text-decoration-none">News</Link>
              </li>
              <li className="breadcrumb-item active text-white">Article</li>
            </ol>
          </nav>
        </div>
      </header>

      <section className="py-5">
        <div className="container py-3" style={{ maxWidth: '880px' }}>
          {error && <div className="alert alert-danger">{error}</div>}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" />
            </div>
          ) : article ? (
            <article className="bg-surface rounded-4 border shadow-sm overflow-hidden">
              <img
                src={
                  article.coverFileId
                    ? getPublicFileUrl(article.coverFileId)
                    : '/assets/images/news/renewal_online.png'
                }
                alt={getLocalized(article.title)}
                className="w-100 object-fit-cover"
                style={{ maxHeight: '380px' }}
                onError={(e) => {
                  e.currentTarget.src = '/assets/images/news/renewal_online.png';
                }}
              />
              <div className="p-4 p-lg-5">
                <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
                  <span>
                    <i className="bi bi-calendar3 text-red me-1" />
                    {formatDate(article.publishedAt || article.createdAt)}
                  </span>
                  {article.category && (
                    <span className="badge bg-danger-subtle text-danger">{article.category}</span>
                  )}
                </div>
                <h2 className="fw-bold text-navy mb-3">{getLocalized(article.title)}</h2>
                {article.summary && (
                  <p className="lead text-secondary mb-4">{getLocalized(article.summary)}</p>
                )}
                <div
                  className="text-secondary lh-lg"
                  dangerouslySetInnerHTML={{
                    __html: getLocalized(article.bodyHtml || article.body || article.content),
                  }}
                />
                <hr className="my-4" />
                <Link to="/news" className="btn btn-outline-danger rounded-pill px-4">
                  <i className="bi bi-arrow-left me-2" /> Back to News
                </Link>
              </div>
            </article>
          ) : null}
        </div>
      </section>
    </>
  );
}
