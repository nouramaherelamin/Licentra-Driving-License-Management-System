import { Link } from 'react-router-dom';

const LEADERSHIP_TEAM = [
  {
    name: 'Ahmed Hassan',
    role: 'Department Director',
    image: '/assets/images/team/ahmed_hassan.png',
  },
  {
    name: 'Mona Ali',
    role: 'Operations Manager',
    image: '/assets/images/team/mona_ali.png',
  },
  {
    name: 'Karim Tarek',
    role: 'Technical Manager',
    image: '/assets/images/team/karim_tarek.png',
  },
  {
    name: 'Sara Mohamed',
    role: 'Customer Service Manager',
    image: '/assets/images/team/sara_mohamed.png',
  },
];

export default function About() {
  return (
    <>
      <header
        className="page-hero"
        style={{ backgroundImage: "url('/assets/images/hero/licentra_building.png')" }}
      >
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="hero-tag">ABOUT US</div>
          <h1 className="hero-title">
            Building Safer <span className="text-red">Roads Together.</span>
          </h1>
          <p className="hero-subtitle">
            At Licentra, we are committed to providing efficient, reliable, and modern driving
            license and vehicle licensing services, ensuring safer roads for everyone.
          </p>
          <nav aria-label="breadcrumb" className="mt-3">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to="/" className="text-white-50 text-decoration-none">Home</Link>
              </li>
              <li className="breadcrumb-item active text-white">About</li>
            </ol>
          </nav>
        </div>
      </header>

      <section className="py-5">
        <div className="container py-3">
          <div className="row align-items-center g-5">
            <div className="col-lg-5">
              <div className="section-tag tag-start">OUR STORY</div>
              <h2 className="section-title">
                About <span className="text-red">Licentra</span>
              </h2>
              <h6 className="text-muted mb-3">Driving &amp; Vehicle License Department</h6>
              <p className="text-secondary mb-4">
                Licentra is the official platform for managing driving license and vehicle
                licensing services. We simplify the licensing process through modern systems,
                digital services, and a citizen-focused approach, ensuring a smooth and transparent
                experience for all citizens.
              </p>
              <Link to="/services" className="btn btn-licentra-primary px-4">
                Our Services <i className="bi bi-arrow-right ms-2" />
              </Link>
            </div>
            <div className="col-lg-4">
              <img
                src="/assets/images/hero/license_card_in_car.png"
                alt="Egyptian Driving License"
                className="img-fluid rounded-4 shadow"
              />
            </div>
            <div className="col-lg-3 d-flex flex-column gap-3">
              {[
                { icon: '/assets/images/icons/10_reliable_services_shield.svg', title: 'Safe Drivers', sub: 'Safer Communities' },
                { icon: '/assets/images/icons/09_user_profile.svg', title: 'Modern Services', sub: 'Digital & Easy Access' },
                { icon: '/assets/images/icons/02_license_classes_shield.svg', title: 'Trusted Department', sub: 'For a Safer Tomorrow' },
              ].map((item) => (
                <div className="p-3 rounded-3 border bg-surface shadow-sm d-flex align-items-center gap-3" key={item.title}>
                  <img src={item.icon} alt={item.title} width="32" height="32" />
                  <div>
                    <div className="fw-bold small text-navy">{item.title}</div>
                    <div className="small text-muted">{item.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="stats-strip py-4">
        <div className="container">
          <div className="row g-4 text-center">
            {[
              { icon: '/assets/images/icons/01_licensed_drivers.svg', num: '500K+', label: 'Licensed Drivers' },
              { icon: '/assets/images/icons/02_license_classes_shield.svg', num: '7', label: 'License Classes' },
              { icon: '/assets/images/icons/03_test_types_calendar.svg', num: '3', label: 'Types of Tests' },
              { icon: '/assets/images/icons/04_international_globe.svg', num: 'International', label: 'License Accreditation' },
            ].map((s) => (
              <div className="col-6 col-md-3" key={s.label}>
                <div className="stat-item">
                  <img src={s.icon} alt={s.label} width="36" height="36" className="mb-2" />
                  <div className="stat-number">{s.num}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5 bg-surface-alt">
        <div className="container py-3">
          <div className="row g-4">
            <div className="col-md-4">
              <div className="value-card h-100">
                <div className="stat-icon mb-3">
                  <img src="/assets/images/icons/05_mission_target.svg" alt="Mission" width="36" height="36" />
                </div>
                <h5 className="fw-bold text-navy">Our Mission</h5>
                <p className="text-secondary small mb-0">
                  To provide reliable and efficient driving license and vehicle licensing services
                  using modern technology while ensuring safety, transparency, and citizen
                  satisfaction.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="value-card h-100">
                <div className="stat-icon mb-3">
                  <img src="/assets/images/icons/06_vision_eye.svg" alt="Vision" width="36" height="36" />
                </div>
                <h5 className="fw-bold text-navy">Our Vision</h5>
                <p className="text-secondary small mb-0">
                  To be a leading and innovative department in driving and vehicle licensing,
                  contributing to safer roads and smarter transportation for a better future.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="value-card h-100">
                <div className="stat-icon mb-3">
                  <img src="/assets/images/icons/07_values_diamond.svg" alt="Values" width="36" height="36" />
                </div>
                <h5 className="fw-bold text-navy">Our Values</h5>
                <ul className="list-unstyled small text-secondary mb-0">
                  <li><i className="bi bi-check-circle-fill text-red me-2" />Safety First</li>
                  <li><i className="bi bi-check-circle-fill text-red me-2" />Integrity and Transparency</li>
                  <li><i className="bi bi-check-circle-fill text-red me-2" />Citizen Focus</li>
                  <li><i className="bi bi-check-circle-fill text-red me-2" />Innovation &amp; Continuous Improvement</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container py-3">
          <div className="text-center mb-5">
            <div className="section-tag">OUR TEAM</div>
            <h2 className="section-title">Meet Our Leadership Team</h2>
            <p className="section-subtitle">
              A dedicated team working to provide the best services for a safer community.
            </p>
          </div>
          <div className="row g-4">
            {LEADERSHIP_TEAM.map((member) => (
              <div className="col-sm-6 col-lg-3" key={member.name}>
                <div className="team-card h-100 text-center">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="rounded-3 mb-3 w-100"
                    style={{ height: '210px', objectFit: 'cover' }}
                  />
                  <h6 className="fw-bold text-navy mb-1">{member.name}</h6>
                  <div className="small text-muted">{member.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-banner-section">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <h2 className="cta-banner-title">Ready to Start Your Driving Journey?</h2>
              <p className="cta-banner-desc mb-0">
                Apply now and take the first step towards a safer and brighter future.
              </p>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <Link to="/apply" className="btn btn-light text-danger fw-bold px-4">
                Apply for a License <i className="bi bi-arrow-right ms-1" />
              </Link>
              <Link to="/contact" className="btn btn-outline-light px-4">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
