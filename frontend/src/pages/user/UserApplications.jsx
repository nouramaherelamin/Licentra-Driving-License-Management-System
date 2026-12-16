import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { citizenService } from '../../services/citizenService.js';
import { showToast } from '../../components/common/Toast.jsx';
import { TableSkeleton } from '../../components/common/Skeletons.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import {
  formatDate,
  formatEgpFromPiasters,
  formatStatusLabel,
  getLocalized,
  getStatusBadgeClass,
} from '../../utils/formatters.js';

const TIMELINE_STAGES = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'paid', label: 'Paid' },
  { key: 'under_review', label: 'Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'completed', label: 'Issued' },
];

function getStageState(appStatus, stageIdx) {
  const s = String(appStatus || '').toLowerCase();
  if (s === 'rejected' || s === 'cancelled') {
    return stageIdx === 0 ? 'done' : stageIdx === 1 ? 'rejected' : '';
  }
  const rankMap = {
    pending_payment: 0,
    submitted: 1,
    under_review: 2,
    approved: 3,
    completed: 4,
  };
  const rank = rankMap[s] ?? 0;
  if (stageIdx < rank) return 'done';
  if (stageIdx === rank) return 'current';
  return '';
}

export default function UserApplications() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await citizenService.getApplications({
        limit: 50,
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      setApplications(res.items || []);
    } catch (err) {
      showToast(err.message || 'Failed to load your applications.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handlePayNow = async (appId) => {
    setBusyId(appId);
    try {
      const pay = await citizenService.initiatePayment({
        applicationId: appId,
        purpose: 'application_fee',
      });
      await citizenService.simulatePayment(pay.id || pay._id, 'paid');
      showToast('Simulated EGP payment confirmed!', 'success');
      await loadApplications();
    } catch (err) {
      showToast(err.message || 'Payment failed.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (appId) => {
    setBusyId(appId);
    try {
      await citizenService.cancelApplication(appId, 'Cancelled by citizen from portal');
      showToast('Application cancelled.', 'info');
      await loadApplications();
    } catch (err) {
      showToast(err.message || 'Could not cancel application.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = applications.filter((a) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(a.applicationNumber || '').toLowerCase().includes(q) ||
      String(a.type || '').toLowerCase().includes(q) ||
      getLocalized(a.licenseClass?.name).toLowerCase().includes(q)
    );
  });

  return (
    <section className="py-5">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div>
            <span className="badge bg-danger text-white rounded-pill px-3 py-1 mb-2">
              <i className="bi bi-file-earmark-text me-1" /> My Applications
            </span>
            <h2 className="fw-bold text-navy mb-0">License Applications</h2>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Search app # or class..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '200px' }}
            />
            <select
              className="form-select form-select-sm"
              style={{ width: '165px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending_payment">Pending Payment</option>
              <option value="submitted">Submitted</option>
              <option value="in_progress">In Progress</option>
              <option value="ready_for_issuance">Ready for Issuance</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <Link to="/apply" className="btn btn-sm btn-licentra-primary text-nowrap">
              + New Application
            </Link>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card">
          {loading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon="bi-folder2-open"
              title="No Applications Found"
              description="Submit a new driving license application or adjust your status filter."
              actionLabel="Submit New Application"
              actionTo="/apply"
            />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 licentra-data-table small">
                <thead className="table-light">
                  <tr>
                    <th>Application #</th>
                    <th>Service</th>
                    <th>License Class</th>
                    <th>Fees</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((app) => {
                    const appId = app.id || app._id;
                    return (
                      <tr key={appId}>
                        <td className="fw-bold text-navy">
                          {app.applicationNumber || String(appId).slice(-8)}
                        </td>
                        <td>{getLocalized(app.applicationType?.title || app.applicationType?.name) || formatStatusLabel(app.type)}</td>
                        <td>{getLocalized(app.licenseClass?.name) || '—'}</td>
                        <td className="fw-semibold">
                          {formatEgpFromPiasters(app.feePiasters ?? app.feesPiasters ?? app.paidFeesPiasters ?? 0)}
                        </td>
                        <td>{formatDate(app.createdAt)}</td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                            {formatStatusLabel(app.status)}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-1">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => setSelectedApp(app)}
                            >
                              Track
                            </button>
                            {app.status === 'pending_payment' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-licentra-primary"
                                disabled={busyId === appId}
                                onClick={() => handlePayNow(appId)}
                              >
                                Pay EGP
                              </button>
                            )}
                            {['pending_payment', 'submitted', 'under_review'].includes(app.status) && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                disabled={busyId === appId}
                                onClick={() => handleCancel(appId)}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Application Progress Timeline Modal */}
      {selectedApp && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.58)', zIndex: 1060 }}
          onClick={() => setSelectedApp(null)}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 bg-surface-card">
              <div className="modal-header border-bottom px-4 py-3">
                <div>
                  <h5 className="fw-bold text-navy mb-0">
                    Application {selectedApp.applicationNumber || String(selectedApp.id || selectedApp._id).slice(-8)}
                  </h5>
                  <small className="text-muted">{formatStatusLabel(selectedApp.type)}</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setSelectedApp(null)} aria-label="Close" />
              </div>
              <div className="modal-body p-4">
                <div className="licentra-timeline my-4">
                  {TIMELINE_STAGES.map((stage, idx) => {
                    const st = getStageState(selectedApp.status, idx);
                    return (
                      <div key={stage.key} className={`licentra-timeline-step ${st}`}>
                        <div className="licentra-timeline-dot">
                          {st === 'done' ? <i className="bi bi-check-lg" /> : st === 'rejected' ? <i className="bi bi-x-lg" /> : idx + 1}
                        </div>
                        <div className="small mt-2 fw-semibold text-navy">{stage.label}</div>
                      </div>
                    );
                  })}
                </div>
                <div className="row g-3 small mt-3 pt-3 border-top">
                  <div className="col-sm-4">
                    <div className="text-muted">Current Status</div>
                    <span className={`badge ${getStatusBadgeClass(selectedApp.status)}`}>
                      {formatStatusLabel(selectedApp.status)}
                    </span>
                  </div>
                  <div className="col-sm-4">
                    <div className="text-muted">Submitted On</div>
                    <div className="fw-semibold">{formatDate(selectedApp.createdAt)}</div>
                  </div>
                  <div className="col-sm-4">
                    <div className="text-muted">Official Fee</div>
                    <div className="fw-semibold text-red">
                      {formatEgpFromPiasters(selectedApp.feePiasters ?? selectedApp.feesPiasters ?? 0)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
