import ThemeToggle from '../../components/common/ThemeToggle';
import './Landing.css';

const FEATURES = [
  {
    id: 'vendors',
    title: 'Vendor Management',
    description: 'Onboard suppliers, manage profiles, and keep vendor records organized.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18" />
        <path d="M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-5h6v5" />
        <path d="M9 10h.01" />
        <path d="M15 10h.01" />
      </svg>
    ),
  },
  {
    id: 'requests',
    title: 'Purchase Requests',
    description: 'Raise departmental requests and track status from submission onward.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M8 13h8" />
        <path d="M8 17h5" />
      </svg>
    ),
  },
  {
    id: 'approvals',
    title: 'Approvals',
    description: 'Review pending requests with clear manager approval workflows.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: 'orders',
    title: 'Purchase Orders',
    description: 'Generate purchase orders and monitor supplier deliveries effortlessly.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    ),
  },
];

const Landing = ({ onLoginClick }) => (
  <div className="landing-page">
    <header className="landing-nav">
      <div className="landing-nav-inner">
        <div className="landing-brand">
          <div className="landing-logo" aria-label="VMS Logo">
            VMS
          </div>
          <p className="landing-brand-name">VENDOR MANAGEMENT SYSTEM</p>
        </div>

        <div className="landing-nav-actions">
          <ThemeToggle />
          <button type="button" className="landing-nav-btn" onClick={onLoginClick}>
            Login
          </button>
        </div>
      </div>
    </header>

    <main className="landing-main">
      <section>
        <p className="landing-eyebrow">WELCOME TO</p>
        <h1 className="landing-title">VENDOR MANAGEMENT SYSTEM</h1>
        <p className="landing-tagline">
          Streamlining procurement &amp; supplier operations.
        </p>
        <p className="landing-description">
          Empower your procurement workflow with our all-in-one vendor platform.
          Manage suppliers, submit purchase requests, track approvals, and monitor
          purchase orders effortlessly.
        </p>
        <button type="button" className="landing-cta-btn" onClick={onLoginClick}>
          Login
        </button>
      </section>

      <section className="landing-showcase-wrap" aria-label="Platform highlights">
        <div className="landing-showcase-ring">
          <div className="landing-feature-grid">
            {FEATURES.map(({ id, title, description, icon }) => (
              <article key={id} className="landing-feature-card">
                <div className="landing-feature-icon" aria-hidden="true">
                  {icon}
                </div>
                <h2 className="landing-feature-title">{title}</h2>
                <p className="landing-feature-text">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  </div>
);

export default Landing;
