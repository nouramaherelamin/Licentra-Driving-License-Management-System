import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { publicService } from '../../services/publicService.js';
import ToastContainer, { showToast } from '../../components/common/Toast.jsx';
import CopyrightNotice from '../../components/common/CopyrightNotice.jsx';
import {
  parseEgyptianNID,
  validateEgyptianPhone,
  validateEmail,
  validatePassword,
} from '../../utils/validation.js';

export default function Register() {
  const { registerCitizen } = useAuth();
  const navigate = useNavigate();

  const [governorates, setGovernorates] = useState([]);
  const [govLoading, setGovLoading] = useState(true);
  const [govError, setGovError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    nationalId: '',
    first: '',
    second: '',
    third: '',
    last: '',
    dateOfBirth: '',
    gender: 'male',
    governorateCode: '01',
    city: '',
    line: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setGovLoading(true);
    setGovError('');
    publicService
      .getGovernorates()
      .then((items) => setGovernorates(items || []))
      .catch(() => setGovError('Unable to load governorates list.'))
      .finally(() => setGovLoading(false));
  }, []);

  const handleNidChange = (val) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 14);
    const parsed = parseEgyptianNID(cleaned);
    setForm((prev) => ({
      ...prev,
      nationalId: cleaned,
      ...(parsed
        ? {
            dateOfBirth: parsed.dateOfBirth,
            gender: parsed.gender,
            governorateCode: parsed.governorateCode,
          }
        : {}),
    }));
  };

  const pwdCheck = validatePassword(form.password);
  const strengthColors = ['bg-secondary', 'bg-danger', 'bg-warning', 'bg-info', 'bg-success'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const parsedNid = parseEgyptianNID(form.nationalId);
    if (!parsedNid) {
      setError('Please enter a valid 14-digit Egyptian National ID.');
      return;
    }
    if (!validateEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!validateEgyptianPhone(form.phone)) {
      setError('Please enter a valid Egyptian mobile number (e.g. 010xxxxxxxx).');
      return;
    }
    if (!pwdCheck.valid) {
      setError('Password must be at least 8 characters and include uppercase, number, or symbol.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await registerCitizen({
        nationalId: form.nationalId,
        name: {
          first: form.first.trim(),
          second: form.second.trim(),
          third: form.third.trim(),
          last: form.last.trim(),
        },
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        address: {
          governorateCode: form.governorateCode,
          city: form.city.trim(),
          line: form.line.trim(),
        },
        phone: form.phone.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      showToast('Citizen account created successfully!', 'success');
      navigate('/user/overview', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper py-4 py-lg-5 min-vh-100 d-flex align-items-center licentra-page-enter">
      <div className="container">
        <div className="auth-card mx-auto" style={{ maxWidth: '1160px' }}>
          <div className="row g-0 align-items-stretch">
            {/* Left Brand Panel */}
            <div className="col-lg-4">
              <div className="auth-sidebar-banner h-100 d-flex flex-column justify-content-between p-4 p-lg-5">
                <div>
                  <Link to="/" className="d-inline-block mb-4">
                    <img
                      src="/assets/images/brand/logo-white.svg"
                      alt="Licentra Logo"
                      height="42"
                      onError={(e) => {
                        e.currentTarget.src = '/assets/images/brand/favicon.svg';
                      }}
                    />
                  </Link>
                  <span
                    className="badge rounded-pill px-3 py-1 mb-3 d-inline-flex align-items-center gap-2"
                    style={{
                      background: 'rgba(231, 47, 61, 0.2)',
                      border: '1px solid rgba(231, 47, 61, 0.45)',
                      color: '#fecaca',
                    }}
                  >
                    New Citizen Onboarding
                  </span>
                  <h3 className="fw-bold text-white mb-2">Citizen Registration</h3>
                  <p className="small text-white-50 mb-4">
                    Register your Egyptian National ID once to apply for driving licenses, pay EGP
                    fees online, and schedule official driving examinations.
                  </p>
                  <div className="auth-sidebar-features d-flex flex-column gap-3">
                    <div className="auth-sidebar-feature">
                      <i className="bi bi-card-checklist text-red" />
                      <span>Auto-fills Date of Birth, Gender &amp; Governorate from your 14-digit NID</span>
                    </div>
                    <div className="auth-sidebar-feature">
                      <i className="bi bi-lock-fill text-red" />
                      <span>Argon2 Password Security &amp; Verified Identity</span>
                    </div>
                    <div className="auth-sidebar-feature">
                      <i className="bi bi-file-earmark-check text-red" />
                      <span>Instant Access to All 7 DVLD Services</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-top border-white border-opacity-10">
                  <Link to="/" className="btn btn-sm btn-outline-light rounded-pill px-4">
                    <i className="bi bi-arrow-left me-1" /> Back to Website
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Registration Form Panel */}
            <div className="col-lg-8">
              <div className="auth-form-wrap p-4 p-lg-5">
                <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                  <div>
                    <h4 className="fw-bold text-navy mb-1">Create Citizen Account</h4>
                    <p className="small text-muted mb-0">
                      Enter your 14-digit National ID and 4-part legal name as shown on your ID card.
                    </p>
                  </div>
                  <Link to="/login" className="small text-red fw-semibold text-decoration-none">
                    Already registered? Sign In &rarr;
                  </Link>
                </div>

                {error && (
                  <div className="alert alert-danger small py-2 d-flex align-items-center" role="alert">
                    <i className="bi bi-exclamation-circle-fill me-2 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="row g-3">
                  {/* Section 1: Identity */}
                  <div className="col-12">
                    <div className="small fw-bold text-uppercase text-muted border-bottom pb-1">
                      1. Identity Details
                    </div>
                  </div>
                  <div className="col-md-5">
                    <label className="form-label fw-semibold text-navy small">National ID (14 Digits) *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.nationalId}
                      onChange={(e) => handleNidChange(e.target.value)}
                      placeholder="e.g. 30106150101215"
                      maxLength={14}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold text-navy small">Date of Birth *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={form.dateOfBirth}
                      onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold text-navy small">Gender *</label>
                    <select
                      className="form-select"
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      required
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>

                  {/* Section 2: Legal Name */}
                  <div className="col-12 mt-3">
                    <div className="small fw-bold text-uppercase text-muted border-bottom pb-1">
                      2. Legal 4-Part Name
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label fw-semibold text-navy small">First Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.first}
                      onChange={(e) => setForm({ ...form, first: e.target.value })}
                      minLength={2}
                      required
                    />
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label fw-semibold text-navy small">Second Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.second}
                      onChange={(e) => setForm({ ...form, second: e.target.value })}
                      minLength={2}
                      required
                    />
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label fw-semibold text-navy small">Third Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.third}
                      onChange={(e) => setForm({ ...form, third: e.target.value })}
                      minLength={2}
                      required
                    />
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label fw-semibold text-navy small">Last Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.last}
                      onChange={(e) => setForm({ ...form, last: e.target.value })}
                      minLength={2}
                      required
                    />
                  </div>

                  {/* Section 3: Address & Contact */}
                  <div className="col-12 mt-3">
                    <div className="small fw-bold text-uppercase text-muted border-bottom pb-1">
                      3. Address &amp; Contact
                    </div>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold text-navy small">Governorate *</label>
                    <select
                      className="form-select"
                      value={form.governorateCode}
                      onChange={(e) => setForm({ ...form, governorateCode: e.target.value })}
                      disabled={govLoading}
                      required
                    >
                      {govLoading ? (
                        <option value="01">Loading governorates...</option>
                      ) : governorates.length > 0 ? (
                        governorates.map((g) => (
                          <option key={g.code} value={g.code}>
                            {g.name?.en || g.code}
                          </option>
                        ))
                      ) : (
                        <option value="01">Cairo (Default)</option>
                      )}
                    </select>
                    {govError && <div className="form-text text-warning">{govError}</div>}
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold text-navy small">City *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="e.g. Nasr City"
                      minLength={2}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold text-navy small">Street Address *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.line}
                      onChange={(e) => setForm({ ...form, line: e.target.value })}
                      placeholder="Street, building, apt"
                      minLength={3}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-navy small">Egyptian Mobile *</label>
                    <input
                      type="tel"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="010xxxxxxxx"
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-navy small">Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="citizen@example.com"
                      required
                    />
                  </div>

                  {/* Section 4: Security */}
                  <div className="col-12 mt-3">
                    <div className="small fw-bold text-uppercase text-muted border-bottom pb-1">
                      4. Account Security
                    </div>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-navy small">Password *</label>
                    <div className="input-group">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="form-control"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Min 8 chars, upper, number, symbol"
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                      </button>
                    </div>
                    {form.password && (
                      <div className="progress mt-2" style={{ height: '4px' }}>
                        <div
                          className={`progress-bar ${strengthColors[pwdCheck.score]}`}
                          style={{ width: `${(pwdCheck.score / 4) * 100}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-navy small">Confirm Password *</label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="form-control"
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-12 mt-3">
                    <button
                      type="submit"
                      className="btn btn-licentra-primary w-100 py-2 fw-semibold"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" /> Creating Account...
                        </>
                      ) : (
                        'Create Citizen Account'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <CopyrightNotice variant="auth" />
      </div>
      <ToastContainer />
    </div>
  );
}
