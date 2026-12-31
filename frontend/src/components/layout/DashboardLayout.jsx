import { useState } from 'react';
import {
  CloseIcon,
  ExitIcon,
  MobileMenuIcon,
  NavIcon,
  SidebarToggleIcon,
} from '../../assets/icons/sidebarIcons';
import ThemeToggle from '../common/ThemeToggle';
import { getFirstName, getInitials } from '../../utils/avatar';
import './DashboardLayout.css';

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
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleSelectNav = (key) => {
    setIsMobileNavOpen(false);
    onNavigate(key);
  };

  return (
    <div
      className={`portal-shell ${
        isSidebarCollapsed ? 'portal-shell--collapsed' : ''
      }`}
    >
      {isMobileNavOpen && (
        <div
          className="portal-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}

      <aside
        className={`portal-sidebar ${
          isMobileNavOpen ? 'portal-sidebar--mobile-open' : ''
        }`}
      >
        <div>
          <div className="portal-brand">
            <div className="portal-logo" aria-label="VMS Logo">
              VMS
            </div>
            {(!isSidebarCollapsed || isMobileNavOpen) && (
              <div className="portal-brand-text">
                <p className="portal-brand-title">Vendor Management</p>
                <p className="portal-brand-sub">{portalTitle}</p>
              </div>
            )}
            <button
              type="button"
              className="portal-mobile-close-btn"
              onClick={() => setIsMobileNavOpen(false)}
              aria-label="Close navigation menu"
            >
              <CloseIcon />
            </button>
          </div>

          <nav className="portal-nav" aria-label={`${portalTitle} navigation`}>
            {navItems.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                title={isSidebarCollapsed && !isMobileNavOpen ? label : undefined}
                aria-label={label}
                className={`portal-nav-btn ${
                  !isProfileActive && activeKey === key
                    ? 'portal-nav-btn--active'
                    : ''
                }`}
                onClick={() => handleSelectNav(key)}
              >
                <span className="portal-nav-icon" aria-hidden="true">
                  <NavIcon name={key} />
                </span>
                {(!isSidebarCollapsed || isMobileNavOpen) && (
                  <span className="portal-nav-label">{label}</span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="portal-sidebar-footer">
          <button
            type="button"
            className="portal-logout-btn"
            onClick={() => {
              setIsMobileNavOpen(false);
              onLogout();
            }}
            title={isSidebarCollapsed && !isMobileNavOpen ? 'Sign Out' : undefined}
            aria-label="Sign Out"
          >
            <span className="portal-logout-icon">
              <ExitIcon />
            </span>
            {(!isSidebarCollapsed || isMobileNavOpen) && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      <main className="portal-main">
        <div className="portal-content">
          <div className="portal-topbar">
            <div className="portal-topbar-left">
              <button
                type="button"
                className={`portal-sidebar-toggle ${
                  isSidebarCollapsed ? 'portal-sidebar-toggle--collapsed' : ''
                }`}
                onClick={() => setIsSidebarCollapsed((prev) => !prev)}
                aria-label={
                  isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
                }
                title={isSidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
              >
                <SidebarToggleIcon />
              </button>
              <button
                type="button"
                className="portal-mobile-menu-btn"
                onClick={() => setIsMobileNavOpen(true)}
                aria-label="Open navigation menu"
              >
                <MobileMenuIcon />
              </button>
              <span className="portal-topbar-divider" aria-hidden="true" />
              <span className="portal-topbar-title">{portalTitle}</span>
            </div>

            <div className="portal-topbar-right">
              <ThemeToggle />

              <button
                type="button"
                className={`portal-profile-trigger ${
                  isProfileActive ? 'portal-profile-trigger--active' : ''
                }`}
                onClick={() => {
                  setIsMobileNavOpen(false);
                  onOpenProfile();
                }}
                aria-label="Open profile"
                title="Open Profile"
              >
                <span className="portal-profile-meta">
                  <span className="portal-profile-name">
                    {getFirstName(currentUser.name)}
                  </span>
                  <span className="portal-profile-role">{currentUser.role}</span>
                </span>
                <span className="portal-profile-avatar" aria-hidden="true">
                  {currentUser.profilePhoto ? (
                    <img
                      src={currentUser.profilePhoto}
                      alt={currentUser.name}
                      className="portal-profile-avatar-img"
                    />
                  ) : (
                    getInitials(currentUser.name)
                  )}
                </span>
              </button>
            </div>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
