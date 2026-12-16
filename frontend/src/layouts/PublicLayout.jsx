import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import TopBar from '../components/layout/TopBar.jsx';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import SearchModal from '../components/layout/SearchModal.jsx';
import ChatWidgetModal from '../components/layout/ChatWidgetModal.jsx';
import BackToTop from '../components/layout/BackToTop.jsx';
import ToastContainer from '../components/common/Toast.jsx';

export default function PublicLayout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const location = useLocation();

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

  return (
    <div className="licentra-public-app d-flex flex-column min-vh-100">
      <a href="#main-content" className="licentra-skip-link">
        Skip to main content
      </a>
      <TopBar />
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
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
