export function KpiRowSkeleton({ count = 4 }) {
  return (
    <div className="row g-3 mb-4" aria-busy="true" aria-label="Loading metrics">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="col-6 col-lg-3" key={idx}>
          <div className="metric-card p-3 p-md-4 rounded-4 border bg-surface h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="licentra-skeleton" style={{ width: '55%', height: '14px' }} />
              <div className="licentra-skeleton rounded-circle" style={{ width: '28px', height: '28px' }} />
            </div>
            <div className="licentra-skeleton" style={{ width: '42%', height: '30px' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6, cols = 'col-md-6 col-lg-4' }) {
  return (
    <div className="row g-4" aria-busy="true" aria-label="Loading cards">
      {Array.from({ length: count }).map((_, idx) => (
        <div className={cols} key={idx}>
          <div className="p-4 rounded-4 border bg-surface h-100">
            <div className="licentra-skeleton mb-3" style={{ width: '48px', height: '48px', borderRadius: '12px' }} />
            <div className="licentra-skeleton mb-2" style={{ width: '75%', height: '18px' }} />
            <div className="licentra-skeleton mb-2" style={{ width: '100%', height: '12px' }} />
            <div className="licentra-skeleton mb-4" style={{ width: '65%', height: '12px' }} />
            <div className="d-flex justify-content-between pt-3 border-top">
              <div className="licentra-skeleton" style={{ width: '70px', height: '16px' }} />
              <div className="licentra-skeleton" style={{ width: '80px', height: '16px' }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 6 }) {
  return (
    <div className="py-2" aria-busy="true" aria-label="Loading table">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="d-flex gap-3 py-3 border-bottom align-items-center">
          {Array.from({ length: cols }).map((__, c) => (
            <div
              key={c}
              className="licentra-skeleton"
              style={{ flex: c === 0 ? 1.2 : 1, height: '15px' }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
