import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { adminService } from '../../services/adminService.js';
import { showToast } from '../../components/common/Toast.jsx';
import AnimatedCounter from '../../components/common/AnimatedCounter.jsx';
import { DonutChart, MiniBarChart, Sparkline } from '../../components/common/DashboardCharts.jsx';
import { KpiRowSkeleton, TableSkeleton } from '../../components/common/Skeletons.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import {
  formatDate,
  formatEgpFromPiasters,
  formatPersonName,
  formatStatusLabel,
  getLocalized,
  getStatusBadgeClass,
} from '../../utils/formatters.js';

export default function AdminOverview() {
  const { user, hasPermission } = useAuth();
  const [stats, setStats] = useState(null);
  const [queues, setQueues] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, queuesRes, appsRes] = await Promise.allSettled([
        hasPermission('dashboard.view') ? adminService.getDashboardStats() : Promise.resolve(null),
        hasPermission('dashboard.view') ? adminService.getDashboardQueues() : Promise.resolve(null),
        hasPermission('applications.view')
          ? adminService.getApplications({ page: 1, limit: 8 })
          : Promise.resolve({ items: [] }),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value);
      if (queuesRes.status === 'fulfilled') setQueues(queuesRes.value);
      if (appsRes.status === 'fulfilled') setRecentApps(appsRes.value.items || []);
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard analytics.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [hasPermission]);

  useEffect(() => {
    loadDashboard();
    const onRefresh = () => loadDashboard();
    window.addEventListener('licentra:admin-refresh', onRefresh);
    return () => window.removeEventListener('licentra:admin-refresh', onRefresh);
  }, [loadDashboard]);

  const kpis = stats?.kpis || stats || {};
  const statusBreakdown = stats?.charts?.applicationsByStatus || [];
  const typeBreakdown = stats?.charts?.applicationsByType || [];

  const donutItems = statusBreakdown.length
    ? statusBreakdown.map((item) => ({
        label: formatStatusLabel(item.status || item._id),
        value: item.count || 0,
      }))
    : [
        { label: 'Awaiting Review', value: queues?.awaitingReview?.length ?? 0, color: '#E72F3D' },
        { label: 'Pending Docs', value: queues?.pendingDocuments?.length ?? 0, color: '#F59E0B' },
        { label: 'Ready to Issue', value: queues?.readyForIssuance?.length ?? 0, color: '#16A34A' },
        { label: "Today's Exams", value: queues?.todaysAppointments?.length ?? 0, color: '#2563EB' },
      ];

  const barItems = typeBreakdown.map((item) => ({
    label: formatStatusLabel(item.type || item._id).split(' ')[0],
    value: item.count || 0,
  }));

  const donutTotal = donutItems.reduce((sum, i) => sum + (Number(i.value) || 0), 0);

  return (
    <main className="dashboard-content">
      {/* Executive Welcome Banner */}
      <div className="dashboard-banner mb-4">
        <div className="position-relative" style={{ zIndex: 2 }}>
          <div className="dashboard-banner-tag">EXECUTIVE OVERVIEW</div>
          <h2 className="fw-bold text-white mb-2">
            Welcome Back, {user?.fullName?.split(' ')[0] || 'Admin'}!
          </h2>
          <p className="text-white-50 mb-0 small">
            Track live DVLD applications, examinations, issued licenses, revenue, and operational
            queues in one place.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2 mt-3 mt-lg-0 position-relative" style={{ zIndex: 2 }}>
          <span className="banner-feature-badge">
            <i className="bi bi-shield-check text-red me-1" /> RBAC Active
          </span>
          <span className="banner-feature-badge">
            <i className="bi bi-database-check text-red me-1" /> Live MongoDB API
          </span>
        </div>
      </div>

      {loading ? (
        <>
          <KpiRowSkeleton count={4} />
          <div className="dashboard-table-card">
            <TableSkeleton rows={5} cols={6} />
          </div>
        </>
      ) : (
        <>
          {/* Animated KPI Cards with Tinted Badges & Sparklines */}
          <div className="row g-3 mb-4">
            {[
              {
                label: 'Pending Review',
                value: kpis.pendingReviewCount ?? kpis.totalApplications ?? 0,
                isCurrency: false,
                icon: 'bi-file-earmark-text',
                tone: 'bg-danger-subtle text-danger',
                color: '#E72F3D',
                trend: [2, 4, 3, 5, 4, 6],
              },
              {
                label: 'Active Licenses',
                value: kpis.activeLicensesCount ?? kpis.activeLicenses ?? 0,
                isCurrency: false,
                icon: 'bi-card-heading',
                tone: 'bg-primary-subtle text-primary',
                color: '#2563EB',
                trend: [3, 4, 4, 5, 6, 7],
              },
              {
                label: "Today's Tests",
                value: kpis.todaysTestsCount ?? kpis.inProgressCount ?? 0,
                isCurrency: false,
                icon: 'bi-clipboard-check',
                tone: 'bg-success-subtle text-success',
                color: '#16A34A',
                trend: [1, 3, 2, 4, 5, 4],
              },
              {
                label: 'Period Revenue',
                value: kpis.periodRevenuePiasters ?? kpis.todaysRevenuePiasters ?? 0,
                isCurrency: true,
                icon: 'bi-cash-stack',
                tone: 'bg-warning-subtle text-warning',
                color: '#F59E0B',
                trend: [2, 3, 5, 4, 6, 8],
              },
            ].map((item) => (
              <div className="col-sm-6 col-xl-3" key={item.label}>
                <div className="metric-card h-100">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <span className={`kpi-icon-badge ${item.tone}`}>
                      <i className={`bi ${item.icon}`} />
                    </span>
                    <Sparkline data={item.trend} color={item.color} height={32} />
                  </div>
                  <div className="small text-muted mb-1">{item.label}</div>
                  <div className="fs-3 fw-bold text-navy lh-1">
                    {item.isCurrency ? (
                      formatEgpFromPiasters(item.value)
                    ) : (
                      <AnimatedCounter value={item.value} />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Executive Analytics Charts Row */}
          <div className="row g-4 mb-4">
            <div className="col-lg-6">
              <div className="dashboard-table-card h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="fw-bold text-navy mb-0">Applications by Service Type</h6>
                    <small className="text-muted">Live 30-day DVLD distribution</small>
                  </div>
                  <span className="badge bg-danger-subtle text-danger">Last 30 Days</span>
                </div>
                <MiniBarChart items={barItems} height={168} />
              </div>
            </div>

            <div className="col-lg-6">
              <div className="dashboard-table-card h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="fw-bold text-navy mb-0">Operations &amp; Queue Breakdown</h6>
                    <small className="text-muted">Real-time workload status</small>
                  </div>
                  <span className="badge bg-light text-secondary border">Live</span>
                </div>
                <DonutChart
                  items={donutItems}
                  centerValue={donutTotal}
                  centerLabel={statusBreakdown.length ? 'Applications' : 'Queue Items'}
                />
              </div>
            </div>
          </div>

          {/* Quick Operational Shortcuts Strip */}
          <div className="row g-3 mb-4">
            {[
              { to: '/admin/applications', icon: 'bi-file-earmark-check-fill', tone: 'bg-danger-subtle text-danger', title: 'Applications Queue', sub: 'Review & approve' },
              { to: '/admin/people', icon: 'bi-people-fill', tone: 'bg-primary-subtle text-primary', title: 'Citizens Registry', sub: 'Verify National IDs' },
              { to: '/admin/operations', icon: 'bi-clipboard2-check-fill', tone: 'bg-success-subtle text-success', title: 'Driving Tests', sub: 'Grade exams' },
              { to: '/admin/operations', icon: 'bi-journal-text', tone: 'bg-warning-subtle text-warning', title: 'Audit & Finance', sub: 'Payments & logs' },
            ].map((sc) => (
              <div className="col-sm-6 col-xl-3" key={sc.title}>
                <Link to={sc.to} className="quick-action-tile h-100">
                  <span className={`quick-action-icon ${sc.tone}`}>
                    <i className={`bi ${sc.icon}`} />
                  </span>
                  <div className="lh-sm">
                    <div className="fw-bold text-navy small">{sc.title}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>{sc.sub}</div>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          {/* Recent Applications Table */}
          <div className="dashboard-table-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold text-navy mb-0">Recent Applications</h5>
              <Link to="/admin/applications" className="small text-red fw-semibold text-decoration-none">
                View All &rarr;
              </Link>
            </div>

            {recentApps.length === 0 ? (
              <EmptyState
                icon="bi-file-earmark-check"
                title="No Applications Yet"
                description="Citizen online submissions and counter intake applications will appear here in real time."
                actionLabel="Open People & Applications"
                actionTo="/admin/applications"
              />
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 licentra-data-table small">
                  <thead className="table-light">
                    <tr>
                      <th>App #</th>
                      <th>Applicant</th>
                      <th>Service</th>
                      <th>Class</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApps.map((app) => {
                      const appId = app.id || app._id;
                      return (
                        <tr key={appId}>
                          <td className="fw-bold text-navy">
                            {app.applicationNumber || String(appId).slice(-6)}
                          </td>
                          <td>{formatPersonName(app.applicant || app.person)}</td>
                          <td>{getLocalized(app.applicationType?.title || app.applicationType?.name) || formatStatusLabel(app.type)}</td>
                          <td>{getLocalized(app.licenseClass?.name) || '—'}</td>
                          <td>
                            <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                              {formatStatusLabel(app.status)}
                            </span>
                          </td>
                          <td>{formatDate(app.createdAt)}</td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger rounded-pill"
                              onClick={() => window.LicentraDashboard?.openAppDrawer?.(appId)}
                            >
                              Review
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </main>
  );
}
