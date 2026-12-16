import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { citizenService } from '../../services/citizenService.js';
import { showToast } from '../../components/common/Toast.jsx';
import {
  formatDate,
  formatDateTime,
  formatEgpFromPiasters,
  formatStatusLabel,
  getLocalized,
  getStatusBadgeClass,
} from '../../utils/formatters.js';

export default function UserLicensesAppointments({ defaultTab = 'licenses' }) {
  const [tab, setTab] = useState(defaultTab);
  const [licenses, setLicenses] = useState([]);
  const [idpList, setIdpList] = useState([]);
  const [detentions, setDetentions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [slots, setSlots] = useState([]);
  const [slotMeta, setSlotMeta] = useState({ selfBookingAllowed: true, minLeadHours: 0 });
  const [slotTestFilter, setSlotTestFilter] = useState('');
  const [applications, setApplications] = useState([]);
  const [selectedAppId, setSelectedAppId] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleSlotId, setRescheduleSlotId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [licRes, idpRes, detRes, apptRes, appRes, slotRes] = await Promise.allSettled([
        citizenService.getLicenses({ limit: 50 }),
        citizenService.getInternationalLicenses({ limit: 20 }),
        citizenService.getDetentions({ limit: 20 }),
        citizenService.getTestAppointments({ limit: 50 }),
        citizenService.getApplications({ limit: 50 }),
        citizenService.getAvailableSlots(),
      ]);
      if (licRes.status === 'fulfilled') setLicenses(licRes.value.items || []);
      if (idpRes.status === 'fulfilled') setIdpList(idpRes.value.items || []);
      if (detRes.status === 'fulfilled') setDetentions(detRes.value.items || []);
      if (apptRes.status === 'fulfilled') setAppointments(apptRes.value.items || []);
      if (appRes.status === 'fulfilled') setApplications(appRes.value.items || []);
      if (slotRes.status === 'fulfilled') {
        const val = slotRes.value;
        setSlots(Array.isArray(val) ? val : val?.slots || val?.items || []);
        if (val && !Array.isArray(val)) {
          setSlotMeta({
            selfBookingAllowed: val.selfBookingAllowed ?? true,
            minLeadHours: val.minLeadHours ?? 0,
          });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBookSlot = async (e) => {
    e.preventDefault();
    if (!selectedAppId || !selectedSlotId) {
      showToast('Select both an active application and an available slot.', 'warning');
      return;
    }
    const chosenSlot = slots.find((s) => (s.id || s._id) === selectedSlotId);
    const testTypeId =
      chosenSlot?.testTypeId || chosenSlot?.testType?.id || chosenSlot?.testType?._id;
    if (!testTypeId) {
      showToast('Selected slot is missing a test type identifier.', 'danger');
      return;
    }
    setBusy(true);
    try {
      await citizenService.bookTestAppointment({
        applicationId: selectedAppId,
        testTypeId,
        slotId: selectedSlotId,
      });
      showToast('Driving test appointment booked successfully!', 'success');
      setSelectedSlotId('');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not book slot.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleSlotId) return;
    setBusy(true);
    try {
      await citizenService.rescheduleTestAppointment(rescheduleTarget.id || rescheduleTarget._id, {
        slotId: rescheduleSlotId,
      });
      showToast('Appointment rescheduled successfully!', 'success');
      setRescheduleTarget(null);
      setRescheduleSlotId('');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not reschedule appointment.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelAppointment = async (id) => {
    setBusy(true);
    try {
      await citizenService.cancelTestAppointment(id, 'Cancelled by citizen');
      showToast('Appointment cancelled.', 'info');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not cancel appointment.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="py-5">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div>
            <span className="badge bg-danger text-white rounded-pill px-3 py-1 mb-2">
              <i className="bi bi-card-heading me-1" /> Licenses &amp; Examinations
            </span>
            <h2 className="fw-bold text-navy mb-0">My Licenses &amp; Driving Tests</h2>
          </div>

          <div className="btn-group">
            <button
              type="button"
              className={`btn btn-sm ${tab === 'licenses' ? 'btn-licentra-primary' : 'btn-outline-secondary'}`}
              onClick={() => setTab('licenses')}
            >
              My Licenses ({licenses.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${tab === 'appointments' ? 'btn-licentra-primary' : 'btn-outline-secondary'}`}
              onClick={() => setTab('appointments')}
            >
              Test Appointments ({appointments.length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" />
          </div>
        ) : tab === 'licenses' ? (
          <div className="row g-4">
            <div className="col-lg-8">
              {licenses.length === 0 ? (
                <div className="card border-0 shadow-sm rounded-4 p-5 text-center text-muted bg-surface-card">
                  <i className="bi bi-card-heading fs-1 d-block mb-2 opacity-50" />
                  <p className="mb-3">No driving licenses issued yet.</p>
                  <Link to="/apply" className="btn btn-licentra-primary">
                    Apply for a License
                  </Link>
                </div>
              ) : (
                <div className="d-flex flex-column gap-4">
                  {licenses.map((lic) => {
                    const licId = lic.id || lic._id;
                    const licStatus = lic.derivedStatus || lic.status;
                    return (
                    <div key={licId} className="license-card-mockup">
                      <div className="license-card-header">
                        <div className="license-flag-chip">
                          <div className="license-chip-gold" />
                          <div className="license-country-title">
                            <span>ARAB REPUBLIC OF EGYPT</span>
                            <strong>{getLocalized(lic.licenseClass?.name) || 'DRIVING LICENSE'}</strong>
                          </div>
                        </div>
                        <span className={`badge ${getStatusBadgeClass(licStatus)}`}>
                          {formatStatusLabel(licStatus)}
                        </span>
                      </div>
                      <div className="license-card-body">
                        <div className="license-details-grid">
                          <div className="license-detail-item">
                            <small>License Number</small>
                            <strong>{lic.licenseNumber}</strong>
                          </div>
                          <div className="license-detail-item">
                            <small>Issue Date</small>
                            <strong>{formatDate(lic.issueDate)}</strong>
                          </div>
                          <div className="license-detail-item">
                            <small>Expiry Date</small>
                            <strong>{formatDate(lic.expirationDate)}</strong>
                          </div>
                          <div className="license-detail-item">
                            <small>Detained</small>
                            <strong>{lic.isDetained ? 'Yes' : 'No'}</strong>
                          </div>
                        </div>
                        <div className="d-flex flex-wrap gap-2 mt-3 pt-2 border-top border-white border-opacity-10">
                          <Link to="/apply?service=RENEW_LICENSE" className="btn btn-sm btn-outline-light rounded-pill px-3">
                            Renew License
                          </Link>
                          <Link to="/apply?service=REPLACE_LOST_LICENSE" className="btn btn-sm btn-outline-light rounded-pill px-3">
                            Replace Lost/Damaged
                          </Link>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="col-lg-4 d-flex flex-column gap-4">
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card">
                <h6 className="fw-bold text-navy mb-3">International Permits (IDP)</h6>
                {idpList.length === 0 ? (
                  <p className="small text-muted mb-2">No international driving permits issued.</p>
                ) : (
                  idpList.map((idp) => {
                    const idpId = idp.id || idp._id;
                    return (
                    <div key={idpId} className="p-3 rounded-3 border mb-2 small">
                      <div className="fw-bold text-navy">{idp.internationalLicenseNumber || String(idpId).slice(-8)}</div>
                      <div className="text-muted">Expires: {formatDate(idp.expirationDate)}</div>
                    </div>
                    );
                  })
                )}
                <Link to="/apply?service=NEW_INTERNATIONAL_LICENSE" className="btn btn-sm btn-outline-danger mt-2">
                  Apply for IDP
                </Link>
              </div>

              {detentions.length > 0 && (
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card border-danger">
                  <h6 className="fw-bold text-danger mb-3">Detained Licenses</h6>
                  {detentions.map((d) => {
                    const detId = d.id || d._id;
                    return (
                    <div key={detId} className="p-2 border rounded-3 mb-2 small">
                      <div className="fw-semibold">Fine: {formatEgpFromPiasters(d.finePiasters)}</div>
                      <div className="text-muted">Status: {formatStatusLabel(d.isReleased ? 'released' : d.status || 'detained')}</div>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card">
                <h5 className="fw-bold text-navy mb-3">Book Available Test Slot</h5>
                <form onSubmit={handleBookSlot} className="d-flex flex-column gap-3">
                  <div>
                    <label htmlFor="book-app-select" className="form-label small fw-semibold">Active Application *</label>
                    <select
                      id="book-app-select"
                      className="form-select"
                      value={selectedAppId}
                      onChange={(e) => setSelectedAppId(e.target.value)}
                      disabled={applications.length === 0}
                      required
                    >
                      <option value="">
                        {applications.length === 0
                          ? '-- No applications found (submit an application first) --'
                          : '-- Select application --'}
                      </option>
                      {applications.map((a) => {
                        const aId = a.id || a._id;
                        return (
                          <option key={aId} value={aId}>
                            #{a.applicationNumber || String(aId).slice(-6)} — {formatStatusLabel(a.type)} ({formatStatusLabel(a.status)})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="book-test-type-filter" className="form-label small fw-semibold">Filter by Test Type</label>
                    <select
                      id="book-test-type-filter"
                      className="form-select"
                      value={slotTestFilter}
                      onChange={(e) => {
                        setSlotTestFilter(e.target.value);
                        setSelectedSlotId('');
                      }}
                    >
                      <option value="">All Self-Bookable Test Types ({slots.length} slots)</option>
                      <option value="VISION">Vision Test</option>
                      <option value="WRITTEN">Written Theory Test</option>
                      <option value="PRACTICAL">Practical Driving Test</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="book-slot-select" className="form-label small fw-semibold">Available Examination Slot *</label>
                    {(() => {
                      const filteredSlots = slotTestFilter
                        ? slots.filter((s) => (s.testType?.code || '').toUpperCase() === slotTestFilter)
                        : slots;
                      return (
                        <>
                          <select
                            id="book-slot-select"
                            className="form-select"
                            value={selectedSlotId}
                            onChange={(e) => setSelectedSlotId(e.target.value)}
                            disabled={filteredSlots.length === 0}
                            required
                          >
                            <option value="">
                              {filteredSlots.length === 0
                                ? '-- No open examination slots available right now --'
                                : `-- Choose date & time (${filteredSlots.length} available) --`}
                            </option>
                            {filteredSlots.map((slot) => {
                              const sId = slot.id || slot._id;
                              const left = slot.remainingCapacity ?? Math.max((slot.capacity || 0) - (slot.bookedCount || 0), 0);
                              return (
                                <option key={sId} value={sId}>
                                  {getLocalized(slot.testType?.title || slot.testType?.name) || 'Test'} — {formatDateTime(slot.startsAt || slot.startTime)} · {slot.location || 'DVLD Center'} ({left} left)
                                </option>
                              );
                            })}
                          </select>
                          {!slotMeta.selfBookingAllowed && (
                            <div className="form-text text-warning">
                              Self-booking is currently restricted by DVLD scheduling rules.
                            </div>
                          )}
                          {slots.length === 0 && (
                            <div className="form-text text-muted">
                              No upcoming citizen-bookable slots are open yet. Staff officers publish new slots in the Operations Center.
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                  <button
                    type="submit"
                    className="btn btn-licentra-primary"
                    disabled={busy || applications.length === 0 || slots.length === 0 || !selectedAppId || !selectedSlotId}
                  >
                    {busy ? 'Booking...' : 'Book Test Appointment'}
                  </button>
                </form>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-surface-card">
                <h5 className="fw-bold text-navy mb-3">My Test Appointments</h5>
                {appointments.length === 0 ? (
                  <p className="text-muted small mb-0">No driving test appointments booked yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle small mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Test</th>
                          <th>Date &amp; Time</th>
                          <th>Status</th>
                          <th className="text-end">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map((appt) => {
                          const apptId = appt.id || appt._id;
                          return (
                            <tr key={apptId}>
                              <td className="fw-semibold">
                                {getLocalized(appt.testType?.title || appt.testType?.name) || formatStatusLabel(appt.testTypeCode)}
                              </td>
                              <td>{formatDateTime(appt.scheduledAt || appt.slot?.startsAt || appt.slot?.startTime)}</td>
                              <td>
                                <span className={`badge ${getStatusBadgeClass(appt.status)}`}>
                                  {formatStatusLabel(appt.status)}
                                </span>
                              </td>
                              <td className="text-end">
                                {['booked', 'scheduled'].includes(appt.status) && (
                                  <div className="d-inline-flex gap-1">
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-primary"
                                      disabled={busy}
                                      onClick={() => {
                                        setRescheduleTarget(appt);
                                        setRescheduleSlotId('');
                                      }}
                                    >
                                      Reschedule
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger"
                                      disabled={busy}
                                      onClick={() => handleCancelAppointment(apptId)}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                )}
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
          </div>
        )}
      </div>

      {/* Reschedule Appointment Modal */}
      {rescheduleTarget && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.58)', zIndex: 1060 }}
          onClick={() => setRescheduleTarget(null)}
        >
          <div className="modal-dialog modal-dialog-centered licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 bg-surface-card">
              <div className="modal-header border-bottom px-4 py-3">
                <h5 className="fw-bold text-navy mb-0">Reschedule Test Appointment</h5>
                <button type="button" className="btn-close" onClick={() => setRescheduleTarget(null)} aria-label="Close" />
              </div>
              <form onSubmit={handleReschedule}>
                <div className="modal-body p-4">
                  <label className="form-label small fw-semibold text-navy">Select New Available Slot</label>
                  <select
                    className="form-select"
                    value={rescheduleSlotId}
                    onChange={(e) => setRescheduleSlotId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose a new time slot --</option>
                    {slots.map((s) => {
                      const sId = s.id || s._id;
                      return (
                        <option key={sId} value={sId}>
                          {getLocalized(s.testType?.title || s.testType?.name) || 'Test'} — {formatDateTime(s.startsAt || s.startTime)}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="modal-footer border-top px-4 py-3">
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setRescheduleTarget(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-licentra-primary btn-sm px-4" disabled={busy}>
                    {busy ? 'Rescheduling...' : 'Confirm Reschedule'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
