import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { citizenService } from '../../services/citizenService.js';
import { showToast } from '../../components/common/Toast.jsx';
import AnimatedCounter from '../../components/common/AnimatedCounter.jsx';
import { KpiRowSkeleton, TableSkeleton } from '../../components/common/Skeletons.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import {
  formatDateTime,
  formatEgpFromPiasters,
  formatStatusLabel,
  getLocalized,
  getStatusBadgeClass,
} from '../../utils/formatters.js';

export default function UserPayments() {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [checkoutTarget, setCheckoutTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [payRes, appRes] = await Promise.all([
        citizenService.getPayments({ limit: 50 }),
        citizenService.getApplications({ limit: 50 }),
      ]);
      setPayments(payRes.items || []);
      setApplications(appRes.items || []);
    } catch (err) {
      showToast(err.message || 'Failed to load payment history.', 'danger');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const unpaidApps = applications.filter((a) => a.status === 'pending_payment');

  const handleOpenCheckout = async (app) => {
    const appId = app.id || app._id;
    const existingPending = payments.find(
      (p) => (p.applicationId === appId || p.application?.id === appId) && p.status === 'pending'
    );
    if (existingPending) {
      setCheckoutTarget({ app, payment: existingPending });
      return;
    }
    setBusyId(appId);
    try {
      const created = await citizenService.initiatePayment({
        applicationId: appId,
        purpose: 'application_fee',
      });
      setCheckoutTarget({ app, payment: created });
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not initiate payment.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleSimulateOutcome = async (outcome) => {
    if (!checkoutTarget?.payment) return;
    const payId = checkoutTarget.payment.id || checkoutTarget.payment._id;
    setBusyId(payId);
    try {
      const res = await citizenService.simulatePayment(payId, outcome);
      const updated = res?.payment || res;
      if (outcome === 'paid') {
        showToast(`Simulated payment #${updated.paymentNumber || ''} confirmed!`, 'success');
        setCheckoutTarget(null);
        setSelectedReceipt(updated);
      } else {
        showToast('Simulated payment marked as FAILED. Application remains unpaid.', 'warning');
        setCheckoutTarget(null);
      }
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Payment verification failed.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleResumePending = (payment) => {
    const app = applications.find((a) => (a.id || a._id) === payment.applicationId) || payment.application;
    setCheckoutTarget({ app, payment });
  };

  const totalPaidPiasters = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + (p.amountPiasters || 0), 0);
  const pendingCount = payments.filter((p) => p.status === 'pending').length;
  const failedCount = payments.filter((p) => ['failed', 'expired'].includes(p.status)).length;
  const refundedPiasters = payments
    .filter((p) => p.status === 'refunded')
    .reduce((sum, p) => sum + (p.amountPiasters || 0), 0);

  const filteredPayments = payments.filter((p) => {
    if (statusFilter && p.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(p.paymentNumber || '').includes(q) ||
      String(p.providerReference || '').toLowerCase().includes(q) ||
      String(p.application?.applicationNumber || '').toLowerCase().includes(q) ||
      (p.items || []).some((it) => getLocalized(it.description).toLowerCase().includes(q))
    );
  });

  return (
    <section className="py-4 py-lg-5">
      <div className="container">
        {/* Header */}
        <div className="portal-hero-banner mb-4">
          <div className="row align-items-center g-3 position-relative" style={{ zIndex: 2 }}>
            <div className="col-lg-8">
              <span
                className="badge rounded-pill px-3 py-1 mb-2 d-inline-flex align-items-center gap-2"
                style={{ background: 'rgba(231, 47, 61, 0.2)', border: '1px solid rgba(231, 47, 61, 0.45)', color: '#fecaca' }}
              >
                <i className="bi bi-shield-lock-fill" /> Server-Verified EGP Payments
              </span>
              <h2 className="fw-bold text-white mb-1">Payments &amp; Official Receipts</h2>
              <p className="small text-white-50 mb-0">
                Review server-calculated EGP fees, complete pending application payments, and access
                verified digital receipts.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-3 py-2">
                <i className="bi bi-info-circle me-1" /> Local Dev Simulated Gateway
              </span>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        {loading ? (
          <KpiRowSkeleton count={4} />
        ) : (
          <div className="row g-3 mb-4">
            {[
              { label: 'Total Paid', value: formatEgpFromPiasters(totalPaidPiasters), isText: true, icon: 'bi-check-circle-fill', tone: 'bg-success-subtle text-success' },
              { label: 'Pending Transactions', value: pendingCount, isText: false, icon: 'bi-hourglass-split', tone: 'bg-warning-subtle text-warning' },
              { label: 'Failed / Expired', value: failedCount, isText: false, icon: 'bi-x-octagon-fill', tone: 'bg-danger-subtle text-danger' },
              { label: 'Total Refunded', value: formatEgpFromPiasters(refundedPiasters), isText: true, icon: 'bi-arrow-counterclockwise', tone: 'bg-primary-subtle text-primary' },
            ].map((k) => (
              <div className="col-6 col-lg-3" key={k.label}>
                <div className="metric-card p-3 p-md-4 rounded-4 bg-surface h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="small text-muted">{k.label}</span>
                    <span className={`kpi-icon-badge ${k.tone}`} style={{ width: '36px', height: '36px', fontSize: '1rem' }}>
                      <i className={`bi ${k.icon}`} />
                    </span>
                  </div>
                  <div className="fs-4 fw-bold text-navy licentra-tabular">
                    {k.isText ? k.value : <AnimatedCounter value={k.value} />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Unpaid Applications Action Card */}
        {unpaidApps.length > 0 && (
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card mb-4 border-start border-danger border-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
              <div>
                <h5 className="fw-bold text-navy mb-0">
                  <i className="bi bi-exclamation-circle-fill text-red me-2" />
                  Applications Awaiting Payment ({unpaidApps.length})
                </h5>
                <small className="text-muted">
                  Fees are calculated strictly on the server in EGP. Duplicate payments are automatically blocked.
                </small>
              </div>
            </div>
            <div className="row g-3">
              {unpaidApps.map((app) => {
                const appId = app.id || app._id;
                const duePiasters =
                  app.fees?.applicationFeePiasters ?? app.feePiasters ?? app.feesPiasters ?? 0;
                return (
                  <div className="col-md-6" key={appId}>
                    <div className="p-3 rounded-4 border bg-surface-alt d-flex flex-wrap justify-content-between align-items-center gap-3">
                      <div>
                        <div className="fw-bold text-navy small">
                          App #{app.applicationNumber || String(appId).slice(-6)} · {formatStatusLabel(app.type)}
                        </div>
                        <div className="small text-muted">
                          Authoritative Fee:{' '}
                          <strong className="text-red licentra-tabular">
                            {formatEgpFromPiasters(duePiasters)}
                          </strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-licentra-primary px-3"
                        disabled={busyId === appId}
                        onClick={() => handleOpenCheckout(app)}
                      >
                        {busyId === appId ? 'Preparing...' : 'Pay Now (Simulated)'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Payment History Table */}
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
            <h5 className="fw-bold text-navy mb-0">Payment History</h5>
            <div className="d-flex flex-wrap gap-2">
              <input
                type="search"
                className="form-control form-control-sm"
                placeholder="Search payment #, ref, or app..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '220px' }}
              />
              <select
                className="form-select form-select-sm"
                style={{ width: '150px' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="expired">Expired</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>

          {loading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : filteredPayments.length === 0 ? (
            <EmptyState
              icon="bi-receipt"
              title="No Payment Transactions Yet"
              description="Once you submit a driving license application, your EGP fees and official receipts will appear here."
              actionLabel="Start an Application"
              actionTo="/apply"
            />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0 licentra-data-table">
                <thead className="table-light">
                  <tr>
                    <th>Payment #</th>
                    <th>Application &amp; Items</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((p) => {
                    const pId = p.id || p._id;
                    const primaryDesc =
                      getLocalized(p.items?.[0]?.description) ||
                      formatStatusLabel(p.items?.[0]?.purpose || 'application_fee');
                    return (
                      <tr key={pId}>
                        <td className="fw-bold text-navy licentra-tabular">
                          #{p.paymentNumber || String(pId).slice(-6)}
                          {p.providerReference && (
                            <div className="text-muted fw-normal" style={{ fontSize: '0.7rem' }}>
                              {p.providerReference}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="fw-semibold text-navy">{primaryDesc}</div>
                          {p.application?.applicationNumber && (
                            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                              App #{p.application.applicationNumber}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className="badge bg-light text-secondary border">
                            {formatStatusLabel(p.method)} ({formatStatusLabel(p.provider)})
                          </span>
                        </td>
                        <td className="fw-bold text-navy licentra-tabular">
                          {formatEgpFromPiasters(p.amountPiasters)}
                        </td>
                        <td>{formatDateTime(p.paidAt || p.createdAt)}</td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(p.status)}`}>
                            {formatStatusLabel(p.status)}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-1">
                            {p.status === 'pending' && p.method === 'online' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-licentra-primary"
                                onClick={() => handleResumePending(p)}
                              >
                                Complete
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => setSelectedReceipt(p)}
                            >
                              Receipt
                            </button>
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

      {/* Simulated Online EGP Checkout Modal */}
      {checkoutTarget && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.6)', zIndex: 1060 }}
          onClick={() => setCheckoutTarget(null)}
        >
          <div className="modal-dialog modal-dialog-centered licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 bg-surface-card">
              <div className="modal-header border-bottom px-4 py-3">
                <div>
                  <h5 className="fw-bold text-navy mb-0">Simulated Online EGP Checkout</h5>
                  <small className="text-muted">Local development payment simulator (no real transfer)</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setCheckoutTarget(null)} aria-label="Close" />
              </div>
              <div className="modal-body p-4">
                <div className="alert alert-warning small py-2 mb-3">
                  <i className="bi bi-exclamation-triangle-fill me-2" />
                  <strong>Simulated Payment Provider:</strong> No real card details are collected or
                  charged. All amounts are verified server-side.
                </div>

                <div className="p-3 rounded-4 border bg-surface-alt mb-3 small">
                  <div className="fw-bold text-navy mb-2">Authoritative Fee Breakdown</div>
                  {(checkoutTarget.payment?.items || []).map((item, idx) => (
                    <div key={idx} className="d-flex justify-content-between py-1 border-bottom">
                      <span>{getLocalized(item.description) || formatStatusLabel(item.purpose)}</span>
                      <strong className="licentra-tabular">{formatEgpFromPiasters(item.amountPiasters)}</strong>
                    </div>
                  ))}
                  <div className="d-flex justify-content-between pt-2 fs-6 fw-bold">
                    <span>Total Payable</span>
                    <span className="text-red licentra-tabular">
                      {formatEgpFromPiasters(checkoutTarget.payment?.amountPiasters)}
                    </span>
                  </div>
                </div>

                <div className="d-flex flex-column gap-2">
                  <button
                    type="button"
                    className="btn btn-licentra-primary w-100 py-2 fw-semibold"
                    disabled={Boolean(busyId)}
                    onClick={() => handleSimulateOutcome('paid')}
                  >
                    {busyId ? 'Verifying with Server...' : 'Simulate Successful EGP Payment'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger w-100 py-2"
                    disabled={Boolean(busyId)}
                    onClick={() => handleSimulateOutcome('failed')}
                  >
                    Simulate Payment Failure (Test Recovery)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official Digital Receipt Modal */}
      {selectedReceipt && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.6)', zIndex: 1060 }}
          onClick={() => setSelectedReceipt(null)}
        >
          <div className="modal-dialog modal-dialog-centered licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 bg-surface-card">
              <div className="modal-header bg-navy text-white px-4 py-3 rounded-top-4">
                <div>
                  <h5 className="fw-bold text-white mb-0">Official DVLD Payment Receipt</h5>
                  <small className="text-white-50">
                    Transaction #{selectedReceipt.paymentNumber || String(selectedReceipt.id || '').slice(-8)}
                  </small>
                </div>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedReceipt(null)} aria-label="Close" />
              </div>
              <div className="modal-body p-4 small">
                <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                  <div>
                    <div className="text-muted">Status</div>
                    <span className={`badge ${getStatusBadgeClass(selectedReceipt.status)}`}>
                      {formatStatusLabel(selectedReceipt.status)}
                    </span>
                  </div>
                  <div className="text-end">
                    <div className="text-muted">Total Amount</div>
                    <div className="fs-4 fw-bold text-navy licentra-tabular">
                      {formatEgpFromPiasters(selectedReceipt.amountPiasters)}
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-column gap-2 mb-3">
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Payer</span>
                    <span className="fw-semibold">{selectedReceipt.payer?.fullName || user?.fullName}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Provider Reference</span>
                    <code className="fw-semibold">{selectedReceipt.providerReference || 'Pending'}</code>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Method / Provider</span>
                    <span>{formatStatusLabel(selectedReceipt.method)} · {formatStatusLabel(selectedReceipt.provider)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Timestamp</span>
                    <span>{formatDateTime(selectedReceipt.paidAt || selectedReceipt.createdAt)}</span>
                  </div>
                  {selectedReceipt.refund?.at && (
                    <div className="alert alert-info py-2 px-3 mt-2 mb-0">
                      <strong>Refunded:</strong> {selectedReceipt.refund.reason} ({formatDateTime(selectedReceipt.refund.at)})
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-3 bg-surface-alt border mb-3">
                  <div className="fw-bold text-navy mb-2">Line Items</div>
                  {(selectedReceipt.items || []).map((item, i) => (
                    <div key={i} className="d-flex justify-content-between py-1">
                      <span>{getLocalized(item.description) || formatStatusLabel(item.purpose)}</span>
                      <strong className="licentra-tabular">{formatEgpFromPiasters(item.amountPiasters)}</strong>
                    </div>
                  ))}
                </div>

                <div className="d-flex justify-content-between gap-2">
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}>
                    <i className="bi bi-printer me-1" /> Print Receipt
                  </button>
                  <Link to="/user/applications" className="btn btn-licentra-primary btn-sm px-3" onClick={() => setSelectedReceipt(null)}>
                    View Applications
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
