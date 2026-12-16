import { Link } from 'react-router-dom';

export default function EmptyState({
  icon = 'bi-inbox',
  title = 'Nothing Here Yet',
  description = 'No records match your current view.',
  actionLabel = '',
  actionTo = '',
  onAction = null,
}) {
  return (
    <div className="text-center py-5 px-3">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger-subtle text-danger mb-3"
        style={{ width: '60px', height: '60px' }}
      >
        <i className={`bi ${icon} fs-3`} />
      </div>
      <h6 className="fw-bold text-navy mb-1">{title}</h6>
      <p className="small text-muted mb-3 mx-auto" style={{ maxWidth: '420px' }}>
        {description}
      </p>
      {actionLabel && actionTo ? (
        <Link to={actionTo} className="btn btn-sm btn-licentra-primary rounded-pill px-4">
          {actionLabel}
        </Link>
      ) : actionLabel && onAction ? (
        <button type="button" className="btn btn-sm btn-licentra-primary rounded-pill px-4" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
