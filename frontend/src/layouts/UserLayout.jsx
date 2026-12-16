import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import TopBar from '../components/layout/TopBar.jsx';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import SearchModal from '../components/layout/SearchModal.jsx';
import ChatWidgetModal from '../components/layout/ChatWidgetModal.jsx';
import BackToTop from '../components/layout/BackToTop.jsx';
import ToastContainer, { showToast } from '../components/common/Toast.jsx';

export default function UserLayout() {
  const { user, loading, isAdmin } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      showToast('Please sign in to access the citizen portal.', 'warning');
      const redirect = encodeURIComponent(location.pathname + location.search + location.hash);
      navigate(`/login?redirect=${redirect}`, { replace: true });
    } else if (isAdmin) {
      showToast('Staff accounts use the Admin Portal.', 'info');
      navigate('/admin/overview', { replace: true });
    }
  }, [user, loading, isAdmin, navigate, location]);

  useEffect(() => {
    const onOpenSearch = () => setSearchOpen(true);
    const onOpenChat = () => setChatOpen(true);
    window.addEventListener('licentra:opensearch', onOpenSearch);
    window.addEventListener('licentra:openchat', onOpenChat);

    const onClick = (e) => {
      if (e.target.closest('[data-licentra-chat]')) {
        e.preventDefault();
        setChatOpen(true);
      }
      if (e.target.closest('[data-licentra-search]')) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('click', onClick);

    return () => {
      window.removeEventListener('licentra:opensearch', onOpenSearch);
      window.removeEventListener('licentra:openchat', onOpenChat);
      document.removeEventListener('click', onClick);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-danger mb-3" role="status" />
          <p className="text-muted mb-0">Verifying citizen session...</p>
        </div>
      </div>
    );
  }

  if (!user || isAdmin) return null;

  return (
    <div className="licentra-citizen-app d-flex flex-column min-vh-100">
      <a href="#main-content" className="licentra-skip-link">
        Skip to main content
      </a>
      <TopBar />
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <nav className="citizen-subnav py-2" aria-label="Citizen Portal Navigation">
        <div className="container">
          <div className="d-flex align-items-center gap-2 overflow-auto">
            <NavLink to="/user/overview" className={({ isActive }) => `citizen-subnav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-grid-1x2-fill" /> Overview
            </NavLink>
            <NavLink to="/apply" className={({ isActive }) => `citizen-subnav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-plus-circle-fill" /> New Application
            </NavLink>
            <NavLink to="/user/applications" className={({ isActive }) => `citizen-subnav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-file-earmark-text-fill" /> My Applications
            </NavLink>
            <NavLink to="/user/licenses" className={({ isActive }) => `citizen-subnav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-card-heading" /> My Licenses
            </NavLink>
            <NavLink to="/user/appointments" className={({ isActive }) => `citizen-subnav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-calendar2-check-fill" /> Test Appointments
            </NavLink>
            <NavLink to="/user/payments" className={({ isActive }) => `citizen-subnav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-credit-card-2-front-fill" /> Payments
            </NavLink>
          </div>
        </div>
      </nav>
      <main id="main-content" className="flex-grow-1">
        <div key={location.pathname} className="licentra-page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <ChatWidgetModal isOpen={chatOpen} onClose={() => setChatOpen(false)} />
      <BackToTop />
      <ToastContainer />
    </div>
  );
}
