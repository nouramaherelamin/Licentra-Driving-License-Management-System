import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../hooks/useTheme.js';
import { citizenService } from '../../services/citizenService.js';
import { showToast } from '../common/Toast.jsx';

export default function TopBar() {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || isAdmin) {
      setUnreadCount(0);
      return;
    }
    let mounted = true;
    citizenService
      .getUnreadNotificationsCount()
      .then((c) => {
        if (mounted) setUnreadCount(c);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [user, isAdmin]);

  const handleSignOut = async (e) => {
    e.preventDefault();
    await logout();
    showToast('You have been signed out successfully.', 'info');
    navigate('/');
  };

  return (
    <div className="top-bar d-none d-md-block">
      <div className="container">
        <div className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            <span className="top-bar-item">
              <i className="bi bi-telephone-fill" />
              <a href="tel:+201234567890">+20 123 456 7890</a>
            </span>
            <span className="top-bar-item">
              <i className="bi bi-envelope-fill" />
              <a href="mailto:info@licentra.gov.eg">info@licentra.gov.eg</a>
            </span>
            <span className="top-bar-item">
              <i className="bi bi-geo-alt-fill" />
              <span>Cairo, Egypt</span>
            </span>
          </div>

          <div className="d-flex align-items-center">
            <button
              className="theme-toggle-btn me-2"
              onClick={toggleTheme}
              data-theme-toggle="true"
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <i className={theme === 'dark' ? 'bi bi-sun-fill text-warning' : 'bi bi-moon-stars-fill'} />
            </button>

            <span
              className="d-inline-flex align-items-center gap-1 text-white-50 small me-3 px-2 py-1 rounded-pill"
              style={{ border: '1px solid rgba(255,255,255,0.16)', fontSize: '0.75rem' }}
              title="Interface Language: English"
            >
              <i className="bi bi-globe2 text-red" />
              <span className="text-white fw-medium">EN</span>
            </span>

            {user && !isAdmin && (
              <Link
                to="/user/overview"
                className="position-relative text-white me-3 text-decoration-none"
                title="Citizen Notifications"
                aria-label={`Notifications (${unreadCount} unread)`}
              >
                <i className="bi bi-bell-fill fs-6" />
                {unreadCount > 0 && (
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                    style={{ fontSize: '0.62rem' }}
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {user ? (
              <div className="dropdown d-inline-block top-bar-user-dropdown ms-2">
                <button
                  className="user-menu-btn dropdown-toggle"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <span className={`user-avatar-circle ${isAdmin ? 'bg-danger text-white' : ''}`}>
                    <i className={`bi ${isAdmin ? 'bi-shield-lock-fill' : 'bi-person-fill'}`} />
                  </span>
                  <span className="user-name-text">{user.fullName?.split(' ')[0] || 'User'}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-lg user-menu-dropdown border-0">
                  <li className="px-3 py-2 border-bottom">
                    <div className="fw-bold text-navy user-name-display">{user.fullName}</div>
                    <div className="small text-muted">{user.email || user.username}</div>
                    <div className={`badge ${isAdmin ? 'bg-danger text-white' : 'bg-danger-subtle text-danger'} mt-1`}>
                      {isAdmin ? 'Staff / Administrator' : `ID: ${user.nationalId || 'Verified Citizen'}`}
                    </div>
                  </li>
                  {isAdmin ? (
                    <>
                      <li>
                        <Link className="dropdown-item py-2" to="/admin/overview">
                          <i className="bi bi-speedometer2 me-2 text-red" /> Admin Overview
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2" to="/admin/applications">
                          <i className="bi bi-people me-2 text-red" /> People &amp; Applications
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2" to="/admin/operations">
                          <i className="bi bi-gear-wide-connected me-2 text-red" /> Operations Management
                        </Link>
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <Link className="dropdown-item py-2" to="/user/overview">
                          <i className="bi bi-grid-fill me-2 text-red" /> My Overview
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2" to="/user/applications">
                          <i className="bi bi-file-earmark-text me-2 text-red" /> My Applications
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2" to="/user/licenses">
                          <i className="bi bi-calendar-check me-2 text-red" /> My Licenses &amp; Appointments
                        </Link>
                      </li>
                    </>
                  )}
                  <li>
                    <hr className="dropdown-divider my-1" />
                  </li>
                  <li>
                    <a className="dropdown-item py-2 text-danger" href="#logout" onClick={handleSignOut}>
                      <i className="bi bi-box-arrow-right me-2" /> Sign Out
                    </a>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <Link to="/login" className="top-bar-btn top-bar-login me-2">
                  <i className="bi bi-person-circle" /> Login
                </Link>
                <Link to="/register" className="top-bar-btn top-bar-register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
