import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { adminService } from '../../services/adminService.js';
import { showToast } from '../../components/common/Toast.jsx';
import { TableSkeleton } from '../../components/common/Skeletons.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import {
  formatDate,
  formatPersonName,
  formatStatusLabel,
  getLocalized,
  getStatusBadgeClass,
} from '../../utils/formatters.js';

export default function AdminPeopleApplications({ defaultTab = 'apps' }) {
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState(defaultTab);
  const [applications, setApplications] = useState([]);
  const [people, setPeople] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [appsRes, peopleRes] = await Promise.allSettled([
        hasPermission('applications.view')
          ? adminService.getApplications({
              limit: 50,
              ...(statusFilter ? { status: statusFilter } : {}),
            })
          : Promise.resolve({ items: [] }),
        hasPermission('people.view')
          ? adminService.getPeople({ limit: 50 })
          : Promise.resolve({ items: [] }),
      ]);
      if (appsRes.status === 'fulfilled') setApplications(appsRes.value.items || []);
      if (peopleRes.status === 'fulfilled') setPeople(peopleRes.value.items || []);
    } catch (err) {
      showToast(err.message || 'Failed to load records.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [hasPermission, statusFilter]);

  useEffect(() => {
    loadData();
    const onRefresh = () => loadData();
    window.addEventListener('licentra:admin-refresh', onRefresh);
    return () => window.removeEventListener('licentra:admin-refresh', onRefresh);
  }, [loadData]);

  const handleVerifyIdentity = async (personId) => {
    setBusyId(personId);
    try {
      await adminService.verifyPersonIdentity(personId, 'Verified by DVLD officer');
      showToast('Citizen identity verified successfully.', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Identity verification failed.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const filteredApps = applications.filter((a) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(a.applicationNumber || '').toLowerCase().includes(q) ||
      formatPersonName(a.applicant || a.person).toLowerCase().includes(q) ||
      String(a.applicant?.nationalId || a.person?.nationalId || '').includes(q)
    );
  });

  const filteredPeople = people.filter((p) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      formatPersonName(p).toLowerCase().includes(q) ||
      String(p.nationalId || '').includes(q) ||
      String(p.email || '').toLowerCase().includes(q)
    );
  });

  return (
    <main className="dashboard-content">
      <div className="dashboard-page-hero mb-4">
        <div className="hero-inner-content">
          <div className="section-tag text-red">— PEOPLE &amp; APPLICATIONS —</div>
          <h1 className="fw-bold">
            Manage Applications &amp; <span className="text-red">Citizens Registry</span>
          </h1>
          <p className="text-secondary mb-0">
            Review submitted applications, verify citizen National IDs, and manage licensing
            workflows.
          </p>
        </div>
        <div className="hero-badges">
          <div><i className="bi bi-file-earmark-check text-red" /> {applications.length} Applications</div>
          <div><i className="bi bi-people-fill text-red" /> {people.length} People</div>
        </div>
      </div>

      {/* Tab Switcher + Search */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="admin-tab-switcher">
          <button
            type="button"
            className={`admin-tab-btn ${tab === 'apps' ? 'active' : ''}`}
            onClick={() => setTab('apps')}
          >
            <i className="bi bi-file-earmark-text me-2" />
            Applications
            <span className="badge bg-danger text-white ms-2 rounded-pill">{applications.length}</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${tab === 'people' ? 'active' : ''}`}
            onClick={() => setTab('people')}
          >
            <i className="bi bi-people-fill me-2" />
            People Registry
            <span className="badge bg-secondary text-white ms-2 rounded-pill">{people.length}</span>
          </button>
        </div>

        <div className="d-flex gap-2">
          <input
            type="search"
            className="form-control form-control-sm"
            placeholder="Search by name, NID, or app #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ minWidth: '240px' }}
          />
          {tab === 'apps' && (
            <select
              className="form-select form-select-sm"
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
          )}
        </div>
      </div>

      <div className="dashboard-table-card">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : tab === 'apps' ? (
          filteredApps.length === 0 ? (
            <EmptyState
              icon="bi-file-earmark-text"
              title="No Matching Applications"
              description="Try clearing your search term or selecting a different status filter."
            />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 licentra-data-table small">
                <thead className="table-light">
                  <tr>
                    <th>App #</th>
                    <th>Applicant</th>
                    <th>National ID</th>
                    <th>Service</th>
                    <th>Class</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApps.map((app) => {
                    const appId = app.id || app._id;
                    return (
                      <tr key={appId}>
                        <td className="fw-bold text-navy">
                          {app.applicationNumber || String(appId).slice(-6)}
                        </td>
                        <td>{formatPersonName(app.applicant || app.person)}</td>
                        <td>{app.applicant?.nationalId || app.person?.nationalId || '—'}</td>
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
                            className="btn btn-sm btn-licentra-primary"
                            onClick={() => window.LicentraDashboard?.openAppDrawer?.(appId)}
                          >
                            <i className="bi bi-eye me-1" /> Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : filteredPeople.length === 0 ? (
          <p className="text-muted small mb-0">No citizens/people records found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 licentra-data-table small">
              <thead className="table-light">
                <tr>
                  <th>Full Name</th>
                  <th>National ID</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Identity Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPeople.map((p) => {
                  const pId = p.id || p._id;
                  const idStatus = p.identityVerification?.status || p.identityVerificationStatus || 'unverified';
                  return (
                    <tr key={pId}>
                      <td className="fw-bold text-navy">{formatPersonName(p)}</td>
                      <td>{p.nationalId}</td>
                      <td>{p.phone || '—'}</td>
                      <td>{p.email || '—'}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(idStatus)}`}>
                          {formatStatusLabel(idStatus)}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => setSelectedPerson(p)}
                          >
                            View
                          </button>
                          {idStatus !== 'verified' &&
                            hasPermission('people.update_identity') && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-success"
                                disabled={busyId === pId}
                                onClick={() => handleVerifyIdentity(pId)}
                              >
                                Verify ID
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

      {/* Citizen Profile Modal */}
      {selectedPerson && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(10, 25, 47, 0.58)', zIndex: 1060 }}
          onClick={() => setSelectedPerson(null)}
        >
          <div className="modal-dialog modal-dialog-centered licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 bg-surface-card">
              <div className="modal-header border-bottom px-4 py-3">
                <div>
                  <h5 className="fw-bold text-navy mb-0">{formatPersonName(selectedPerson)}</h5>
                  <small className="text-muted">National ID: {selectedPerson.nationalId}</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setSelectedPerson(null)} aria-label="Close" />
              </div>
              <div className="modal-body p-4 small d-flex flex-column gap-2">
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Gender</span>
                  <span className="fw-semibold">{formatStatusLabel(selectedPerson.gender)}</span>
                </div>
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Date of Birth</span>
                  <span className="fw-semibold">{formatDate(selectedPerson.dateOfBirth)}</span>
                </div>
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Phone</span>
                  <span className="fw-semibold">{selectedPerson.phone || '—'}</span>
                </div>
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Email</span>
                  <span className="fw-semibold">{selectedPerson.email || '—'}</span>
                </div>
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Address</span>
                  <span className="fw-semibold text-end">
                    {[selectedPerson.address?.city, selectedPerson.address?.line].filter(Boolean).join(' — ') || '—'}
                  </span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Identity Verification</span>
                  <span className={`badge ${getStatusBadgeClass(selectedPerson.identityVerification?.status || selectedPerson.identityVerificationStatus || 'unverified')}`}>
                    {formatStatusLabel(selectedPerson.identityVerification?.status || selectedPerson.identityVerificationStatus || 'unverified')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
