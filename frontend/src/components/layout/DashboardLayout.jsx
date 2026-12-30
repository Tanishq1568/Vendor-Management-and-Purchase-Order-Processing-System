import './DashboardLayout.css';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';

const DashboardLayout = ({
  portalTitle,
  navItems,
  activeKey,
  onNavigate,
  onOpenProfile,
  isProfileActive,
  currentUser,
  onLogout,
  children,
}) => (
  <div className="portal-shell">
    <aside className="portal-sidebar">
      <div>
        <div className="portal-brand">
          <div className="portal-logo" aria-label="VMS Logo">
            VMS
          </div>
          <div>
            <p className="portal-brand-title">Vendor Management</p>
            <p className="portal-brand-sub">{portalTitle}</p>
          </div>
        </div>

        <nav className="portal-nav" aria-label={`${portalTitle} navigation`}>
          {navItems.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className={`portal-nav-btn ${
                !isProfileActive && activeKey === key
                  ? 'portal-nav-btn--active'
                  : ''
              }`}
              onClick={() => onNavigate(key)}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      <div className="portal-sidebar-footer">
        <button type="button" className="portal-logout-btn" onClick={onLogout}>
          <svg
            className="portal-logout-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>

    <main className="portal-main">
      <div className="portal-content">
        <div className="portal-topbar">
          <button
            type="button"
            className={`portal-profile-trigger ${
              isProfileActive ? 'portal-profile-trigger--active' : ''
            }`}
            onClick={onOpenProfile}
            aria-label="Open profile"
            title="Open Profile"
          >
            <span className="portal-profile-meta">
              <span className="portal-profile-name">{currentUser.name}</span>
              <span className="portal-profile-role">{currentUser.role}</span>
            </span>
            <span className="portal-profile-avatar" aria-hidden="true">
              {getInitials(currentUser.name)}
            </span>
          </button>
        </div>

        {children}
      </div>
    </main>
  </div>
);

export default DashboardLayout;
