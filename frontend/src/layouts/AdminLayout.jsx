import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';
import { adminService } from '../services/adminService.js';
import ToastContainer, { showToast } from '../components/common/Toast.jsx';
import CopyrightNotice from '../components/common/CopyrightNotice.jsx';
import {
  formatDateTime,
  formatEgpFromPiasters,
  formatPersonName,
  formatStatusLabel,
  getLocalized,
  getStatusBadgeClass,
} from '../utils/formatters.js';

export default function AdminLayout() {
  const { user, loading, isAdmin, logout, hasPermission } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerApp, setDrawerApp] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerTab, setDrawerTab] = useState('details');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      showToast('Administrative privileges required. Please sign in.', 'warning');
      const redirect = encodeURIComponent(location.pathname + location.search);
      navigate(`/admin/login?redirect=${redirect}`, { replace: true });
    } else if (!isAdmin) {
      showToast('Access Denied: Staff privileges required.', 'danger');
      navigate('/user/overview', { replace: true });
    }
  }, [user, loading, isAdmin, navigate, location]);

  // Expose drawer helper for Admin pages (preserving original LicentraDashboard pattern)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.LicentraDashboard = window.LicentraDashboard || {};
    window.LicentraDashboard.openAppDrawer = async (appId) => {
      setDrawerOpen(true);
      setDrawerTab('details');
      setShowRejectInput(false);
      setRejectReason('');
      setDrawerLoading(true);
      try {
        const data = await adminService.getApplication(appId);
        setDrawerApp(data);
      } catch (err) {
        showToast(err.message || 'Failed to load application details.', 'danger');
        setDrawerOpen(false);
      } finally {
        setDrawerLoading(false);
      }
    };
    window.LicentraDashboard.closeAppDrawer = () => setDrawerOpen(false);
    const onEsc = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const handleSignOut = async (e) => {
    e?.preventDefault();
    await logout();
    showToast('You have been signed out from Admin Portal.', 'info');
    navigate('/');
  };

  const handleApprove = async () => {
    if (!drawerApp?._id && !drawerApp?.id) return;
    setActionBusy(true);
    try {
      const id = drawerApp._id || drawerApp.id;
      await adminService.approveApplication(id);
      showToast('Application approved successfully.', 'success');
      const updated = await adminService.getApplication(id);
      setDrawerApp(updated);
      window.dispatchEvent(new CustomEvent('licentra:admin-refresh'));
    } catch (err) {
      showToast(err.message || 'Could not approve application.', 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async () => {
    if (rejectReason.trim().length < 5) {
      showToast('Please provide a rejection reason (at least 5 characters).', 'warning');
      return;
    }
    setActionBusy(true);
    try {
      const id = drawerApp._id || drawerApp.id;
      await adminService.rejectApplication(id, rejectReason.trim());
      showToast('Application rejected.', 'warning');
      const updated = await adminService.getApplication(id);
      setDrawerApp(updated);
      setShowRejectInput(false);
      setRejectReason('');
      window.dispatchEvent(new CustomEvent('licentra:admin-refresh'));
    } catch (err) {
      showToast(err.message || 'Could not reject application.', 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReviewDocument = async (docId, decision) => {
    setActionBusy(true);
    try {
      if (decision === 'accept') {
        await adminService.acceptDocument(docId);
        showToast('Document accepted.', 'success');
      } else {
        await adminService.rejectDocument(docId, 'Document does not meet DVLD verification standards');
        showToast('Document rejected.', 'warning');
      }
      const appId = drawerApp._id || drawerApp.id;
      if (appId) {
        const updated = await adminService.getApplication(appId);
        setDrawerApp(updated);
      }
      window.dispatchEvent(new CustomEvent('licentra:admin-refresh'));
    } catch (err) {
      showToast(err.message || 'Could not update document status.', 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-danger mb-3" role="status" />
          <p className="text-muted mb-0">Verifying staff credentials...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const canReview = hasPermission('applications.review');

  return (
    <div className="dashboard-wrapper">
      <a href="#main-content" className="licentra-skip-link">
        Skip to main content
      </a>
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'show' : ''}`}>
        <div className="sidebar-header">
          <Link to="/admin/overview" className="sidebar-brand">
            <img
              src="/assets/images/brand/favicon.svg"
              alt="Licentra Logo"
              width="36"
              height="36"
            />
            <div className="sidebar-brand-text">
              <h4>Licentra</h4>
              <span>Driving &amp; Vehicle License</span>
            </div>
          </Link>
        </div>

        <ul className="sidebar-menu">
          <li className="sidebar-menu-category">Main Menu</li>
          <li className="sidebar-menu-item">
            <NavLink
              to="/admin/overview"
              className={({ isActive }) => `sidebar-menu-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="sidebar-menu-link-content">
                <i className="bi bi-speedometer2" />
                <span>Overview</span>
              </span>
            </NavLink>
          </li>
          <li className="sidebar-menu-item">
            <NavLink
              to="/admin/applications"
              className={({ isActive }) => `sidebar-menu-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="sidebar-menu-link-content">
                <i className="bi bi-people-fill" />
                <span>People &amp; Applications</span>
              </span>
            </NavLink>
          </li>
          <li className="sidebar-menu-item">
            <NavLink
              to="/admin/operations"
              className={({ isActive }) => `sidebar-menu-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="sidebar-menu-link-content">
                <i className="bi bi-gear-wide-connected" />
                <span>Operations Center</span>
              </span>
            </NavLink>
          </li>

          <li className="sidebar-menu-category mt-3">Portal Links</li>
          <li className="sidebar-menu-item">
            <Link to="/" className="sidebar-menu-link" onClick={() => setSidebarOpen(false)}>
              <span className="sidebar-menu-link-content">
                <i className="bi bi-globe2" />
                <span>Public Website</span>
              </span>
            </Link>
          </li>
          <li className="sidebar-menu-item">
            <a href="#logout" className="sidebar-menu-link text-danger" onClick={handleSignOut}>
              <span className="sidebar-menu-link-content">
                <i className="bi bi-box-arrow-right" />
                <span>Sign Out</span>
              </span>
            </a>
          </li>
        </ul>

        <div className="p-3 mt-auto">
          <div className="p-3 rounded-4" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="d-flex align-items-center gap-2 small text-white fw-semibold mb-1">
              <span className="licentra-live-dot" />
              <span>DVLD API Connected</span>
            </div>
            <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
              RBAC Permissions: {user.permissions?.length || 0} active
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
          style={{ zIndex: 1035 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="dashboard-main d-flex flex-column min-vh-100">
        <header className="dashboard-topbar d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-surface">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-lg-none"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle sidebar"
            >
              <i className="bi bi-list fs-5" />
            </button>
            <div className="d-none d-sm-flex align-items-center text-muted small">
              <i className="bi bi-calendar3 me-2 text-red" />
              <span>{todayLabel}</span>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              <i className={theme === 'dark' ? 'bi bi-sun-fill text-warning' : 'bi bi-moon-stars-fill'} />
            </button>

            <div className="d-flex align-items-center gap-2">
              <div className="user-avatar-circle bg-danger text-white">
                <i className="bi bi-shield-lock-fill" />
              </div>
              <div className="d-none d-md-block lh-sm">
                <div className="fw-bold small">{user.fullName}</div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {getLocalized(user.roles?.[0]?.name) || user.roles?.[0]?.code || user.username || 'Staff'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div id="main-content" key={location.pathname} className="licentra-page-enter flex-grow-1">
          <Outlet />
        </div>
        <CopyrightNotice variant="dashboard" />
      </div>

      {/* Application Review Drawer */}
      {drawerOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-end"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.5)', zIndex: 1060 }}
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="bg-surface shadow-lg h-100 p-4 overflow-auto licentra-drawer-animate"
            style={{ width: '100%', maxWidth: '460px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
              <div>
                <h5 className="fw-bold mb-0">Application Details</h5>
                <small className="text-muted">
                  {drawerApp?.applicationNumber || drawerApp?._id || ''}
                </small>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setDrawerOpen(false)}
              />
            </div>

            {drawerLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-danger" />
              </div>
            ) : drawerApp ? (
              <>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div>
                    <div className="fw-bold">
                      {formatPersonName(drawerApp.applicant || drawerApp.person)}
                    </div>
                    <div className="small text-muted">
                      NID: {drawerApp.applicant?.nationalId || drawerApp.person?.nationalId || '—'}
                    </div>
                  </div>
                  <span className={`badge ${getStatusBadgeClass(drawerApp.status)}`}>
                    {formatStatusLabel(drawerApp.status)}
                  </span>
                </div>

                <ul className="nav nav-tabs mb-3">
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link ${drawerTab === 'details' ? 'active' : ''}`}
                      onClick={() => setDrawerTab('details')}
                    >
                      Details
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link ${drawerTab === 'documents' ? 'active' : ''}`}
                      onClick={() => setDrawerTab('documents')}
                    >
                      Documents ({drawerApp.documents?.length || 0})
                    </button>
                  </li>
                </ul>

                {drawerTab === 'details' ? (
                  <div className="small d-flex flex-column gap-2 mb-4">
                    <div className="d-flex justify-content-between border-bottom pb-2">
                      <span className="text-muted">Service Type</span>
                      <span className="fw-semibold">
                        {getLocalized(drawerApp.applicationType?.title || drawerApp.applicationType?.name) || drawerApp.type}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between border-bottom pb-2">
                      <span className="text-muted">License Class</span>
                      <span className="fw-semibold">
                        {getLocalized(drawerApp.licenseClass?.name) || '—'}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between border-bottom pb-2">
                      <span className="text-muted">Total Fees</span>
                      <span className="fw-semibold text-red">
                        {formatEgpFromPiasters(
                          drawerApp.fees?.applicationFeePiasters ??
                            drawerApp.feesPiasters ??
                            drawerApp.paidFeesPiasters ??
                            0
                        )}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between border-bottom pb-2">
                      <span className="text-muted">Channel</span>
                      <span className="fw-semibold">{formatStatusLabel(drawerApp.channel)}</span>
                    </div>
                    <div className="d-flex justify-content-between border-bottom pb-2">
                      <span className="text-muted">Submitted At</span>
                      <span>{formatDateTime(drawerApp.createdAt)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4">
                    {drawerApp.documents?.length ? (
                      drawerApp.documents.map((doc) => {
                        const docId = doc.id || doc._id;
                        return (
                          <div key={docId} className="p-2 px-3 border rounded-3 mb-2 small">
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <div className="fw-semibold">{formatStatusLabel(doc.type)}</div>
                                <div className="text-muted">{doc.originalName || String(docId).slice(-6)}</div>
                              </div>
                              <span className={`badge ${getStatusBadgeClass(doc.status)}`}>
                                {formatStatusLabel(doc.status)}
                              </span>
                            </div>
                            {hasPermission('documents.review') && ['pending', 'pending_review'].includes(doc.status) && (
                              <div className="d-flex gap-2 mt-2 pt-2 border-top">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-success flex-grow-1"
                                  disabled={actionBusy}
                                  onClick={() => handleReviewDocument(docId, 'accept')}
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger flex-grow-1"
                                  disabled={actionBusy}
                                  onClick={() => handleReviewDocument(docId, 'reject')}
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-muted small">No attached documents.</p>
                    )}
                  </div>
                )}

                {canReview && ['submitted', 'under_review'].includes(drawerApp.status) && (
                  <div className="border-top pt-3">
                    {showRejectInput && (
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Rejection Reason</label>
                        <textarea
                          className="form-control form-control-sm"
                          rows={2}
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Explain why the application is rejected..."
                        />
                      </div>
                    )}
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-licentra-primary flex-grow-1"
                        disabled={actionBusy}
                        onClick={handleApprove}
                      >
                        <i className="bi bi-check-lg me-1" /> Approve
                      </button>
                      {showRejectInput ? (
                        <button
                          type="button"
                          className="btn btn-outline-danger flex-grow-1"
                          disabled={actionBusy}
                          onClick={handleReject}
                        >
                          Confirm Reject
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-danger flex-grow-1"
                          disabled={actionBusy}
                          onClick={() => setShowRejectInput(true)}
                        >
                          <i className="bi bi-x-lg me-1" /> Reject
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
