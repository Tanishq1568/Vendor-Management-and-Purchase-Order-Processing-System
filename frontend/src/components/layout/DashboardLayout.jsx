import './DashboardLayout.css';

const DashboardLayout = ({
  portalTitle,
  navItems,
  activeKey,
  onNavigate,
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
                activeKey === key ? 'portal-nav-btn--active' : ''
              }`}
              onClick={() => onNavigate(key)}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      <div className="portal-sidebar-footer">
        <div className="portal-user-chip">
          <p className="portal-user-name">{currentUser.name}</p>
          <p className="portal-user-role">{currentUser.role}</p>
        </div>
        <button type="button" className="portal-logout-btn" onClick={onLogout}>
          Sign Out
        </button>
      </div>
    </aside>

    <main className="portal-main">
      <div className="portal-content">{children}</div>
    </main>
  </div>
);

export default DashboardLayout;
