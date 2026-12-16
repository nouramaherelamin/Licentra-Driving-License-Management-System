/**
 * Lightweight, theme-aware SVG data visualizations for Licentra Executive Dashboards.
 * Zero external charting bundle weight; renders smoothly from real backend data.
 */

export function Sparkline({ data = [2, 4, 3, 6, 5, 8, 7], color = '#E72F3D', height = 34 }) {
  const safe = data.length >= 2 ? data : [0, 1, 0, 1];
  const max = Math.max(...safe, 1);
  const min = Math.min(...safe, 0);
  const range = max - min || 1;
  const width = 110;
  const pad = 4;

  const points = safe.map((v, i) => {
    const x = pad + (i / (safe.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return [x, y];
  });

  const linePath = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1][0].toFixed(1)},${height} L${points[0][0].toFixed(1)},${height} Z`;
  const gradId = `sp-${color.replace('#', '')}-${height}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      className="flex-shrink-0"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PALETTE = ['#E72F3D', '#0A192F', '#2563EB', '#16A34A', '#F59E0B', '#7C3AED', '#0EA5E9'];

export function DonutChart({ items = [], centerLabel = 'Total', centerValue = 0, size = 168 }) {
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce((s, item) => s + (Number(item.value) || 0), 0);

  let cumulative = 0;

  return (
    <div className="d-flex flex-column flex-sm-row align-items-center gap-4">
      <div className="position-relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={centerLabel}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.2)"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            items.map((item, idx) => {
              const val = Number(item.value) || 0;
              if (val <= 0) return null;
              const pct = val / total;
              const dash = pct * circumference;
              const offset = -cumulative * circumference;
              cumulative += pct;
              return (
                <circle
                  key={item.label || idx}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={item.color || PALETTE[idx % PALETTE.length]}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={offset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  style={{ transition: 'stroke-dasharray 0.7s cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
              );
            })}
        </svg>
        <div
          className="position-absolute top-50 start-50 translate-middle text-center"
          style={{ pointerEvents: 'none' }}
        >
          <div className="fs-4 fw-bold text-navy lh-1 licentra-tabular">{centerValue}</div>
          <div className="small text-muted mt-1" style={{ fontSize: '0.72rem' }}>
            {centerLabel}
          </div>
        </div>
      </div>

      <div className="flex-grow-1 w-100">
        {items.length === 0 || total === 0 ? (
          <div className="small text-muted">
            Distribution will populate automatically as applications and tests are processed.
          </div>
        ) : (
          <div className="d-flex flex-column gap-2 small">
            {items.map((item, idx) => {
              const pct = total > 0 ? Math.round(((Number(item.value) || 0) / total) * 100) : 0;
              return (
                <div key={item.label || idx} className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="rounded-circle d-inline-block flex-shrink-0"
                      style={{
                        width: '10px',
                        height: '10px',
                        backgroundColor: item.color || PALETTE[idx % PALETTE.length],
                      }}
                    />
                    <span className="text-secondary">{item.label}</span>
                  </div>
                  <span className="fw-semibold text-navy licentra-tabular">
                    {item.value} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function MiniBarChart({ items = [], height = 150 }) {
  const max = Math.max(...items.map((i) => Number(i.value) || 0), 1);

  if (!items.length) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center rounded-3 border bg-surface-alt text-muted small"
        style={{ height }}
      >
        <i className="bi bi-bar-chart-line fs-3 mb-2 opacity-50" />
        <span>Live chart populates as activity is recorded</span>
      </div>
    );
  }

  return (
    <div className="d-flex align-items-end justify-content-between gap-2 pt-3" style={{ height }}>
      {items.map((item, idx) => {
        const val = Number(item.value) || 0;
        const pct = Math.max(Math.round((val / max) * 100), val > 0 ? 12 : 4);
        return (
          <div key={item.label || idx} className="flex-grow-1 d-flex flex-column align-items-center h-100 justify-content-end">
            <div className="small fw-semibold text-navy mb-1 licentra-tabular" style={{ fontSize: '0.72rem' }}>
              {val}
            </div>
            <div
              className="w-100 rounded-top-3"
              style={{
                maxWidth: '38px',
                height: `${pct}%`,
                background: idx % 2 === 0
                  ? 'linear-gradient(180deg, #E72F3D 0%, #c81d2b 100%)'
                  : 'linear-gradient(180deg, #0A192F 0%, #1e3a5f 100%)',
                transition: 'height 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              title={`${item.label}: ${val}`}
            />
            <div
              className="small text-muted text-truncate mt-2 text-center w-100"
              style={{ fontSize: '0.7rem', maxWidth: '72px' }}
              title={item.label}
            >
              {item.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
