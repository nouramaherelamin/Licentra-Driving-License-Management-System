import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { authService } from '../../services/authService.js';
import { citizenService } from '../../services/citizenService.js';
import { validatePassword } from '../../utils/validation.js';
import { showToast } from '../../components/common/Toast.jsx';
import AnimatedCounter from '../../components/common/AnimatedCounter.jsx';
import { Sparkline } from '../../components/common/DashboardCharts.jsx';
import { KpiRowSkeleton } from '../../components/common/Skeletons.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import {
  formatDate,
  formatPersonName,
  formatStatusLabel,
  getLocalized,
  getStatusBadgeClass,
} from '../../utils/formatters.js';

export default function UserOverview() {
  const { user, refreshProfile } = useAuth();
  const [overview, setOverview] = useState(null);
  const [profile, setProfile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [contactForm, setContactForm] = useState({ phone: '', email: '' });
  const [saving, setSaving] = useState(false);
  const [showPwdForm, setShowPwdForm] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdSaving, setPwdSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, prof, docs, notifRes] = await Promise.all([
        citizenService.getOverview(),
        citizenService.getProfile(),
        citizenService.getDocuments().catch(() => []),
        citizenService.getNotifications({ limit: 8 }),
      ]);
      setOverview(ov);
      setProfile(prof);
      setDocuments(Array.isArray(docs) ? docs : []);
      setNotifications(notifRes.items || []);
      setContactForm({
        phone: prof?.phone || prof?.person?.phone || '',
        email: prof?.email || prof?.person?.email || '',
      });
    } catch (err) {
      showToast(err.message || 'Failed to load citizen overview.', 'danger');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveContact = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await citizenService.updateProfile(contactForm);
      showToast('Contact details updated successfully.', 'success');
      setEditing(false);
      await Promise.all([loadData(), refreshProfile()]);
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await citizenService.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => ((n.id || n._id) === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      showToast(err.message || 'Could not mark notification as read.', 'danger');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await citizenService.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      showToast('All notifications marked as read.', 'info');
    } catch (err) {
      showToast(err.message || 'Could not update notifications.', 'danger');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!validatePassword(pwdForm.newPassword).valid) {
      showToast('New password must be at least 8 characters with uppercase, number, or symbol.', 'warning');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast('New passwords do not match.', 'warning');
      return;
    }
    setPwdSaving(true);
    try {
      await authService.changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      showToast('Password changed successfully.', 'success');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPwdForm(false);
    } catch (err) {
      showToast(err.message || 'Could not change password.', 'danger');
    } finally {
      setPwdSaving(false);
    }
  };

  const counts = overview?.counts || overview || {};
  const activeLicense = overview?.activeLicense || overview?.licenses?.[0] || null;
  const person = profile?.person || profile || user;

  // Profile completion calculation based on real citizen profile + identity verification
  const completionChecks = [
    Boolean(person?.nationalId),
    Boolean(person?.phone),
    Boolean(person?.email),
    Boolean(person?.address?.city || person?.address?.line),
    overview?.identityVerification?.status === 'verified',
  ];
  const completionPct = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  return (
    <section className="py-4 py-lg-5">
      <div className="container">
        {/* Executive Citizen Hero Banner */}
        <div className="portal-hero-banner mb-4">
          <div className="row align-items-center g-3 position-relative" style={{ zIndex: 2 }}>
            <div className="col-lg-8">
              <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 small" style={{ background: 'rgba(231, 47, 61, 0.2)', border: '1px solid rgba(231, 47, 61, 0.45)', color: '#fecaca' }}>
                <span className="licentra-live-dot" />
                <span>Official Citizen Digital Portal</span>
              </div>
              <h2 className="fw-bold text-white mb-2">
                Welcome back, {formatPersonName(person)}
              </h2>
              <div className="d-flex flex-wrap align-items-center gap-3 small text-white-50">
                <span>
                  <i className="bi bi-person-vcard text-red me-1" />
                  National ID: <strong className="text-white">{person?.nationalId || user?.nationalId || '—'}</strong>
                </span>
                <span className={`badge ${getStatusBadgeClass(overview?.identityVerification?.status || 'unverified')}`}>
                  Identity: {formatStatusLabel(overview?.identityVerification?.status || 'unverified')}
                </span>
              </div>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <Link to="/apply" className="btn btn-licentra-primary px-4">
                <i className="bi bi-plus-circle me-1" /> New Application
              </Link>
              <Link to="/user/appointments" className="btn btn-licentra-outline-white px-3">
                <i className="bi bi-calendar2-check me-1" /> Book Test
              </Link>
            </div>
          </div>
        </div>

        {loading ? (
          <KpiRowSkeleton count={4} />
        ) : (
          <>
            {/* Animated KPI Row with Tinted Badges & Sparklines */}
            <div className="row g-3 mb-4">
              {[
                { label: 'Active Licenses', value: counts.activeLicensesCount ?? counts.activeLicenses ?? 0, icon: 'bi-card-heading', tone: 'bg-success-subtle text-success', color: '#16A34A', trend: [1, 1, 2, 2, 3, 3] },
                { label: 'Active Applications', value: counts.activeApplicationsCount ?? counts.applications ?? 0, icon: 'bi-file-earmark-text', tone: 'bg-primary-subtle text-primary', color: '#2563EB', trend: [1, 2, 2, 3, 2, 4] },
                { label: 'Upcoming Tests', value: counts.upcomingAppointmentsCount ?? counts.upcomingAppointments ?? 0, icon: 'bi-calendar-check', tone: 'bg-danger-subtle text-danger', color: '#E72F3D', trend: [2, 1, 3, 2, 4, 3] },
                { label: 'Unread Notifications', value: counts.unreadNotificationsCount ?? counts.unreadNotifications ?? notifications.filter((n) => !n.isRead).length, icon: 'bi-bell-fill', tone: 'bg-warning-subtle text-warning', color: '#F59E0B', trend: [1, 3, 2, 2, 1, 2] },
              ].map((kpi) => (
                <div className="col-6 col-lg-3" key={kpi.label}>
                  <div className="metric-card p-3 p-md-4 rounded-4 bg-surface h-100">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className={`kpi-icon-badge ${kpi.tone}`}>
                        <i className={`bi ${kpi.icon}`} />
                      </span>
                      <Sparkline data={kpi.trend} color={kpi.color} height={30} />
                    </div>
                    <div className="small text-muted mb-1">{kpi.label}</div>
                    <div className="fs-3 fw-bold text-navy lh-1">
                      <AnimatedCounter value={kpi.value} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions 4-Tile Strip */}
            <div className="row g-3 mb-4">
              {[
                { to: '/apply', icon: 'bi-file-earmark-plus-fill', tone: 'bg-danger-subtle text-danger', title: 'Submit Application', sub: 'New, renew, replace or IDP' },
                { to: '/user/appointments', icon: 'bi-calendar-event-fill', tone: 'bg-primary-subtle text-primary', title: 'Book Driving Test', sub: 'Vision, written & practical' },
                { to: '/user/applications', icon: 'bi-list-check', tone: 'bg-success-subtle text-success', title: 'Track Applications', sub: 'Live timeline & EGP fees' },
                { to: '/user/licenses', icon: 'bi-shield-check', tone: 'bg-warning-subtle text-warning', title: 'Manage Licenses', sub: 'Digital cards & detentions' },
              ].map((qa) => (
                <div className="col-sm-6 col-xl-3" key={qa.title}>
                  <Link to={qa.to} className="quick-action-tile h-100">
                    <span className={`quick-action-icon ${qa.tone}`}>
                      <i className={`bi ${qa.icon}`} />
                    </span>
                    <div className="lh-sm">
                      <div className="fw-bold text-navy small">{qa.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.76rem' }}>{qa.sub}</div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {/* Profile Completion Bar */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card mb-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2">
                <div className="fw-bold text-navy small">
                  <i className="bi bi-shield-check text-red me-2" />
                  Citizen Profile &amp; Verification Readiness
                </div>
                <span className="badge bg-danger-subtle text-danger">{completionPct}% Complete</span>
              </div>
              <div className="progress" style={{ height: '8px' }}>
                <div
                  className="progress-bar bg-danger"
                  role="progressbar"
                  style={{ width: `${completionPct}%`, transition: 'width 0.6s ease' }}
                  aria-valuenow={completionPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                />
              </div>
              {overview?.identityVerification?.status !== 'verified' && (
                <div className="small text-muted mt-2">
                  Your National ID will be verified by a DVLD officer during your first application review.
                </div>
              )}
            </div>

            <div className="row g-4">
              {/* Digital Smart Card + Documents + Profile */}
              <div className="col-lg-7 d-flex flex-column gap-4">
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold text-navy mb-0">Digital Driving License</h5>
                    <Link to="/user/licenses" className="small text-red fw-semibold text-decoration-none">
                      View All &rarr;
                    </Link>
                  </div>

                  {activeLicense ? (
                    <div className="license-card-mockup">
                      <div className="license-card-header">
                        <div className="license-flag-chip">
                          <div className="license-chip-gold" />
                          <div className="license-country-title">
                            <span>ARAB REPUBLIC OF EGYPT</span>
                            <strong>DRIVING LICENSE</strong>
                          </div>
                        </div>
                        <span className="badge bg-success">{formatStatusLabel(activeLicense.status)}</span>
                      </div>
                      <div className="license-card-body">
                        <div className="license-details-grid">
                          <div className="license-detail-item">
                            <small>Holder</small>
                            <strong>{formatPersonName(person)}</strong>
                          </div>
                          <div className="license-detail-item">
                            <small>License No.</small>
                            <strong>{activeLicense.licenseNumber}</strong>
                          </div>
                          <div className="license-detail-item">
                            <small>Class</small>
                            <strong>{getLocalized(activeLicense.licenseClass?.name) || '—'}</strong>
                          </div>
                          <div className="license-detail-item">
                            <small>Expires</small>
                            <strong>{formatDate(activeLicense.expirationDate)}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      icon="bi-card-heading"
                      title="No Active License Yet"
                      description="Submit a first-time driving license application to begin your examination and issuance journey."
                      actionLabel="Start Application"
                      actionTo="/apply"
                    />
                  )}
                </div>

                {/* Documents Status */}
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold text-navy mb-0">My Documents ({documents.length})</h5>
                    <Link to="/apply" className="small text-red fw-semibold text-decoration-none">
                      Upload via Wizard &rarr;
                    </Link>
                  </div>
                  {documents.length === 0 ? (
                    <p className="small text-muted mb-0">No supporting documents uploaded yet.</p>
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {documents.slice(0, 5).map((doc) => (
                        <div key={doc.id || doc._id} className="p-2 px-3 rounded-3 border d-flex justify-content-between align-items-center small">
                          <div>
                            <i className="bi bi-file-earmark-check text-red me-2" />
                            <span className="fw-semibold">{formatStatusLabel(doc.type)}</span>
                          </div>
                          <span className={`badge ${getStatusBadgeClass(doc.status)}`}>
                            {formatStatusLabel(doc.status)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Contact Info Card */}
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold text-navy mb-0">Profile &amp; Contact Information</h5>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-pill"
                        onClick={() => setShowPwdForm((prev) => !prev)}
                      >
                        <i className="bi bi-key me-1" />
                        {showPwdForm ? 'Close Security' : 'Change Password'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-pill"
                        onClick={() => setEditing((prev) => !prev)}
                      >
                        {editing ? 'Cancel' : 'Edit Contact'}
                      </button>
                    </div>
                  </div>

                  {showPwdForm && (
                    <form onSubmit={handleChangePassword} className="row g-3 p-3 rounded-3 bg-surface-alt border mb-3">
                      <div className="col-12">
                        <div className="small fw-bold text-navy">Update Account Password</div>
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-semibold">Current Password</label>
                        <input
                          type="password"
                          className="form-control form-control-sm"
                          value={pwdForm.currentPassword}
                          onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-semibold">New Password</label>
                        <input
                          type="password"
                          className="form-control form-control-sm"
                          value={pwdForm.newPassword}
                          onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-semibold">Confirm New Password</label>
                        <input
                          type="password"
                          className="form-control form-control-sm"
                          value={pwdForm.confirmPassword}
                          onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-12">
                        <button type="submit" className="btn btn-licentra-primary btn-sm px-4" disabled={pwdSaving}>
                          {pwdSaving ? 'Updating...' : 'Update Password'}
                        </button>
                      </div>
                    </form>
                  )}

                  {editing ? (
                    <form onSubmit={handleSaveContact} className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Phone</label>
                        <input
                          type="tel"
                          className="form-control"
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Email</label>
                        <input
                          type="email"
                          className="form-control"
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-12">
                        <button type="submit" className="btn btn-licentra-primary btn-sm px-4" disabled={saving}>
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="row g-3 small">
                      <div className="col-sm-6">
                        <div className="text-muted">Full Name</div>
                        <div className="fw-semibold">{formatPersonName(person)}</div>
                      </div>
                      <div className="col-sm-6">
                        <div className="text-muted">National ID</div>
                        <div className="fw-semibold">{person?.nationalId || '—'}</div>
                      </div>
                      <div className="col-sm-6">
                        <div className="text-muted">Email</div>
                        <div className="fw-semibold">{person?.email || '—'}</div>
                      </div>
                      <div className="col-sm-6">
                        <div className="text-muted">Phone</div>
                        <div className="fw-semibold">{person?.phone || '—'}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Notifications */}
              <div className="col-lg-5">
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card h-100">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold text-navy mb-0">Notifications</h5>
                    {notifications.some((n) => !n.isRead) && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-pill"
                        onClick={handleMarkAllRead}
                      >
                        Mark All Read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <EmptyState
                      icon="bi-bell-slash"
                      title="All Caught Up"
                      description="Status updates, test reminders, and license alerts will appear here automatically."
                    />
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {notifications.map((n) => {
                        const nid = n.id || n._id;
                        return (
                          <div
                            key={nid}
                            className={`p-3 rounded-3 border small ${
                              n.isRead ? 'bg-surface' : 'bg-danger-subtle border-danger-subtle'
                            }`}
                          >
                            <div className="d-flex justify-content-between align-items-start mb-1 gap-2">
                              <strong className="text-navy">
                                {getLocalized(n.title) || formatStatusLabel(n.type)}
                              </strong>
                              {!n.isRead ? (
                                <button
                                  type="button"
                                  className="btn btn-link btn-sm p-0 text-red text-decoration-none"
                                  onClick={() => handleMarkRead(nid)}
                                >
                                  Mark read
                                </button>
                              ) : (
                                <span className="badge bg-secondary-subtle text-secondary">Read</span>
                              )}
                            </div>
                            <div className="text-secondary">{getLocalized(n.message || n.body)}</div>
                            <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                              {formatDate(n.createdAt)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
