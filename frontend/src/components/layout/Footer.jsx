import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { showToast } from '../common/Toast.jsx';
import CopyrightNotice from '../common/CopyrightNotice.jsx';

export default function Footer() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <footer className="licentra-footer">
      <div className="container">
        <div className="row g-4 justify-content-between">
          <div className="col-lg-4 col-md-6">
            <div className="footer-brand mb-3">
              <img
                src="/assets/images/brand/logo-white.svg"
                alt="Licentra Logo"
                width="200"
                height="44"
                onError={(e) => {
                  e.currentTarget.src = '/assets/images/brand/favicon.svg';
                }}
              />
            </div>
            <p className="footer-desc text-secondary small mb-4">
              The official digital platform of Egypt&rsquo;s Driving &amp; Vehicle License Department
              (DVLD) for modern, secure, and transparent driving license services.
            </p>
            <div className="footer-social d-flex gap-2" aria-label="Developer and Project Profiles">
              <a
                href="https://github.com/nouramaherelamin"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="GitHub Profile — Noura Maher Elamin"
                title="GitHub — nouramaherelamin"
              >
                <i className="bi bi-github" />
              </a>
              <a
                href="https://www.linkedin.com/in/nouramaherelamin/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="LinkedIn Profile — Noura Maher Elamin"
                title="LinkedIn — nouramaherelamin"
              >
                <i className="bi bi-linkedin" />
              </a>
            </div>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h6 className="footer-title fw-bold text-white mb-3">Quick Links</h6>
            <ul className="footer-links list-unstyled">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/license-classes">License Classes</Link></li>
              <li><Link to="/driving-tests">Driving Tests</Link></li>
              <li><Link to="/news">News &amp; Announcements</Link></li>
              <li><Link to="/contact">Contact &amp; Locations</Link></li>
            </ul>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h6 className="footer-title fw-bold text-white mb-3">Popular Services</h6>
            <ul className="footer-links list-unstyled">
              <li><Link to="/services/NEW_LOCAL_LICENSE">First-Time License</Link></li>
              <li><Link to="/services/RENEW_LICENSE">License Renewal</Link></li>
              <li><Link to="/services/REPLACE_LOST_LICENSE">Lost License Replacement</Link></li>
              <li><Link to="/services/REPLACE_DAMAGED_LICENSE">Damaged Replacement</Link></li>
              <li><Link to="/services/RELEASE_DETAINED_LICENSE">Release Detained License</Link></li>
              <li><Link to="/services/NEW_INTERNATIONAL_LICENSE">International Permit</Link></li>
            </ul>
          </div>

          <div className="col-lg-4 col-md-6">
            <h6 className="footer-title fw-bold text-white mb-3">Portal Gateways</h6>
            <p className="small text-secondary mb-3">
              Access your Citizen Portal to manage applications, documents, tests, and receipts, or
              sign in to the Staff Operations Portal.
            </p>
            <div className="d-flex flex-wrap gap-2 mb-4">
              <a
                href="#citizen-portal"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(user && !isAdmin ? '/user/overview' : '/login?redirect=/user/overview');
                }}
                className="btn btn-sm btn-outline-light rounded-pill px-3"
              >
                <i className="bi bi-person-circle me-1" /> Citizen Portal
              </a>
              <a
                href="#admin-portal"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(user && isAdmin ? '/admin/overview' : '/admin/login?redirect=/admin/overview');
                }}
                className="btn btn-sm btn-outline-danger rounded-pill px-3"
              >
                <i className="bi bi-shield-lock-fill me-1" /> Admin Portal
              </a>
            </div>

            <div className="small text-secondary d-flex flex-column gap-1">
              <div>
                <i className="bi bi-telephone-fill text-red me-2" />
                <a href="tel:+201234567890" className="text-secondary text-decoration-none">+20 123 456 7890</a>
              </div>
              <div>
                <i className="bi bi-envelope-fill text-red me-2" />
                <a href="mailto:info@licentra.gov.eg" className="text-secondary text-decoration-none">info@licentra.gov.eg</a>
              </div>
              <div>
                <i className="bi bi-geo-alt-fill text-red me-2" />
                <span>Cairo, Egypt</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom border-top mt-5 pt-4 d-flex flex-wrap justify-content-between align-items-center text-secondary small gap-2">
          <CopyrightNotice variant="footer" />
          <div className="d-flex flex-wrap gap-3">
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                showToast('Privacy Policy: Licentra protects citizen personal data in compliance with data protection regulations.', 'info');
              }}
            >
              Privacy Policy
            </a>
            <a
              href="#terms"
              onClick={(e) => {
                e.preventDefault();
                showToast('Terms of Service: By using Licentra services, you agree to official DVLD portal regulations.', 'info');
              }}
            >
              Terms of Service
            </a>
            <a
              href="#accessibility"
              onClick={(e) => {
                e.preventDefault();
                showToast('Accessibility: Licentra supports keyboard navigation, readable contrast, and reduced-motion preferences.', 'info');
              }}
            >
              Accessibility
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
