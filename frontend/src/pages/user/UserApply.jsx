import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { publicService } from '../../services/publicService.js';
import { citizenService } from '../../services/citizenService.js';
import { showToast } from '../../components/common/Toast.jsx';
import {
  formatEgpFromPiasters,
  formatStatusLabel,
  getClassImage,
  getLocalized,
  getStatusBadgeClass,
} from '../../utils/formatters.js';

const STEPS = [
  { id: 1, label: 'Service & Class' },
  { id: 2, label: 'Eligibility Check' },
  { id: 3, label: 'Documents' },
  { id: 4, label: 'Review & Submit' },
  { id: 5, label: 'EGP Payment' },
];

/**
 * Canonical backend DOCUMENT_TYPES metadata (matches backend/src/config/constants.js).
 */
const DOCUMENT_CATALOG = {
  national_id_copy: {
    label: 'National ID Copy',
    description: 'Clear scan or photo of your valid 14-digit Egyptian National ID card.',
    formats: 'JPG, PNG, or PDF • Max 5 MB',
    icon: 'bi-person-vcard',
  },
  training_certificate: {
    label: 'Driving School Training Certificate',
    description: 'Official training completion certificate from an accredited driving school.',
    formats: 'JPG, PNG, or PDF • Max 5 MB',
    icon: 'bi-award',
  },
  medical_report: {
    label: 'Medical & Vision Fitness Report',
    description: 'Authorized medical examination confirming vision and physical fitness to drive.',
    formats: 'JPG, PNG, or PDF • Max 5 MB',
    icon: 'bi-heart-pulse',
  },
  damaged_license_photo: {
    label: 'Damaged License Photo',
    description: 'Clear photograph showing the damaged license card for replacement verification.',
    formats: 'JPG, PNG, or PDF • Max 5 MB',
    icon: 'bi-card-image',
  },
  police_report: {
    label: 'Official Police Loss Report',
    description: 'Stamped police report documenting the loss of your driving license.',
    formats: 'JPG, PNG, or PDF • Max 5 MB',
    icon: 'bi-shield-exclamation',
  },
};

const VALID_DOCUMENT_TYPES = Object.keys(DOCUMENT_CATALOG);
const MAX_DOC_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf'];

function validateUploadFile(file) {
  if (!file) return 'Please choose a file to upload.';
  const lower = (file.name || '').toLowerCase();
  const extOk = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  const mimeOk = !file.type || ALLOWED_MIME_TYPES.includes(file.type);
  if (!extOk || !mimeOk) {
    return 'Unsupported file format. Please upload a JPG, PNG, or PDF file.';
  }
  if (file.size > MAX_DOC_BYTES) {
    return 'File exceeds the 5 MB maximum size limit.';
  }
  return null;
}

export default function UserApply() {
  const { user, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [classes, setClasses] = useState([]);
  const [myLicenses, setMyLicenses] = useState([]);
  const [myDetentions, setMyDetentions] = useState([]);
  const [myDocs, setMyDocs] = useState([]);
  const [catalogError, setCatalogError] = useState('');
  const [citizenDataLoading, setCitizenDataLoading] = useState(false);

  const [selectedServiceCode, setSelectedServiceCode] = useState(
    searchParams.get('service') || 'NEW_LOCAL_LICENSE'
  );
  const [selectedClassId, setSelectedClassId] = useState(searchParams.get('class') || '');
  const [sourceLicenseId, setSourceLicenseId] = useState('');
  const [detentionId, setDetentionId] = useState('');
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [notes, setNotes] = useState('');

  // Per-document-type upload state: { [type]: { status: 'idle'|'uploading'|'success'|'error', progress: number, error?: string, lastFile?: File } }
  const [uploadStates, setUploadStates] = useState({});
  const [extraDocType, setExtraDocType] = useState('national_id_copy');
  const [docValidationAttempted, setDocValidationAttempted] = useState(false);

  const [eligibility, setEligibility] = useState(null);
  const [createdApp, setCreatedApp] = useState(null);
  const [pendingPayment, setPendingPayment] = useState(null);
  const [paymentResult, setPaymentResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setCatalogError('');
    Promise.all([publicService.getServices(), publicService.getLicenseClasses()])
      .then(([svc, cls]) => {
        if (!mounted) return;
        const enabledServices = (svc || []).filter((s) => s.code !== 'RETAKE_TEST');
        setServices(enabledServices);
        setClasses(cls || []);
        if (enabledServices.length > 0) {
          setSelectedServiceCode((prev) =>
            enabledServices.some((s) => s.code === prev) ? prev : enabledServices[0].code
          );
        }
        if (cls.length > 0) {
          setSelectedClassId((prev) => {
            if (prev && cls.some((c) => (c.id || c._id) === prev || String(c.code) === String(prev))) {
              const matched = cls.find((c) => (c.id || c._id) === prev || String(c.code) === String(prev));
              return matched.id || matched._id;
            }
            const defaultCls = cls.find((c) => c.code === 3 || c.code === 'CLASS_3') || cls[0];
            return defaultCls.id || defaultCls._id;
          });
        }
      })
      .catch((err) => {
        if (mounted) setCatalogError(err.message || 'Unable to load DVLD services catalog.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user || isAdmin) return;
    let mounted = true;
    setCitizenDataLoading(true);
    Promise.allSettled([
      citizenService.getLicenses({ limit: 50 }),
      citizenService.getDetentions({ limit: 50 }),
      citizenService.getDocuments(),
    ])
      .then(([licRes, detRes, docRes]) => {
        if (!mounted) return;
        if (licRes.status === 'fulfilled') setMyLicenses(licRes.value.items || []);
        if (detRes.status === 'fulfilled') setMyDetentions(detRes.value.items || []);
        if (docRes.status === 'fulfilled') setMyDocs(docRes.value || []);
      })
      .finally(() => {
        if (mounted) setCitizenDataLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [user, isAdmin]);

  const currentService = useMemo(
    () => services.find((s) => s.code === selectedServiceCode) || services[0] || null,
    [services, selectedServiceCode]
  );

  const currentClass = useMemo(
    () =>
      classes.find(
        (c) => (c.id || c._id) === selectedClassId || String(c.code) === String(selectedClassId)
      ) || null,
    [classes, selectedClassId]
  );

  const requiredDocTypes = useMemo(
    () => (currentService?.requiredDocuments || []).filter((t) => VALID_DOCUMENT_TYPES.includes(t)),
    [currentService]
  );

  // Valid (non-rejected) citizen documents
  const validMyDocs = useMemo(
    () => myDocs.filter((d) => d.status !== 'rejected'),
    [myDocs]
  );

  // Auto-attach the latest valid existing document for each required document type
  useEffect(() => {
    if (requiredDocTypes.length === 0 || validMyDocs.length === 0) return;
    setSelectedDocIds((prev) => {
      const next = new Set(prev.filter((id) => validMyDocs.some((d) => (d.id || d._id) === id)));
      for (const reqType of requiredDocTypes) {
        const alreadyHasType = [...next].some((id) => {
          const doc = validMyDocs.find((d) => (d.id || d._id) === id);
          return doc?.type === reqType;
        });
        if (!alreadyHasType) {
          const match = validMyDocs.find((d) => d.type === reqType);
          if (match) next.add(match.id || match._id);
        }
      }
      return [...next];
    });
  }, [requiredDocTypes, validMyDocs]);

  // Keep selectedDocIds strictly free of deleted or rejected documents
  const attachedDocs = useMemo(
    () => validMyDocs.filter((d) => selectedDocIds.includes(d.id || d._id)),
    [validMyDocs, selectedDocIds]
  );

  const missingRequiredDocTypes = useMemo(() => {
    const attachedTypes = new Set(attachedDocs.map((d) => d.type));
    return requiredDocTypes.filter((reqType) => !attachedTypes.has(reqType));
  }, [requiredDocTypes, attachedDocs]);

  const needsClass = selectedServiceCode === 'NEW_LOCAL_LICENSE';
  const needsSourceLicense = [
    'RENEW_LICENSE',
    'REPLACE_LOST_LICENSE',
    'REPLACE_DAMAGED_LICENSE',
    'NEW_INTERNATIONAL_LICENSE',
  ].includes(selectedServiceCode);
  const needsDetention = selectedServiceCode === 'RELEASE_DETAINED_LICENSE';

  const handleSelectService = (code) => {
    setSelectedServiceCode(code);
    setSourceLicenseId('');
    setDetentionId('');
    setEligibility(null);
    setDocValidationAttempted(false);
  };

  const buildPayload = () => {
    const payload = { type: selectedServiceCode };
    const clsId = currentClass?.id || currentClass?._id;
    if (needsClass && clsId) payload.licenseClassId = clsId;
    if (needsSourceLicense && sourceLicenseId) payload.sourceLicenseId = sourceLicenseId;
    if (needsDetention && detentionId) payload.detentionId = detentionId;
    const validIds = attachedDocs.map((d) => d.id || d._id);
    if (validIds.length > 0) payload.documentIds = validIds;
    if (notes.trim()) payload.notes = notes.trim();
    return payload;
  };

  const handleCheckEligibility = async () => {
    if (!user) {
      showToast('Please sign in as a citizen to check eligibility and submit an application.', 'warning');
      navigate(`/login?redirect=${encodeURIComponent('/apply')}`);
      return;
    }
    if (needsClass && !currentClass) {
      showToast('Please select a license class to continue.', 'warning');
      return;
    }
    if (needsSourceLicense && !sourceLicenseId) {
      showToast('Please select an existing issued license for this service.', 'warning');
      return;
    }
    if (needsDetention && !detentionId) {
      showToast('Please select an active detention record to release.', 'warning');
      return;
    }
    setBusy(true);
    try {
      const res = await citizenService.checkEligibility(buildPayload());
      setEligibility(res);
      setStep(2);
    } catch (err) {
      showToast(err.message || 'Eligibility check failed.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  const uploadFileForType = async (type, file) => {
    const validationErr = validateUploadFile(file);
    if (validationErr) {
      setUploadStates((prev) => ({
        ...prev,
        [type]: { status: 'error', progress: 0, error: validationErr, lastFile: file },
      }));
      showToast(validationErr, 'warning');
      return;
    }

    setUploadStates((prev) => ({
      ...prev,
      [type]: { status: 'uploading', progress: 35, error: '', lastFile: file },
    }));

    try {
      const uploaded = await citizenService.uploadDocument({ type, file });
      setUploadStates((prev) => ({
        ...prev,
        [type]: { status: 'uploading', progress: 85, error: '', lastFile: file },
      }));

      const updatedDocs = await citizenService.getDocuments();
      setMyDocs(updatedDocs || []);
      const uploadedId = uploaded?.id || uploaded?._id;
      if (uploadedId) {
        setSelectedDocIds((prev) => {
          // Replace any previously selected doc of the same required type so latest file is attached
          const withoutOldSameType = prev.filter((id) => {
            const existing = (updatedDocs || []).find((d) => (d.id || d._id) === id);
            return !existing || existing.type !== type;
          });
          return [...withoutOldSameType, uploadedId];
        });
      }

      setUploadStates((prev) => ({
        ...prev,
        [type]: { status: 'success', progress: 100, error: '', lastFile: null },
      }));
      showToast(`${DOCUMENT_CATALOG[type]?.label || formatStatusLabel(type)} uploaded and attached.`, 'success');
    } catch (err) {
      const msg = err.message || 'Document upload failed. Please try again.';
      setUploadStates((prev) => ({
        ...prev,
        [type]: { status: 'error', progress: 0, error: msg, lastFile: file },
      }));
      showToast(msg, 'danger');
    }
  };

  const handleRemoveAttachedDoc = async (doc, deleteFromServer = false) => {
    const docId = doc.id || doc._id;
    setSelectedDocIds((prev) => prev.filter((id) => id !== docId));
    if (deleteFromServer && doc.status === 'pending_review') {
      try {
        await citizenService.deleteDocument(docId);
        const updatedDocs = await citizenService.getDocuments();
        setMyDocs(updatedDocs || []);
        showToast('Pending document removed.', 'info');
      } catch (err) {
        showToast(err.message || 'Detached from application (could not delete on server).', 'warning');
      }
    } else {
      showToast('Document detached from this application.', 'info');
    }
  };

  const handleContinueToReview = () => {
    setDocValidationAttempted(true);
    if (missingRequiredDocTypes.length > 0) {
      const names = missingRequiredDocTypes
        .map((t) => DOCUMENT_CATALOG[t]?.label || formatStatusLabel(t))
        .join(', ');
      showToast(`Please upload and attach all required documents: ${names}.`, 'warning');
      return;
    }
    setStep(4);
  };

  const handleSubmitApplication = async () => {
    if (missingRequiredDocTypes.length > 0) {
      setDocValidationAttempted(true);
      setStep(3);
      showToast('Please attach all required supporting documents before submitting.', 'warning');
      return;
    }
    setBusy(true);
    try {
      const resData = await citizenService.submitApplication(buildPayload());
      setCreatedApp(resData?.application || resData);
      if (resData?.payment) {
        setPendingPayment(resData.payment);
      }
      showToast('Application submitted successfully! Proceed to EGP payment.', 'success');
      setStep(5);
    } catch (err) {
      if (err.code === 'DOCUMENTS_MISSING' || err.status === 422) {
        setDocValidationAttempted(true);
        if (err.code === 'DOCUMENTS_MISSING') {
          setStep(3);
        }
      }
      showToast(err.message || 'Failed to submit application.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleSimulatePayment = async (outcome = 'paid') => {
    const createdId = createdApp?.id || createdApp?._id;
    if (!createdId) return;
    setBusy(true);
    try {
      let payObj = pendingPayment;
      if (!payObj || payObj.status !== 'pending') {
        payObj = await citizenService.initiatePayment({
          applicationId: createdId,
          purpose: 'application_fee',
        });
        setPendingPayment(payObj);
      }
      const completed = await citizenService.simulatePayment(payObj.id || payObj._id, outcome);
      const finalPayment = completed?.payment || completed;
      setPaymentResult(finalPayment);
      setPendingPayment(finalPayment);
      if (outcome === 'paid') {
        showToast('Simulated EGP payment confirmed by backend!', 'success');
      } else {
        showToast('Simulated payment marked as FAILED. Application remains unpaid.', 'warning');
      }
    } catch (err) {
      showToast(err.message || 'Payment could not be completed.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  const reviewFeePiasters =
    eligibility?.estimatedFees?.totalDueAtSubmissionPiasters ??
    currentService?.feePiasters ??
    currentService?.feesPiasters ??
    0;

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/road_driving_scene.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">CITIZEN APPLICATION WIZARD</div>
          <h1 className="hero-title mb-2">
            Submit a New <span className="text-red">Application</span>
          </h1>
          <p className="hero-subtitle mb-3">
            Choose your official DVLD service, verify live eligibility, upload required supporting
            documents, and settle official EGP fees.
          </p>
        </div>
      </header>

      <section className="py-5">
        <div className="container">
          {!user && (
            <div className="alert alert-info d-flex flex-wrap justify-content-between align-items-center rounded-4 mb-4">
              <span>
                <i className="bi bi-info-circle-fill me-2" />
                Sign in with your Citizen account to run live eligibility checks and submit applications.
              </span>
              <Link to="/login?redirect=/apply" className="btn btn-sm btn-licentra-primary mt-2 mt-sm-0">
                Sign In Now
              </Link>
            </div>
          )}

          {catalogError && (
            <div className="alert alert-danger rounded-4 mb-4">
              <i className="bi bi-exclamation-octagon-fill me-2" />
              {catalogError}
            </div>
          )}

          <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-surface-card">
            {/* Stepper */}
            <div className="stepper-nav d-none d-md-flex mb-5">
              {STEPS.map((s) => (
                <div
                  key={s.id}
                  className={`stepper-item ${step === s.id ? 'active' : step > s.id ? 'completed' : ''}`}
                >
                  <div className="stepper-bubble">{step > s.id ? <i className="bi bi-check-lg" /> : s.id}</div>
                  <div className="stepper-label">{s.label}</div>
                </div>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-danger" />
                <p className="small text-muted mt-2 mb-0">Loading official DVLD services &amp; license classes...</p>
              </div>
            ) : step === 1 ? (
              <div className="licentra-step-enter">
                <h4 className="fw-bold text-navy mb-3">1. Select Official DVLD Service</h4>
                <div className="row g-3 mb-4">
                  {services.map((svc) => (
                    <div className="col-md-6 col-lg-4" key={svc.id || svc._id || svc.code}>
                      <button
                        type="button"
                        onClick={() => handleSelectService(svc.code)}
                        className={`w-100 text-start p-3 rounded-4 border bg-surface h-100 licentra-interactive-tile ${
                          selectedServiceCode === svc.code ? 'border-danger bg-danger-subtle' : ''
                        }`}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1 gap-2">
                          <span className="fw-bold text-navy small">{getLocalized(svc.title || svc.name)}</span>
                          <span className="badge bg-danger-subtle text-danger licentra-tabular">
                            {formatEgpFromPiasters(svc.feePiasters ?? svc.feesPiasters)}
                          </span>
                        </div>
                        <div className="small text-muted">{getLocalized(svc.description)}</div>
                      </button>
                    </div>
                  ))}
                </div>

                {needsClass && (
                  <>
                    <h5 className="fw-bold text-navy mb-3">2. Select License Class</h5>
                    <div className="row g-3 mb-4">
                      {classes.map((cls, idx) => {
                        const clsId = cls.id || cls._id;
                        return (
                          <div className="col-sm-6 col-md-4 col-lg-3" key={clsId || cls.code}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedClassId(clsId);
                                setEligibility(null);
                              }}
                              className={`w-100 text-center p-3 rounded-4 border bg-surface h-100 licentra-interactive-tile ${
                                selectedClassId === clsId ? 'border-danger bg-danger-subtle' : ''
                              }`}
                            >
                              <img
                                src={getClassImage(cls.code ?? idx + 1)}
                                alt={getLocalized(cls.name)}
                                className="img-fluid mb-2"
                                style={{ height: '64px', objectFit: 'contain' }}
                              />
                              <div className="fw-bold text-navy small">{getLocalized(cls.name)}</div>
                              <div className="small text-muted">Min Age: {cls.minimumAge} yrs</div>
                              <div className="small fw-semibold text-red licentra-tabular">
                                {formatEgpFromPiasters(cls.feePiasters ?? cls.feesPiasters)}
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {needsSourceLicense && (
                  <div className="mb-4 p-3 rounded-4 bg-surface-alt border">
                    <label htmlFor="source-license-select" className="form-label fw-bold text-navy">
                      Select Existing Issued License *
                    </label>
                    {citizenDataLoading ? (
                      <div className="small text-muted">Loading your issued licenses...</div>
                    ) : myLicenses.length === 0 ? (
                      <div className="alert alert-warning mb-0 small rounded-3">
                        <i className="bi bi-info-circle me-2" />
                        No issued driving licenses found on your account. This service requires an existing issued license.
                      </div>
                    ) : (
                      <select
                        id="source-license-select"
                        className="form-select"
                        value={sourceLicenseId}
                        onChange={(e) => setSourceLicenseId(e.target.value)}
                      >
                        <option value="">-- Choose one of your issued licenses --</option>
                        {myLicenses.map((lic) => {
                          const licId = lic.id || lic._id;
                          return (
                            <option key={licId} value={licId}>
                              #{lic.licenseNumber} — {getLocalized(lic.licenseClass?.name)} (
                              {formatStatusLabel(lic.derivedStatus || lic.status)})
                            </option>
                          );
                        })}
                      </select>
                    )}
                  </div>
                )}

                {needsDetention && (
                  <div className="mb-4 p-3 rounded-4 bg-surface-alt border">
                    <label htmlFor="detention-select" className="form-label fw-bold text-navy">
                      Select Active Detention Record *
                    </label>
                    {citizenDataLoading ? (
                      <div className="small text-muted">Loading your detention records...</div>
                    ) : myDetentions.length === 0 ? (
                      <div className="alert alert-info mb-0 small rounded-3">
                        <i className="bi bi-check-circle me-2" />
                        You have no active detained licenses requiring release.
                      </div>
                    ) : (
                      <select
                        id="detention-select"
                        className="form-select"
                        value={detentionId}
                        onChange={(e) => setDetentionId(e.target.value)}
                      >
                        <option value="">-- Choose detained license record --</option>
                        {myDetentions.map((d) => {
                          const detId = d.id || d._id;
                          return (
                            <option key={detId} value={detId}>
                              Detention #{d.detentionNumber || String(detId).slice(-6)} — Fine{' '}
                              {formatEgpFromPiasters(d.finePiasters)} (
                              {formatStatusLabel(d.isReleased ? 'released' : d.status || 'detained')})
                            </option>
                          );
                        })}
                      </select>
                    )}
                  </div>
                )}

                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    className="btn btn-licentra-primary px-4"
                    disabled={
                      busy ||
                      (needsSourceLicense && !sourceLicenseId) ||
                      (needsDetention && !detentionId)
                    }
                    onClick={handleCheckEligibility}
                  >
                    {busy ? 'Checking Eligibility...' : 'Check Eligibility & Continue'}{' '}
                    <i className="bi bi-arrow-right ms-1" />
                  </button>
                </div>
              </div>
            ) : step === 2 ? (
              <div className="licentra-step-enter">
                <h4 className="fw-bold text-navy mb-3">2. Live DVLD Eligibility Result</h4>
                {eligibility?.eligible ? (
                  <div className="alert alert-success rounded-4">
                    <i className="bi bi-check-circle-fill me-2" />
                    <strong>Eligible!</strong> You meet all DVLD rules for{' '}
                    <strong>{getLocalized(currentService?.title || currentService?.name)}</strong>.
                  </div>
                ) : (
                  <div className="alert alert-danger rounded-4">
                    <i className="bi bi-x-circle-fill me-2" />
                    <strong>Not Currently Eligible:</strong>
                    <ul className="mb-0 mt-2">
                      {(eligibility?.reasons || eligibility?.blockingReasons || ['Eligibility requirements not met']).map(
                        (r, i) => (
                          <li key={i}>{typeof r === 'string' ? r : r.message || r.code}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}
                {(eligibility?.estimatedFees || eligibility?.feeBreakdown || currentService) && (
                  <div className="p-3 rounded-4 bg-surface-alt border mb-4 small">
                    <div className="fw-bold text-navy mb-2">Server-Computed EGP Fees</div>
                    <div className="d-flex justify-content-between py-1">
                      <span className="text-muted">Due at Submission</span>
                      <strong className="text-red licentra-tabular">
                        {formatEgpFromPiasters(reviewFeePiasters)}
                      </strong>
                    </div>
                  </div>
                )}
                <div className="d-flex justify-content-between mt-4">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setStep(1)}>
                    &larr; Back
                  </button>
                  <button
                    type="button"
                    className="btn btn-licentra-primary px-4"
                    disabled={!eligibility?.eligible}
                    onClick={() => setStep(3)}
                  >
                    Continue to Documents &rarr;
                  </button>
                </div>
              </div>
            ) : step === 3 ? (
              <div className="licentra-step-enter">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                  <div>
                    <h4 className="fw-bold text-navy mb-1">3. Supporting Documents &amp; Verification</h4>
                    <p className="small text-muted mb-0">
                      Upload and attach all required documents for{' '}
                      <strong>{getLocalized(currentService?.title || currentService?.name)}</strong>.
                      Existing valid documents on your account are automatically matched.
                    </p>
                  </div>
                  <span
                    className={`badge rounded-pill px-3 py-2 ${
                      missingRequiredDocTypes.length === 0
                        ? 'bg-success-subtle text-success'
                        : 'bg-warning-subtle text-warning'
                    }`}
                  >
                    {requiredDocTypes.length - missingRequiredDocTypes.length} / {requiredDocTypes.length} Required Attached
                  </span>
                </div>

                {docValidationAttempted && missingRequiredDocTypes.length > 0 && (
                  <div className="alert alert-danger rounded-4 small mb-4" role="alert">
                    <i className="bi bi-exclamation-triangle-fill me-2" />
                    <strong>Required supporting documents are missing:</strong>{' '}
                    {missingRequiredDocTypes
                      .map((t) => DOCUMENT_CATALOG[t]?.label || formatStatusLabel(t))
                      .join(', ')}
                    . Please upload each missing document below before proceeding.
                  </div>
                )}

                {/* Per-Requirement Document Cards */}
                {requiredDocTypes.length > 0 ? (
                  <div className="d-flex flex-column gap-3 mb-4">
                    {requiredDocTypes.map((reqType) => {
                      const meta = DOCUMENT_CATALOG[reqType] || {
                        label: formatStatusLabel(reqType),
                        description: 'Official supporting document required by DVLD.',
                        formats: 'JPG, PNG, or PDF • Max 5 MB',
                        icon: 'bi-file-earmark-text',
                      };
                      const attachedDoc = attachedDocs.find((d) => d.type === reqType);
                      const availableUnattached = validMyDocs.filter(
                        (d) => d.type === reqType && (d.id || d._id) !== (attachedDoc?.id || attachedDoc?._id)
                      );
                      const upState = uploadStates[reqType] || { status: 'idle', progress: 0, error: '' };
                      const isMissingError = docValidationAttempted && !attachedDoc;

                      return (
                        <div
                          key={reqType}
                          className={`p-3 p-md-4 rounded-4 border bg-surface transition-all ${
                            attachedDoc
                              ? 'border-success border-opacity-50'
                              : isMissingError
                                ? 'border-danger bg-danger-subtle bg-opacity-10'
                                : ''
                          }`}
                        >
                          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                            <div className="d-flex gap-3">
                              <div
                                className={`rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 ${
                                  attachedDoc ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'
                                }`}
                                style={{ width: '44px', height: '44px' }}
                              >
                                <i className={`bi ${attachedDoc ? 'bi-check-lg' : meta.icon} fs-5`} />
                              </div>
                              <div>
                                <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                                  <span className="fw-bold text-navy">{meta.label}</span>
                                  <span
                                    className={`badge rounded-pill ${
                                      attachedDoc
                                        ? 'bg-success-subtle text-success'
                                        : 'bg-warning-subtle text-warning'
                                    }`}
                                  >
                                    {attachedDoc ? 'Attached & Ready' : 'Required — Missing'}
                                  </span>
                                </div>
                                <p className="small text-muted mb-1">{meta.description}</p>
                                <div className="small text-muted">
                                  <i className="bi bi-file-earmark-check me-1" />
                                  Accepted: <strong>{meta.formats}</strong>
                                </div>
                              </div>
                            </div>

                            <div className="d-flex flex-wrap align-items-center gap-2">
                              <label
                                className={`btn btn-sm ${
                                  attachedDoc ? 'btn-outline-secondary' : 'btn-licentra-primary'
                                } mb-0`}
                              >
                                <i className={`bi ${attachedDoc ? 'bi-arrow-repeat' : 'bi-cloud-upload'} me-1`} />
                                {upState.status === 'uploading'
                                  ? 'Uploading...'
                                  : attachedDoc
                                    ? 'Replace File'
                                    : 'Upload Document'}
                                <input
                                  type="file"
                                  className="d-none"
                                  accept=".jpg,.jpeg,.png,.pdf"
                                  disabled={upState.status === 'uploading'}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) uploadFileForType(reqType, f);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {attachedDoc && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => handleRemoveAttachedDoc(attachedDoc, false)}
                                >
                                  <i className="bi bi-x-lg me-1" /> Remove
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Upload Progress */}
                          {upState.status === 'uploading' && (
                            <div className="mt-3">
                              <div className="progress" style={{ height: '6px' }}>
                                <div
                                  className="progress-bar progress-bar-striped progress-bar-animated bg-danger"
                                  style={{ width: `${upState.progress}%` }}
                                />
                              </div>
                              <div className="small text-muted mt-1">Uploading &amp; verifying file...</div>
                            </div>
                          )}

                          {/* Upload Error + Retry */}
                          {upState.status === 'error' && upState.error && (
                            <div className="alert alert-danger py-2 px-3 mt-3 mb-0 small d-flex flex-wrap justify-content-between align-items-center gap-2">
                              <span>
                                <i className="bi bi-x-circle me-1" />
                                {upState.error}
                              </span>
                              {upState.lastFile && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger"
                                  onClick={() => uploadFileForType(reqType, upState.lastFile)}
                                >
                                  Retry Upload
                                </button>
                              )}
                            </div>
                          )}

                          {/* Attached File Summary */}
                          {attachedDoc && (
                            <div className="mt-3 pt-2 border-top d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                              <div>
                                <i className="bi bi-paperclip text-success me-1" />
                                <strong className="text-navy">
                                  {attachedDoc.originalName || attachedDoc.fileName || `Document #${String(attachedDoc.id || attachedDoc._id).slice(-6)}`}
                                </strong>
                                <span className={`badge ms-2 ${getStatusBadgeClass(attachedDoc.status)}`}>
                                  {formatStatusLabel(attachedDoc.status)}
                                </span>
                              </div>
                              {attachedDoc.status === 'pending_review' && (
                                <button
                                  type="button"
                                  className="btn btn-link btn-sm text-danger p-0 text-decoration-none"
                                  onClick={() => handleRemoveAttachedDoc(attachedDoc, true)}
                                >
                                  Delete Pending File
                                </button>
                              )}
                            </div>
                          )}

                          {/* Previously Uploaded Match Selector */}
                          {!attachedDoc && availableUnattached.length > 0 && (
                            <div className="mt-3 pt-2 border-top d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                              <span className="text-muted">
                                You already have a valid <strong>{meta.label}</strong> on file:
                              </span>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-success"
                                onClick={() => {
                                  const matchId = availableUnattached[0].id || availableUnattached[0]._id;
                                  setSelectedDocIds((prev) => (prev.includes(matchId) ? prev : [...prev, matchId]));
                                }}
                              >
                                <i className="bi bi-link-45deg me-1" />
                                Attach Existing ({availableUnattached[0].originalName || 'Saved File'})
                              </button>
                            </div>
                          )}

                          {isMissingError && (
                            <div className="text-danger small fw-semibold mt-2">
                              <i className="bi bi-exclamation-circle me-1" />
                              This document is required by DVLD before you can submit your application.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="alert alert-success rounded-4 small mb-4">
                    <i className="bi bi-check-circle-fill me-2" />
                    No mandatory document uploads are required for this service. You may optionally attach supporting documents below.
                  </div>
                )}

                {/* Optional Additional Document Uploader */}
                <div className="p-3 rounded-4 bg-surface-alt border mb-4">
                  <div className="small fw-bold text-navy mb-2">
                    <i className="bi bi-folder-plus me-1 text-red" />
                    Upload Additional Supporting Document (Optional)
                  </div>
                  <div className="row g-3 align-items-end">
                    <div className="col-md-5">
                      <label htmlFor="extra-doc-type" className="form-label small fw-semibold">
                        Document Type
                      </label>
                      <select
                        id="extra-doc-type"
                        className="form-select"
                        value={extraDocType}
                        onChange={(e) => setExtraDocType(e.target.value)}
                      >
                        {VALID_DOCUMENT_TYPES.map((typeKey) => (
                          <option key={typeKey} value={typeKey}>
                            {DOCUMENT_CATALOG[typeKey].label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-7">
                      <label htmlFor="extra-doc-file" className="form-label small fw-semibold">
                        Upload File (JPG, PNG, PDF • Max 5 MB)
                      </label>
                      <input
                        id="extra-doc-file"
                        type="file"
                        className="form-control"
                        accept=".jpg,.jpeg,.png,.pdf"
                        disabled={uploadStates[extraDocType]?.status === 'uploading'}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadFileForType(extraDocType, f);
                          e.target.value = '';
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Full Citizen Document Vault Selection */}
                {myDocs.length > 0 && (
                  <div className="mb-4">
                    <div className="small fw-bold text-navy mb-2">
                      Your Uploaded Documents ({attachedDocs.length} attached to this application)
                    </div>
                    <div className="list-group rounded-3 overflow-hidden">
                      {myDocs.map((doc) => {
                        const docId = doc.id || doc._id;
                        const isRejected = doc.status === 'rejected';
                        const checked = !isRejected && selectedDocIds.includes(docId);
                        return (
                          <label
                            key={docId}
                            className={`list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 ${
                              isRejected ? 'bg-light text-muted' : ''
                            }`}
                          >
                            <div className="d-flex align-items-center gap-2">
                              <input
                                type="checkbox"
                                className="form-check-input"
                                checked={checked}
                                disabled={isRejected}
                                onChange={() =>
                                  setSelectedDocIds((prev) =>
                                    checked ? prev.filter((id) => id !== docId) : [...prev, docId]
                                  )
                                }
                              />
                              <span className="small fw-semibold">
                                {DOCUMENT_CATALOG[doc.type]?.label || formatStatusLabel(doc.type)}
                              </span>
                              <span className="small text-muted">
                                ({doc.originalName || String(docId).slice(-6)})
                              </span>
                            </div>
                            <span className={`badge ${getStatusBadgeClass(doc.status)}`}>
                              {isRejected ? 'Rejected — Upload Replacement' : formatStatusLabel(doc.status)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="d-flex justify-content-between">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setStep(2)}>
                    &larr; Back
                  </button>
                  <button
                    type="button"
                    className="btn btn-licentra-primary px-4"
                    onClick={handleContinueToReview}
                  >
                    Review Application &rarr;
                  </button>
                </div>
              </div>
            ) : step === 4 ? (
              <div className="licentra-step-enter">
                <h4 className="fw-bold text-navy mb-3">4. Review &amp; Submit Application</h4>
                <div className="p-4 rounded-4 bg-surface-alt border mb-4 small">
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted">Service</span>
                    <span className="fw-bold">{getLocalized(currentService?.title || currentService?.name)}</span>
                  </div>
                  {needsClass && currentClass && (
                    <div className="d-flex justify-content-between py-2 border-bottom">
                      <span className="text-muted">License Class</span>
                      <span className="fw-bold">{getLocalized(currentClass.name)}</span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted">Attached Documents</span>
                    <span className="fw-bold text-success">
                      {attachedDocs.length} ({attachedDocs.map((d) => DOCUMENT_CATALOG[d.type]?.label || formatStatusLabel(d.type)).join(', ') || 'None'})
                    </span>
                  </div>
                  <div className="d-flex justify-content-between py-2">
                    <span className="text-muted">Authoritative Application Fee</span>
                    <span className="fw-bold text-red licentra-tabular">
                      {formatEgpFromPiasters(reviewFeePiasters)}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">Optional Notes</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any additional notes for DVLD officers..."
                  />
                </div>

                <div className="d-flex justify-content-between">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setStep(3)}>
                    &larr; Back to Documents
                  </button>
                  <button
                    type="button"
                    className="btn btn-licentra-primary px-4"
                    disabled={busy}
                    onClick={handleSubmitApplication}
                  >
                    {busy ? 'Submitting...' : 'Submit Official Application'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-3 licentra-step-enter">
                <i className="bi bi-check-circle-fill text-success fs-1 d-block mb-3" />
                <h4 className="fw-bold text-navy">
                  Application #{createdApp?.applicationNumber || String(createdApp?.id || createdApp?._id || '').slice(-6)} Created!
                </h4>
                <p className="text-muted mb-3">
                  Settle the authoritative server-calculated EGP fee below to move your application
                  into official review.
                </p>

                {pendingPayment && (
                  <div className="p-3 rounded-4 bg-surface-alt border mx-auto mb-4 text-start small" style={{ maxWidth: '460px' }}>
                    <div className="d-flex justify-content-between py-1">
                      <span className="text-muted">Payment Ref</span>
                      <strong>#{pendingPayment.paymentNumber || String(pendingPayment.id || '').slice(-6)}</strong>
                    </div>
                    <div className="d-flex justify-content-between py-1">
                      <span className="text-muted">Authoritative Amount</span>
                      <strong className="text-red licentra-tabular">
                        {formatEgpFromPiasters(pendingPayment.amountPiasters)}
                      </strong>
                    </div>
                    <div className="d-flex justify-content-between py-1">
                      <span className="text-muted">Provider Mode</span>
                      <span className="badge bg-warning-subtle text-warning">Simulated Gateway (Local Dev)</span>
                    </div>
                  </div>
                )}

                {paymentResult?.status === 'paid' ? (
                  <div className="alert alert-success d-inline-block px-4 py-3 rounded-4 mb-4">
                    <i className="bi bi-shield-check me-2" />
                    Simulated Payment Confirmed! Ref: <strong>#{paymentResult.paymentNumber}</strong> ·{' '}
                    <strong>{formatEgpFromPiasters(paymentResult.amountPiasters)}</strong>
                  </div>
                ) : (
                  <div className="mb-4">
                    {paymentResult?.status === 'failed' && (
                      <div className="alert alert-warning d-inline-block px-4 py-2 rounded-4 mb-3 small">
                        Previous simulated payment failed. Your application remains unpaid — you may retry below.
                      </div>
                    )}
                    <div className="d-flex flex-wrap justify-content-center gap-2">
                      <button
                        type="button"
                        className="btn btn-licentra-primary px-4"
                        disabled={busy}
                        onClick={() => handleSimulatePayment('paid')}
                      >
                        {busy ? 'Processing...' : 'Complete Simulated EGP Payment'}
                      </button>
                      {import.meta.env.DEV && (
                        <button
                          type="button"
                          className="btn btn-outline-danger px-3"
                          disabled={busy}
                          onClick={() => handleSimulatePayment('failed')}
                        >
                          Simulate Failure
                        </button>
                      )}
                    </div>
                    <div className="small text-muted mt-2">
                      Local development simulation — no real card or bank transfer occurs.
                    </div>
                  </div>
                )}

                <div className="d-flex justify-content-center flex-wrap gap-2">
                  <Link to="/user/payments" className="btn btn-outline-danger rounded-pill px-4">
                    View Receipt &amp; Payments
                  </Link>
                  <Link to="/user/applications" className="btn btn-outline-secondary rounded-pill px-4">
                    My Applications
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
