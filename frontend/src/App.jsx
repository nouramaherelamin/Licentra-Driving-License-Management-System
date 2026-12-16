import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import UserLayout from './layouts/UserLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

// Keep Home eager for fastest initial LCP
import Home from './pages/public/Home.jsx';

// Route-level code splitting for all secondary public, auth, citizen & admin pages
const About = lazy(() => import('./pages/public/About.jsx'));
const Services = lazy(() => import('./pages/public/Services.jsx'));
const ServiceDetails = lazy(() => import('./pages/public/ServiceDetails.jsx'));
const LicenseClasses = lazy(() => import('./pages/public/LicenseClasses.jsx'));
const LicenseClassDetails = lazy(() => import('./pages/public/LicenseClassDetails.jsx'));
const DrivingTests = lazy(() => import('./pages/public/DrivingTests.jsx'));
const News = lazy(() => import('./pages/public/News.jsx'));
const NewsDetails = lazy(() => import('./pages/public/NewsDetails.jsx'));
const Contact = lazy(() => import('./pages/public/Contact.jsx'));
const NotFound = lazy(() => import('./pages/public/NotFound.jsx'));

const Login = lazy(() => import('./pages/auth/Login.jsx'));
const Register = lazy(() => import('./pages/auth/Register.jsx'));

const UserApply = lazy(() => import('./pages/user/UserApply.jsx'));
const UserOverview = lazy(() => import('./pages/user/UserOverview.jsx'));
const UserApplications = lazy(() => import('./pages/user/UserApplications.jsx'));
const UserLicensesAppointments = lazy(() => import('./pages/user/UserLicensesAppointments.jsx'));
const UserPayments = lazy(() => import('./pages/user/UserPayments.jsx'));

const AdminOverview = lazy(() => import('./pages/admin/AdminOverview.jsx'));
const AdminPeopleApplications = lazy(() => import('./pages/admin/AdminPeopleApplications.jsx'));
const AdminOperations = lazy(() => import('./pages/admin/AdminOperations.jsx'));

function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    } else {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [pathname, search, hash]);
  return null;
}

function RouteFallback() {
  return (
    <div className="py-5 my-5 text-center" role="status" aria-live="polite">
      <div className="spinner-border text-danger mb-2" />
      <div className="small text-muted">Loading page...</div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/index.html" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/about.html" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services.html" element={<Services />} />
            <Route path="/services/:id" element={<ServiceDetails />} />
            <Route path="/service-details" element={<ServiceDetails />} />
            <Route path="/service-details.html" element={<ServiceDetails />} />
            <Route path="/license-classes" element={<LicenseClasses />} />
            <Route path="/license-classes.html" element={<LicenseClasses />} />
            <Route path="/license-classes/:id" element={<LicenseClassDetails />} />
            <Route path="/license-class-details" element={<LicenseClassDetails />} />
            <Route path="/license-class-details.html" element={<LicenseClassDetails />} />
            <Route path="/driving-tests" element={<DrivingTests />} />
            <Route path="/driving-tests.html" element={<DrivingTests />} />
            <Route path="/news" element={<News />} />
            <Route path="/news.html" element={<News />} />
            <Route path="/news/:id" element={<NewsDetails />} />
            <Route path="/news-details" element={<NewsDetails />} />
            <Route path="/news-details.html" element={<NewsDetails />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/contact.html" element={<Contact />} />
            <Route path="/apply" element={<UserApply />} />
            <Route path="/apply.html" element={<UserApply />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/login" element={<Login />} />
          <Route path="/login.html" element={<Login />} />
          <Route path="/admin/login" element={<Login defaultPortal="admin" />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register.html" element={<Register />} />

          <Route element={<UserLayout />}>
            <Route path="/user/overview" element={<UserOverview />} />
            <Route path="/user-overview.html" element={<UserOverview />} />
            <Route path="/user/applications" element={<UserApplications />} />
            <Route path="/user-applications.html" element={<UserApplications />} />
            <Route path="/user/licenses" element={<UserLicensesAppointments />} />
            <Route path="/user/appointments" element={<UserLicensesAppointments defaultTab="appointments" />} />
            <Route path="/user/payments" element={<UserPayments />} />
            <Route path="/user-licenses-appointments.html" element={<UserLicensesAppointments />} />
          </Route>

          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />
            <Route path="/admin/overview" element={<AdminOverview />} />
            <Route path="/admin-overview.html" element={<AdminOverview />} />
            <Route path="/admin/people" element={<AdminPeopleApplications defaultTab="people" />} />
            <Route path="/admin/applications" element={<AdminPeopleApplications defaultTab="apps" />} />
            <Route path="/admin/people-applications" element={<AdminPeopleApplications defaultTab="apps" />} />
            <Route path="/admin-people-applications.html" element={<AdminPeopleApplications defaultTab="apps" />} />
            <Route path="/admin/operations" element={<AdminOperations />} />
            <Route path="/admin-operations.html" element={<AdminOperations />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
