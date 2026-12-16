import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { getLocalized } from '../../utils/formatters.js';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('licentra:opensearch'));
      }
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 60);

    if (catalog.length > 0) return;
    let mounted = true;
    setLoading(true);
    Promise.allSettled([
      publicService.getServices(),
      publicService.getLicenseClasses(),
      publicService.getNews({ page: 1, limit: 10 }),
    ])
      .then(([svcRes, clsRes, newsRes]) => {
        if (!mounted) return;
        const items = [];
        if (svcRes.status === 'fulfilled') {
          for (const s of svcRes.value) {
            items.push({
              id: `svc-${s.code || s.id || s._id}`,
              title: getLocalized(s.title || s.name),
              subtitle: getLocalized(s.description),
              category: 'Service',
              icon: 'bi-file-earmark-check',
              to: `/services/${s.code || s.id || s._id}`,
            });
          }
        }
        if (clsRes.status === 'fulfilled') {
          for (const c of clsRes.value) {
            items.push({
              id: `cls-${c.code || c.id || c._id}`,
              title: getLocalized(c.name),
              subtitle: getLocalized(c.description),
              category: 'License Class',
              icon: 'bi-card-heading',
              to: `/license-classes/${c.code || c.id || c._id}`,
            });
          }
        }
        if (newsRes.status === 'fulfilled') {
          for (const n of newsRes.value.items || []) {
            items.push({
              id: `news-${n.slug || n._id}`,
              title: getLocalized(n.title),
              subtitle: getLocalized(n.summary),
              category: 'News',
              icon: 'bi-newspaper',
              to: `/news/${n.slug || n._id}`,
            });
          }
        }
        setCatalog(items);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [isOpen, catalog.length]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const results = q
    ? catalog.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
    : catalog.slice(0, 8);

  return (
    <div
      className="modal fade show d-block"
      style={{ backgroundColor: 'rgba(10, 25, 47, 0.72)', zIndex: 'var(--z-modal, 1060)' }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          <div className="modal-header border-bottom px-4 py-3">
            <div className="input-group">
              <span className="input-group-text bg-transparent border-0 text-red">
                <i className="bi bi-search fs-5" />
              </span>
              <input
                ref={inputRef}
                type="text"
                className="form-control border-0 shadow-none fs-5"
                placeholder="Search services, license classes, or official news..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="button" className="btn-close align-self-center" onClick={onClose} aria-label="Close" />
            </div>
          </div>

          <div className="modal-body p-3" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            {loading ? (
              <div className="text-center py-4 text-muted">
                <div className="spinner-border spinner-border-sm text-danger me-2" />
                Loading live DVLD catalog...
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-search fs-2 d-block mb-2 opacity-50" />
                No matching services, license classes, or news found for &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <div className="list-group list-group-flush">
                {results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="list-group-item list-group-item-action d-flex align-items-center justify-content-between py-3 px-3 rounded-3 border-0"
                    onClick={() => {
                      onClose();
                      navigate(item.to);
                    }}
                  >
                    <div className="d-flex align-items-center gap-3 text-start">
                      <span className="badge bg-danger-subtle text-danger p-2 rounded-3">
                        <i className={`bi ${item.icon} fs-5`} />
                      </span>
                      <div>
                        <div className="fw-semibold">{item.title}</div>
                        {item.subtitle && (
                          <div className="small text-muted text-truncate" style={{ maxWidth: '460px' }}>
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="badge bg-light text-secondary border">{item.category}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
