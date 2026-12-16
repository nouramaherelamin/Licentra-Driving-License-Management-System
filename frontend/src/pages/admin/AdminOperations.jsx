import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { adminService } from '../../services/adminService.js';
import { publicService } from '../../services/publicService.js';
import { showToast } from '../../components/common/Toast.jsx';
import { TableSkeleton } from '../../components/common/Skeletons.jsx';
import {
  formatDate,
  formatDateTime,
  formatEgpFromPiasters,
  formatPersonName,
  formatStatusLabel,
  getLocalized,
  getStatusBadgeClass,
} from '../../utils/formatters.js';

export default function AdminOperations() {
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState('tests');
  const [testQueue, setTestQueue] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [testTypes, setTestTypes] = useState([]);
  const [testTypesLoading, setTestTypesLoading] = useState(true);
  const [logSearch, setLogSearch] = useState('');
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [showCashModal, setShowCashModal] = useState(false);
  const [cashForm, setCashForm] = useState({ applicationId: '', purpose: 'application_fee' });
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [slotForm, setSlotForm] = useState({
    testTypeId: '',
    date: '',
    startHour: '09:00',
    endHour: '10:00',
    location: 'Cairo Central Traffic Unit',
    capacity: 20,
    allowCitizenBooking: true,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [qRes, apptRes, licRes, payRes, auditRes, userRes, appRes] = await Promise.allSettled([
        hasPermission('tests.record') ? adminService.getTestQueue({ limit: 30 }) : Promise.resolve({ items: [] }),
        hasPermission('appointments.view') ? adminService.getTestAppointments({ limit: 30 }) : Promise.resolve({ items: [] }),
        hasPermission('licenses.view') ? adminService.getLicenses({ limit: 30 }) : Promise.resolve({ items: [] }),
        hasPermission('payments.view') ? adminService.getPayments({ limit: 30 }) : Promise.resolve({ items: [] }),
        hasPermission('audit.view') ? adminService.getAuditLogs({ limit: 30 }) : Promise.resolve({ items: [] }),
        hasPermission('users.view') ? adminService.getUsers({ limit: 30 }) : Promise.resolve({ items: [] }),
        hasPermission('applications.view') ? adminService.getApplications({ limit: 50 }) : Promise.resolve({ items: [] }),
      ]);
      if (qRes.status === 'fulfilled') setTestQueue(qRes.value.items || []);
      if (apptRes.status === 'fulfilled') setAppointments(apptRes.value.items || []);
      if (licRes.status === 'fulfilled') setLicenses(licRes.value.items || []);
      if (payRes.status === 'fulfilled') setPayments(payRes.value.items || []);
      if (auditRes.status === 'fulfilled') setAuditLogs(auditRes.value.items || []);
      if (userRes.status === 'fulfilled') setStaffUsers(userRes.value.items || []);
      if (appRes.status === 'fulfilled') setApplications(appRes.value.items || []);
    } finally {
      setLoading(false);
    }
  }, [hasPermission]);

  useEffect(() => {
    loadAll();
    setTestTypesLoading(true);
    publicService.getTestTypes().then((types) => {
      setTestTypes(types || []);
      if (types?.[0]) {
        setSlotForm((prev) => ({ ...prev, testTypeId: prev.testTypeId || types[0].id || types[0]._id }));
      }
    }).catch(() => {}).finally(() => setTestTypesLoading(false));
  }, [loadAll]);

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    if (!slotForm.testTypeId || !slotForm.date) {
      showToast('Select a test type and date.', 'warning');
      return;
    }
    setBusyId('create-slot');
    try {
      await adminService.createTestSlot({
        testTypeId: slotForm.testTypeId,
        startsAt: `${slotForm.date}T${slotForm.startHour}:00+02:00`,
        endsAt: `${slotForm.date}T${slotForm.endHour}:00+02:00`,
        location: slotForm.location.trim(),
        capacity: Number(slotForm.capacity) || 20,
        allowCitizenBooking: Boolean(slotForm.allowCitizenBooking),
      });
      showToast('Examination slot created successfully!', 'success');
      setShowSlotModal(false);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not create examination slot.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleCollectCash = async (e) => {
    e.preventDefault();
    if (!cashForm.applicationId.trim()) {
      showToast('Enter a valid Application ID.', 'warning');
      return;
    }
    setBusyId('collect-cash');
    try {
      await adminService.collectCashPayment({
        applicationId: cashForm.applicationId.trim(),
        purpose: cashForm.purpose,
      });
      showToast('Counter cash payment recorded successfully!', 'success');
      setShowCashModal(false);
      setCashForm({ applicationId: '', purpose: 'application_fee' });
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not collect cash payment.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleRefund = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;
    if (refundReason.trim().length < 5) {
      showToast('Refund reason must be at least 5 characters.', 'warning');
      return;
    }
    const pId = selectedPayment.id || selectedPayment._id;
    setBusyId(pId);
    try {
      const updated = await adminService.refundPayment(pId, refundReason.trim());
      showToast(`Payment #${updated.paymentNumber || ''} refunded.`, 'warning');
      setSelectedPayment(updated);
      setRefundReason('');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Refund failed.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleGradeTest = async (appointmentId, passed) => {
    setBusyId(appointmentId);
    try {
      await adminService.recordTestResult({
        appointmentId,
        result: passed ? 'pass' : 'fail',
        score: passed ? 90 : 50,
        notes: passed ? 'Passed examination' : 'Failed examination',
      });
      showToast(`Test marked as ${passed ? 'PASSED' : 'FAILED'}.`, passed ? 'success' : 'warning');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not record test result.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleNoShow = async (appointmentId) => {
    setBusyId(appointmentId);
    try {
      await adminService.markAppointmentNoShow(appointmentId);
      showToast('Appointment marked as No-Show.', 'warning');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to mark no-show.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const tabs = [
    { id: 'tests', label: 'Driving Tests', icon: 'bi-clipboard-check', badge: testQueue.length },
    { id: 'appointments', label: 'Appointments', icon: 'bi-calendar3', badge: appointments.length },
    { id: 'licenses', label: 'Issued Licenses', icon: 'bi-card-heading', badge: licenses.length },
    { id: 'payments', label: 'Payments', icon: 'bi-cash-coin', badge: payments.length },
    { id: 'staff', label: 'Staff & RBAC', icon: 'bi-person-lock', badge: staffUsers.length },
    { id: 'audit', label: 'Audit Logs', icon: 'bi-journal-text', badge: auditLogs.length },
  ];

  return (
    <main className="dashboard-content">
      <div className="dashboard-page-hero mb-4">
        <div className="hero-inner-content">
          <div className="section-tag text-red">— OPERATIONS MANAGEMENT —</div>
          <h1 className="fw-bold">
            Driving Tests, Licenses <span className="text-red">&amp; Operations Center</span>
          </h1>
          <p className="text-secondary mb-0">
            Grade examinations, manage test appointments, oversee issued licenses, track EGP
            payments, and audit system operations.
          </p>
        </div>
        <div className="hero-badges">
          <div><i className="bi bi-calendar-check text-red" /> Safer Tests</div>
          <div><i className="bi bi-award text-red" /> Better Drivers</div>
          <div><i className="bi bi-shield-check text-red" /> Audited Operations</div>
        </div>
      </div>

      {/* Operations Tabs & Contextual Actions */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="operations-tabs-nav mb-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`operations-tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <i className={`bi ${t.icon} me-2`} />
              {t.label}
              {t.badge > 0 && (
                <span className="badge bg-danger text-white rounded-pill ms-2">{t.badge}</span>
              )}
            </button>
          ))}
        </div>

        <div className="d-flex flex-wrap gap-2">
          {tab === 'appointments' && hasPermission('slots.manage') && (
            <button
              type="button"
              className="btn btn-sm btn-licentra-primary rounded-pill px-3"
              onClick={() => setShowSlotModal(true)}
            >
              <i className="bi bi-plus-circle me-1" /> Create Test Slot
            </button>
          )}
          {tab === 'payments' && (
            <>
              <input
                type="search"
                className="form-control form-control-sm"
                placeholder="Search payment #, ref, payer..."
                value={paymentSearch}
                onChange={(e) => setPaymentSearch(e.target.value)}
                style={{ width: '210px' }}
              />
              <select
                className="form-select form-select-sm"
                style={{ width: '140px' }}
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="expired">Expired</option>
                <option value="refunded">Refunded</option>
              </select>
              {hasPermission('payments.collect_cash') && (
                <button
                  type="button"
                  className="btn btn-sm btn-licentra-primary rounded-pill px-3"
                  onClick={() => setShowCashModal(true)}
                >
                  <i className="bi bi-cash-coin me-1" /> Collect Cash
                </button>
              )}
            </>
          )}
          {tab === 'audit' && (
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Filter audit logs by action or actor..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              style={{ minWidth: '240px' }}
            />
          )}
        </div>
      </div>

      <div className="operations-tab-pane dashboard-table-card">
        {loading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : tab === 'tests' ? (
          testQueue.length === 0 ? (
            <p className="text-muted small mb-0">No scheduled tests in the grading queue.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0 licentra-data-table">
                <thead className="table-light">
                  <tr>
                    <th>Applicant</th>
                    <th>Test Type</th>
                    <th>Scheduled</th>
                    <th>Status</th>
                    <th className="text-end">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {testQueue.map((item) => (
                    <tr key={item._id}>
                      <td className="fw-bold text-navy">{formatPersonName(item.applicant || item.person)}</td>
                      <td>{getLocalized(item.testType?.name) || formatStatusLabel(item.testTypeCode)}</td>
                      <td>{formatDateTime(item.scheduledAt || item.slot?.startTime)}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(item.status)}`}>
                          {formatStatusLabel(item.status)}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            disabled={busyId === item._id}
                            onClick={() => handleGradeTest(item._id, true)}
                          >
                            Pass
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            disabled={busyId === item._id}
                            onClick={() => handleGradeTest(item._id, false)}
                          >
                            Fail
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : tab === 'appointments' ? (
          appointments.length === 0 ? (
            <p className="text-muted small mb-0">No test appointments found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0 licentra-data-table">
                <thead className="table-light">
                  <tr>
                    <th>Applicant</th>
                    <th>Test</th>
                    <th>Date &amp; Time</th>
                    <th>Status</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a._id}>
                      <td className="fw-bold text-navy">{formatPersonName(a.applicant || a.person)}</td>
                      <td>{getLocalized(a.testType?.name) || formatStatusLabel(a.testTypeCode)}</td>
                      <td>{formatDateTime(a.scheduledAt || a.slot?.startTime)}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(a.status)}`}>
                          {formatStatusLabel(a.status)}
                        </span>
                      </td>
                      <td className="text-end">
                        {['booked', 'scheduled'].includes(a.status) && hasPermission('appointments.manage') && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning"
                            disabled={busyId === a._id}
                            onClick={() => handleNoShow(a._id)}
                          >
                            Mark No-Show
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : tab === 'licenses' ? (
          licenses.length === 0 ? (
            <p className="text-muted small mb-0">No licenses issued yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0 licentra-data-table">
                <thead className="table-light">
                  <tr>
                    <th>License #</th>
                    <th>Driver</th>
                    <th>Class</th>
                    <th>Issued</th>
                    <th>Expires</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {licenses.map((l) => (
                    <tr key={l._id}>
                      <td className="fw-bold text-navy">{l.licenseNumber}</td>
                      <td>{formatPersonName(l.person || l.driver?.person)}</td>
                      <td>{getLocalized(l.licenseClass?.name) || '—'}</td>
                      <td>{formatDate(l.issueDate)}</td>
                      <td>{formatDate(l.expirationDate)}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(l.status)}`}>
                          {formatStatusLabel(l.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : tab === 'payments' ? (
          (() => {
            const paidPiasters = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + (p.amountPiasters || 0), 0);
            const refundedPiasters = payments.filter((p) => p.status === 'refunded').reduce((s, p) => s + (p.amountPiasters || 0), 0);
            const paidCount = payments.filter((p) => p.status === 'paid').length;
            const pendingFailedCount = payments.filter((p) => ['pending', 'failed', 'expired'].includes(p.status)).length;
            const filteredPay = payments.filter((p) => {
              if (paymentStatusFilter && p.status !== paymentStatusFilter) return false;
              if (!paymentSearch.trim()) return true;
              const q = paymentSearch.trim().toLowerCase();
              return (
                String(p.paymentNumber || '').includes(q) ||
                String(p.providerReference || '').toLowerCase().includes(q) ||
                String(p.payer?.fullName || '').toLowerCase().includes(q) ||
                String(p.application?.applicationNumber || '').toLowerCase().includes(q)
              );
            });
            return (
              <div>
                <div className="row g-3 mb-4">
                  {[
                    { label: 'Total Collected', value: formatEgpFromPiasters(paidPiasters), tone: 'text-success' },
                    { label: 'Paid Transactions', value: paidCount, tone: 'text-navy' },
                    { label: 'Pending / Failed', value: pendingFailedCount, tone: 'text-warning' },
                    { label: 'Total Refunded', value: formatEgpFromPiasters(refundedPiasters), tone: 'text-danger' },
                  ].map((stat) => (
                    <div className="col-6 col-lg-3" key={stat.label}>
                      <div className="p-3 rounded-4 border bg-surface-alt">
                        <div className="small text-muted">{stat.label}</div>
                        <div className={`fs-5 fw-bold licentra-tabular ${stat.tone}`}>{stat.value}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredPay.length === 0 ? (
                  <p className="text-muted small mb-0">No payment transactions match your current filter.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle small mb-0 licentra-data-table">
                      <thead className="table-light">
                        <tr>
                          <th>Payment #</th>
                          <th>Payer &amp; Application</th>
                          <th>Method</th>
                          <th>Amount</th>
                          <th>Date</th>
                          <th>Status</th>
                          <th className="text-end">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPay.map((p) => {
                          const pId = p.id || p._id;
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
                                <div className="fw-semibold text-navy">{p.payer?.fullName || '—'}</div>
                                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                  {p.application?.applicationNumber ? `App #${p.application.applicationNumber}` : ''}
                                  {p.items?.[0]?.purpose ? ` · ${formatStatusLabel(p.items[0].purpose)}` : ''}
                                </div>
                              </td>
                              <td>
                                <span className="badge bg-light text-secondary border">
                                  {formatStatusLabel(p.method)} ({formatStatusLabel(p.provider)})
                                </span>
                              </td>
                              <td className="fw-bold text-success licentra-tabular">
                                {formatEgpFromPiasters(p.amountPiasters)}
                              </td>
                              <td>{formatDateTime(p.paidAt || p.createdAt)}</td>
                              <td>
                                <span className={`badge ${getStatusBadgeClass(p.status)}`}>
                                  {formatStatusLabel(p.status)}
                                </span>
                              </td>
                              <td className="text-end">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-secondary"
                                  onClick={() => {
                                    setSelectedPayment(p);
                                    setRefundReason('');
                                  }}
                                >
                                  Inspect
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
            );
          })()
        ) : tab === 'staff' ? (
          staffUsers.length === 0 ? (
            <p className="text-muted small mb-0">No staff user records available for your role.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0 licentra-data-table">
                <thead className="table-light">
                  <tr>
                    <th>Username</th>
                    <th>Account Type</th>
                    <th>Roles</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {staffUsers.map((u) => (
                    <tr key={u._id}>
                      <td className="fw-bold text-navy">{u.username || u.email}</td>
                      <td>{formatStatusLabel(u.accountType)}</td>
                      <td>{(u.roles || []).map((r) => getLocalized(r.name) || r.code || r).join(', ') || '—'}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(u.isActive ? 'active' : 'suspended')}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : auditLogs.length === 0 ? (
          <p className="text-muted small mb-0">No audit log entries available for your role.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0 licentra-data-table">
              <thead className="table-light">
                <tr>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Target</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs
                  .filter((log) => {
                    if (!logSearch.trim()) return true;
                    const q = logSearch.trim().toLowerCase();
                    return (
                      String(log.action || '').toLowerCase().includes(q) ||
                      String(log.actorUsername || log.actorType || '').toLowerCase().includes(q) ||
                      String(log.targetType || '').toLowerCase().includes(q)
                    );
                  })
                  .map((log) => (
                    <tr key={log.id || log._id}>
                      <td className="fw-bold text-navy">{log.action}</td>
                      <td>{log.actorUsername || log.actorType || 'system'}</td>
                      <td>{log.targetType || '—'}</td>
                      <td>{formatDateTime(log.createdAt)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Collect Counter Cash Modal */}
      {showCashModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.58)', zIndex: 1060 }}
          onClick={() => setShowCashModal(false)}
        >
          <div className="modal-dialog modal-dialog-centered licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 bg-surface-card">
              <div className="modal-header border-bottom px-4 py-3">
                <h5 className="fw-bold text-navy mb-0">Collect Counter Cash Payment</h5>
                <button type="button" className="btn-close" onClick={() => setShowCashModal(false)} aria-label="Close" />
              </div>
              <form onSubmit={handleCollectCash}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div className="alert alert-info small py-2 mb-0">
                    The EGP fee amount is computed authoritatively on the server from the application record.
                  </div>
                  <div>
                    <label htmlFor="cash-app-select" className="form-label small fw-semibold text-navy">Application *</label>
                    {applications.length > 0 ? (
                      <select
                        id="cash-app-select"
                        className="form-select"
                        value={cashForm.applicationId}
                        onChange={(e) => setCashForm({ ...cashForm, applicationId: e.target.value })}
                        required
                      >
                        <option value="">-- Select citizen application --</option>
                        {applications.map((app) => {
                          const appId = app.id || app._id;
                          return (
                            <option key={appId} value={appId}>
                              #{app.applicationNumber || String(appId).slice(-6)} — {formatPersonName(app.applicant || app.person)} ({formatStatusLabel(app.type)} · {formatStatusLabel(app.status)})
                            </option>
                          );
                        })}
                      </select>
                    ) : (
                      <input
                        id="cash-app-select"
                        type="text"
                        className="form-control"
                        placeholder="24-char Application ObjectId"
                        value={cashForm.applicationId}
                        onChange={(e) => setCashForm({ ...cashForm, applicationId: e.target.value })}
                        required
                      />
                    )}
                  </div>
                  <div>
                    <label htmlFor="cash-purpose-select" className="form-label small fw-semibold text-navy">Payment Purpose *</label>
                    <select
                      id="cash-purpose-select"
                      className="form-select"
                      value={cashForm.purpose}
                      onChange={(e) => setCashForm({ ...cashForm, purpose: e.target.value })}
                    >
                      <option value="application_fee">Application Fee</option>
                      <option value="test_fee">Test Fee</option>
                      <option value="license_fee">License Issuance Fee</option>
                      <option value="detention_fine">Detention Fine</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer border-top px-4 py-3">
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowCashModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-licentra-primary btn-sm px-4" disabled={busyId === 'collect-cash'}>
                    {busyId === 'collect-cash' ? 'Recording...' : 'Record Cash Payment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Payment & Refund Modal */}
      {selectedPayment && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.58)', zIndex: 1060 }}
          onClick={() => setSelectedPayment(null)}
        >
          <div className="modal-dialog modal-dialog-centered licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 bg-surface-card">
              <div className="modal-header bg-navy text-white px-4 py-3 rounded-top-4">
                <div>
                  <h5 className="fw-bold text-white mb-0">
                    Payment #{selectedPayment.paymentNumber || String(selectedPayment.id || '').slice(-6)}
                  </h5>
                  <small className="text-white-50">{selectedPayment.providerReference || 'Pending Reference'}</small>
                </div>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedPayment(null)} aria-label="Close" />
              </div>
              <div className="modal-body p-4 small">
                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                  <span className={`badge ${getStatusBadgeClass(selectedPayment.status)}`}>
                    {formatStatusLabel(selectedPayment.status)}
                  </span>
                  <span className="fs-4 fw-bold text-navy licentra-tabular">
                    {formatEgpFromPiasters(selectedPayment.amountPiasters)}
                  </span>
                </div>
                <div className="d-flex flex-column gap-2 mb-3">
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Payer</span>
                    <span className="fw-semibold">{selectedPayment.payer?.fullName || '—'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Method / Provider</span>
                    <span>{formatStatusLabel(selectedPayment.method)} · {formatStatusLabel(selectedPayment.provider)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Timestamp</span>
                    <span>{formatDateTime(selectedPayment.paidAt || selectedPayment.createdAt)}</span>
                  </div>
                </div>
                <div className="p-3 rounded-3 bg-surface-alt border mb-3">
                  <div className="fw-bold text-navy mb-2">Line Items</div>
                  {(selectedPayment.items || []).map((it, idx) => (
                    <div key={idx} className="d-flex justify-content-between py-1">
                      <span>{getLocalized(it.description) || formatStatusLabel(it.purpose)}</span>
                      <strong className="licentra-tabular">{formatEgpFromPiasters(it.amountPiasters)}</strong>
                    </div>
                  ))}
                </div>
                {selectedPayment.refund?.at && (
                  <div className="alert alert-info py-2 px-3">
                    <strong>Refunded:</strong> {selectedPayment.refund.reason} ({formatDateTime(selectedPayment.refund.at)})
                  </div>
                )}
                {selectedPayment.status === 'paid' && hasPermission('payments.refund') && (
                  <form onSubmit={handleRefund} className="border-top pt-3 mt-3">
                    <label className="form-label fw-semibold text-navy">Issue Refund (RBAC Authorized)</label>
                    <textarea
                      className="form-control form-control-sm mb-2"
                      rows={2}
                      placeholder="Enter refund reason (minimum 5 characters)..."
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      required
                      minLength={5}
                    />
                    <button
                      type="submit"
                      className="btn btn-sm btn-outline-danger w-100"
                      disabled={busyId === (selectedPayment.id || selectedPayment._id)}
                    >
                      Confirm Refund
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Test Slot Modal */}
      {showSlotModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.58)', zIndex: 1060 }}
          onClick={() => setShowSlotModal(false)}
        >
          <div className="modal-dialog modal-dialog-centered licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 bg-surface-card">
              <div className="modal-header border-bottom px-4 py-3">
                <h5 className="fw-bold text-navy mb-0">Create Examination Slot</h5>
                <button type="button" className="btn-close" onClick={() => setShowSlotModal(false)} aria-label="Close" />
              </div>
              <form onSubmit={handleCreateSlot}>
                <div className="modal-body p-4 row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold text-navy">Test Type *</label>
                    <select
                      className="form-select"
                      value={slotForm.testTypeId}
                      onChange={(e) => setSlotForm({ ...slotForm, testTypeId: e.target.value })}
                      disabled={testTypesLoading || testTypes.length === 0}
                      required
                    >
                      {testTypesLoading ? (
                        <option value="">Loading test types...</option>
                      ) : testTypes.length === 0 ? (
                        <option value="">No test types available</option>
                      ) : (
                        testTypes.map((tt) => (
                          <option key={tt.id || tt._id} value={tt.id || tt._id}>
                            {getLocalized(tt.title || tt.name)} ({formatEgpFromPiasters(tt.feePiasters)})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold text-navy">Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={slotForm.date}
                      onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold text-navy">Start Time</label>
                    <input
                      type="time"
                      className="form-control"
                      value={slotForm.startHour}
                      onChange={(e) => setSlotForm({ ...slotForm, startHour: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold text-navy">End Time</label>
                    <input
                      type="time"
                      className="form-control"
                      value={slotForm.endHour}
                      onChange={(e) => setSlotForm({ ...slotForm, endHour: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label small fw-semibold text-navy">Test Center Location *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={slotForm.location}
                      onChange={(e) => setSlotForm({ ...slotForm, location: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold text-navy">Capacity *</label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      className="form-control"
                      value={slotForm.capacity}
                      onChange={(e) => setSlotForm({ ...slotForm, capacity: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <div className="form-check">
                      <input
                        id="slot-self-book"
                        type="checkbox"
                        className="form-check-input"
                        checked={slotForm.allowCitizenBooking}
                        onChange={(e) => setSlotForm({ ...slotForm, allowCitizenBooking: e.target.checked })}
                      />
                      <label htmlFor="slot-self-book" className="form-check-label small">
                        Allow citizen self-booking online
                      </label>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top px-4 py-3">
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowSlotModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-licentra-primary btn-sm px-4" disabled={busyId === 'create-slot'}>
                    {busyId === 'create-slot' ? 'Creating...' : 'Create Slot'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
