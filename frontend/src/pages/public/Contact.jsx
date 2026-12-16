import { useState } from 'react';
import { showToast } from '../../components/common/Toast.jsx';

const LOCATIONS = [
  {
    id: 'cairo',
    name: 'Cairo Main Center',
    area: 'Nasr City, Cairo',
    address: '123 El Tayaran St., Nasr City, Cairo',
    hours: 'Sun – Thu: 8:00 AM – 4:00 PM',
    phone: '+20 123 456 7890',
    email: 'cairo@licentra.gov.eg',
    image: '/assets/images/tests/cairo_center.png',
  },
  {
    id: 'giza',
    name: 'Giza Center',
    area: '6th of October, Giza',
    address: 'Central Axis Rd., 6th of October, Giza',
    hours: 'Sun – Thu: 8:00 AM – 4:00 PM',
    phone: '+20 123 456 7891',
    email: 'giza@licentra.gov.eg',
    image: '/assets/images/tests/giza_center.png',
  },
  {
    id: 'alex',
    name: 'Alexandria Center',
    area: 'Smouha, Alexandria',
    address: '45 Victor Emmanuel Sq., Smouha, Alexandria',
    hours: 'Sun – Thu: 8:00 AM – 4:00 PM',
    phone: '+20 123 456 7892',
    email: 'alex@licentra.gov.eg',
    image: '/assets/images/tests/alexandria_center.png',
  },
];

export default function Contact() {
  const [selectedLoc, setSelectedLoc] = useState(LOCATIONS[0]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedNotice(true);
    showToast(
      'Online contact ticket submission is not yet connected to a backend endpoint. Please call or email the center directly.',
      'warning'
    );
  };

  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/licentra_building.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">CONTACT US</div>
          <h1 className="hero-title">
            We&rsquo;re Here to <span className="text-red">Help You Drive Forward.</span>
          </h1>
          <p className="hero-subtitle">
            Have questions, need support, or want to visit one of our DVLD centers? Get in touch
            with our team — we&rsquo;re always ready to assist you.
          </p>
        </div>
      </header>

      <section className="py-5">
        <div className="container py-3">
          {/* Contact Channels */}
          <div className="row g-3 mb-5">
            {[
              { icon: '/assets/images/icons/icon_05_contact_phone.svg', title: 'Call Us', line1: '+20 123 456 7890', line2: 'Sun – Thu: 8:00 AM – 4:00 PM' },
              { icon: '/assets/images/icons/icon_06_contact_email.svg', title: 'Email Us', line1: 'info@licentra.gov.eg', line2: 'Official inquiries' },
              { icon: '/assets/images/icons/11_customer_support_headset.svg', title: 'Portal Guide', line1: 'Instant FAQ Assistant', line2: 'Available 24/7' },
              { icon: '/assets/images/icons/10_reliable_services_shield.svg', title: 'Branch Support', line1: 'Cairo, Giza & Alexandria', line2: 'In-person services' },
            ].map((ch) => (
              <div className="col-sm-6 col-lg-3" key={ch.title}>
                <div className="contact-channel-card h-100 d-flex align-items-center gap-3">
                  <img src={ch.icon} alt={ch.title} width="40" height="40" />
                  <div>
                    <div className="fw-bold text-navy small">{ch.title}</div>
                    <div className="small text-secondary">{ch.line1}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>{ch.line2}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Form + Support Rep */}
          <div className="row g-4 mb-5">
            <div className="col-lg-7">
              <div className="p-4 p-lg-5 rounded-4 border bg-surface shadow-sm h-100">
                <div className="section-tag tag-start">SEND US A MESSAGE</div>
                <h3 className="section-title mb-2">
                  Get <span className="text-red">in Touch</span>
                </h3>
                <p className="small text-muted mb-4">
                  Fill out the form below to prepare an inquiry for our citizen support desk.
                </p>

                {submittedNotice && (
                  <div className="alert alert-warning small">
                    <i className="bi bi-exclamation-triangle-fill me-2" />
                    <strong>Online Contact Form Coming Soon:</strong> The current DVLD backend does
                    not expose a contact-message submission endpoint yet, so your message was not
                    sent. Please contact us directly at{' '}
                    <a href="mailto:info@licentra.gov.eg">info@licentra.gov.eg</a> or{' '}
                    <a href="tel:+201234567890">+20 123 456 7890</a>.
                  </div>
                )}

                <form onSubmit={handleSubmit} className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Phone Number</label>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="01xxxxxxxxx"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Subject *</label>
                    <select
                      className="form-select"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      required
                    >
                      <option value="">Select a subject</option>
                      <option value="licensing">Driving License Application</option>
                      <option value="tests">Driving Tests &amp; Appointments</option>
                      <option value="renewal">License Renewal / Replacement</option>
                      <option value="other">General Inquiry</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Your Message *</label>
                    <textarea
                      className="form-control"
                      rows={4}
                      placeholder="Write your message here..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn btn-licentra-primary px-4">
                      Send Message <i className="bi bi-send ms-2" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="contact-agent-card rounded-4 overflow-hidden shadow-sm h-100 d-flex flex-column bg-navy text-white">
                <img
                  src="/assets/images/hero/support_rep.png"
                  alt="Licentra Support Representative"
                  className="w-100 object-fit-cover"
                  style={{ height: '280px' }}
                />
                <div className="p-4 flex-grow-1 d-flex flex-column justify-content-between">
                  <div>
                    <h5 className="fw-bold text-white mb-2">Need Immediate Assistance?</h5>
                    <p className="small text-white-50">
                      Open the interactive FAQ guide for quick answers about licensing services,
                      required documents, and examination rules.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-licentra-chat="true"
                    className="btn btn-licentra-primary w-100"
                  >
                    Open Portal Guide <i className="bi bi-arrow-right ms-2" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Locations Switcher */}
          <div className="text-center mb-4">
            <div className="section-tag">VISIT OUR OFFICES</div>
            <h2 className="section-title">
              Our <span className="text-red">Locations</span>
            </h2>
          </div>
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-5 d-flex flex-column gap-3">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedLoc(loc)}
                  className={`text-start p-3 rounded-4 border bg-surface shadow-sm ${
                    selectedLoc.id === loc.id ? 'border-danger bg-danger-subtle' : ''
                  }`}
                >
                  <div className="fw-bold text-navy">
                    <i className="bi bi-geo-alt-fill text-red me-2" />
                    {loc.name}
                  </div>
                  <div className="small text-muted">{loc.area}</div>
                  <div className="small text-secondary">{loc.hours}</div>
                </button>
              ))}
            </div>
            <div className="col-lg-7">
              <div className="location-details-card rounded-4 border bg-surface shadow-sm overflow-hidden h-100">
                <img
                  src={selectedLoc.image}
                  alt={selectedLoc.name}
                  className="w-100 object-fit-cover"
                  style={{ height: '220px' }}
                />
                <div className="p-4">
                  <h5 className="fw-bold text-navy mb-2">{selectedLoc.name}</h5>
                  <ul className="list-unstyled small text-secondary d-flex flex-column gap-2 mb-0">
                    <li><i className="bi bi-geo-alt text-red me-2" />{selectedLoc.address}</li>
                    <li><i className="bi bi-clock text-red me-2" />{selectedLoc.hours}</li>
                    <li><i className="bi bi-telephone text-red me-2" />{selectedLoc.phone}</li>
                    <li><i className="bi bi-envelope text-red me-2" />{selectedLoc.email}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
