import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme.js';
import { useAuth } from '../../hooks/useAuth.js';

export default function Navbar({ onOpenSearch }) {
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const portalTarget = isAdmin ? '/admin/overview' : user ? '/user/overview' : '/apply';
  const portalLabel = isAdmin ? 'Admin Portal' : 'Citizen Portal';

  return (
    <nav className={`navbar navbar-expand-lg licentra-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <Link className="navbar-brand" to="/" onClick={closeMenu}>
          <img
            src={theme === 'dark' ? '/assets/images/brand/logo-white.svg' : '/assets/images/brand/logo.svg'}
            alt="Licentra Logo"
            width="220"
            height="48"
            onError={(e) => {
              e.currentTarget.src = '/assets/images/brand/favicon.svg';
            }}
          />
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          <div className="navbar-toggler-icon">
            <span />
            <span />
            <span />
          </div>
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="licentraNav">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end onClick={closeMenu}>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/about" onClick={closeMenu}>
                About
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/services" onClick={closeMenu}>
                Services
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/license-classes" onClick={closeMenu}>
                License Classes
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/driving-tests" onClick={closeMenu}>
                Driving Tests
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/news" onClick={closeMenu}>
                News
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/contact" onClick={closeMenu}>
                Contact
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center">
            <button
              className="nav-theme-btn d-lg-none me-2"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
            >
              <i className={theme === 'dark' ? 'bi bi-sun-fill text-warning' : 'bi bi-moon-stars-fill'} />
            </button>
            <button
              className="nav-search-btn me-2"
              title="Search website (Ctrl + K)"
              onClick={onOpenSearch}
              aria-label="Search"
            >
              <i className="bi bi-search" />
            </button>
            <Link to={portalTarget} className="btn btn-licentra-primary" onClick={closeMenu}>
              {portalLabel} <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
