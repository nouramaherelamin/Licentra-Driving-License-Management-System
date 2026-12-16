import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import ToastContainer, { showToast } from '../../components/common/Toast.jsx';
import CopyrightNotice from '../../components/common/CopyrightNotice.jsx';
import { validateEgyptianNID } from '../../utils/validation.js';

/**
 * Local development demo accounts seeded by `backend/src/seeds/demoAccounts.seed.js`.
 * Strictly gated behind `import.meta.env.DEV` so they are never shown in production builds.
 */
const LOCAL_DEMO_ACCOUNTS = import.meta.env.DEV
  ? [
      {
        id: 'citizen-demo',
        portal: 'citizen',
        title: 'Citizen Demo Account',
        roleBadge: 'Citizen Portal',
        identifierLabel: 'National ID',
        identifier: '30106150101215',
        emailNote: 'citizen.demo@dvld.gov.eg',
        password: 'DvldCitizen#2026',
        icon: 'bi-person-badge-fill',
        tone: 'bg-primary-subtle text-primary',
      },
      {
        id: 'staff-demo',
        portal: 'admin',
        title: 'Staff / Branch Manager Demo',
        roleBadge: 'Branch Manager (RBAC)',
        identifierLabel: 'Username',
        identifier: 'staff_demo',
        emailNote: 'staff.demo@dvld.gov.eg',
        password: 'DvldStaff#2026',
        icon: 'bi-shield-lock-fill',
        tone: 'bg-danger-subtle text-danger',
      },
    ]
  : [];

export default function Login({ defaultPortal = 'citizen' }) {
  const { user, isAdmin, loginCitizen, loginStaff } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialPortal =
    searchParams.get('portal') === 'admin' || defaultPortal === 'admin' ? 'admin' : 'citizen';

  const [portal, setPortal] = useState(initialPortal);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const redirectTo = searchParams.get('redirect');

  useEffect(() => {
    if (user) {
      if (isAdmin) {
        navigate(redirectTo && redirectTo.startsWith('/admin') ? redirectTo : '/admin/overview', {
          replace: true,
        });
      } else {
        navigate(redirectTo && !redirectTo.startsWith('/admin') ? redirectTo : '/user/overview', {
          replace: true,
        });
      }
    }
  }, [user, isAdmin, navigate, redirectTo]);

  const handleCopyDemo = async (acc) => {
    const text = `${acc.title}\n${acc.identifierLabel}: ${acc.identifier}\nPassword: ${acc.password}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${acc.title} credentials copied to clipboard.`, 'info');
    } catch {
      showToast(`${acc.identifierLabel}: ${acc.identifier} | Password: ${acc.password}`, 'info');
    }
  };

  const handleFillDemo = (acc) => {
    setPortal(acc.portal);
    setIdentifier(acc.identifier);
    setPassword(acc.password);
    setError('');
    showToast(`Filled ${acc.title} credentials. Review and click Sign In.`, 'success');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (portal === 'citizen') {
      if (!validateEgyptianNID(identifier)) {
        setError('Please enter a valid 14-digit Egyptian National ID.');
        return;
      }
    } else if (!identifier.trim()) {
      setError('Please enter your staff username.');
      return;
    }

    if (!password) {
      setError('Password is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (portal === 'admin') {
        await loginStaff({ username: identifier.trim(), password });
        showToast('Signed in to DVLD Staff & Admin Portal.', 'success');
        navigate(redirectTo && redirectTo.startsWith('/admin') ? redirectTo : '/admin/overview', {
          replace: true,
        });
      } else {
        await loginCitizen({ nationalId: identifier.trim(), password });
        showToast('Welcome back to Licentra Citizen Portal!', 'success');
        navigate(redirectTo && !redirectTo.startsWith('/admin') ? redirectTo : '/user/overview', {
          replace: true,
        });
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper py-4 py-lg-5 min-vh-100 d-flex align-items-center licentra-page-enter">
      <div className="container">
        <div className="auth-card mx-auto" style={{ maxWidth: '1120px' }}>
          <div className="row g-0 align-items-stretch">
            {/* Left Brand & Identity Panel */}
            <div className="col-lg-5">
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
                    <span className="licentra-live-dot" />
                    {portal === 'admin' ? 'Staff RBAC Gateway' : 'Citizen Digital Gateway'}
                  </span>
                  <h3 className="fw-bold text-white mb-2">
                    {portal === 'admin' ? 'Staff & Operations Portal' : 'Official Citizen Portal'}
                  </h3>
                  <p className="small text-white-50 mb-4">
                    {portal === 'admin'
                      ? 'Secure role-based workspace for DVLD officers, examiners, and branch managers.'
                      : 'Manage driving license applications, sequential exam bookings, EGP payments, and digital smart cards.'}
                  </p>

                  <div className="auth-sidebar-features d-flex flex-column gap-3">
                    <div className="auth-sidebar-feature">
                      <i className="bi bi-shield-lock-fill text-red" />
                      <span>Dual-Audience JWT &amp; HTTP-Only Refresh Cookies</span>
                    </div>
                    <div className="auth-sidebar-feature">
                      <i className="bi bi-card-checklist text-red" />
                      <span>7 Official DVLD Licensing Services &amp; EGP Fees</span>
                    </div>
                    <div className="auth-sidebar-feature">
                      <i className="bi bi-calendar2-check text-red" />
                      <span>Sequential Vision, Written &amp; Practical Testing</span>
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

            {/* Right Form & Local Demo Panel */}
            <div className="col-lg-7">
              <div className="auth-form-wrap p-4 p-lg-5 h-100 d-flex flex-column justify-content-center">
                {/* Segmented Portal Switcher */}
                <div className="admin-tab-switcher mb-4 w-100" role="tablist" aria-label="Select authentication portal">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={portal === 'citizen'}
                    className={`admin-tab-btn flex-grow-1 ${portal === 'citizen' ? 'active' : ''}`}
                    onClick={() => {
                      setPortal('citizen');
                      setIdentifier('');
                      setPassword('');
                      setError('');
                    }}
                  >
                    <i className="bi bi-person-circle me-2" /> Citizen Login
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={portal === 'admin'}
                    className={`admin-tab-btn flex-grow-1 ${portal === 'admin' ? 'active' : ''}`}
                    onClick={() => {
                      setPortal('admin');
                      setIdentifier('');
                      setPassword('');
                      setError('');
                    }}
                  >
                    <i className="bi bi-shield-lock-fill me-2" /> Staff / Admin Login
                  </button>
                </div>

                <h4 className="fw-bold text-navy mb-1">
                  {portal === 'admin' ? 'Sign In to Staff Portal' : 'Sign In to Licentra'}
                </h4>
                <p className="small text-muted mb-4">
                  {portal === 'admin'
                    ? 'Enter your assigned DVLD staff username and password.'
                    : 'Enter your 14-digit Egyptian National ID and account password.'}
                </p>

                {error && (
                  <div className="alert alert-danger small py-2 d-flex align-items-center" role="alert">
                    <i className="bi bi-exclamation-circle-fill me-2 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="login-identifier" className="form-label fw-semibold text-navy small">
                      {portal === 'admin' ? 'Staff Username' : 'Egyptian National ID (14 Digits)'}
                    </label>
                    <input
                      id="login-identifier"
                      type="text"
                      className="form-control form-control-lg fs-6"
                      placeholder={portal === 'admin' ? 'e.g. staff_demo' : 'e.g. 30106150101215'}
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      maxLength={portal === 'citizen' ? 14 : 50}
                      required
                      autoComplete="username"
                    />
                  </div>

                  <div className="mb-4">
                    <label htmlFor="login-password" className="form-label fw-semibold text-navy small">
                      Password
                    </label>
                    <div className="input-group input-group-lg">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        className="form-control fs-6"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary px-3"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-licentra-primary w-100 py-2 fw-semibold"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" /> Signing in...
                      </>
                    ) : portal === 'admin' ? (
                      'Sign In to Staff Portal'
                    ) : (
                      'Sign In to Citizen Portal'
                    )}
                  </button>
                </form>

                {portal === 'citizen' && (
                  <div className="text-center mt-3 small text-muted">
                    Don&rsquo;t have a citizen account yet?{' '}
                    <Link to="/register" className="text-red fw-semibold text-decoration-none">
                      Create Citizen Account
                    </Link>
                  </div>
                )}

                {/* Explore Demo Accounts — Strictly Local Development Only */}
                {import.meta.env.DEV && LOCAL_DEMO_ACCOUNTS.length > 0 && (
                  <div className="mt-4 pt-4 border-top">
                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                      <div className="fw-bold text-navy small">
                        <i className="bi bi-lightning-charge-fill text-red me-1" />
                        Explore Demo Accounts
                      </div>
                      <span className="badge bg-warning-subtle text-warning border border-warning-subtle">
                        DEMO / LOCAL DEVELOPMENT
                      </span>
                    </div>

                    <div className="row g-3">
                      {LOCAL_DEMO_ACCOUNTS.map((acc) => (
                        <div className="col-sm-6" key={acc.id}>
                          <div className="p-3 rounded-4 border bg-surface-alt h-100 d-flex flex-column justify-content-between">
                            <div>
                              <div className="d-flex align-items-center gap-2 mb-2">
                                <span className={`badge p-2 rounded-3 ${acc.tone}`}>
                                  <i className={`bi ${acc.icon}`} />
                                </span>
                                <div className="lh-sm">
                                  <div className="fw-bold text-navy small">{acc.title}</div>
                                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                                    {acc.roleBadge}
                                  </div>
                                </div>
                              </div>
                              <div className="small bg-surface rounded-3 p-2 border mb-2" style={{ fontSize: '0.76rem' }}>
                                <div className="d-flex justify-content-between gap-2">
                                  <span className="text-muted">{acc.identifierLabel}:</span>
                                  <code className="fw-semibold text-navy">{acc.identifier}</code>
                                </div>
                                <div className="d-flex justify-content-between gap-2 mt-1">
                                  <span className="text-muted">Password:</span>
                                  <code className="fw-semibold text-navy">{acc.password}</code>
                                </div>
                              </div>
                            </div>

                            <div className="d-flex gap-2 mt-1">
                              <button
                                type="button"
                                className="btn btn-sm btn-licentra-primary flex-grow-1"
                                style={{ fontSize: '0.76rem' }}
                                onClick={() => handleFillDemo(acc)}
                              >
                                Fill Login Form
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                style={{ fontSize: '0.76rem' }}
                                title="Copy Credentials"
                                onClick={() => handleCopyDemo(acc)}
                              >
                                <i className="bi bi-clipboard" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
