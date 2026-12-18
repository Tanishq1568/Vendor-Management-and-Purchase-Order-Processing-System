import { useEffect, useState } from 'react';
import {
  getRolePermissions,
  saveRolePermissions,
} from '../../services/adminService';

const ALL_PERMISSIONS = [
  { key: 'manage_users', label: 'Manage Users' },
  { key: 'manage_departments', label: 'Manage Departments' },
  { key: 'manage_vendors', label: 'Manage Vendors' },
  { key: 'create_requests', label: 'Create Purchase Requests' },
  { key: 'view_own_requests', label: 'View Own Requests' },
  { key: 'view_requests', label: 'View All Requests' },
  { key: 'approve_requests', label: 'Approve / Reject Requests' },
  { key: 'manage_orders', label: 'Manage Purchase Orders' },
  { key: 'system_settings', label: 'System Settings' },
];

const RolesPermissions = () => {
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingRole, setSavingRole] = useState('');
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const data = await getRolePermissions();
        setRoles(data.roles);
      } catch (error) {
        setStatus({ type: 'error', text: error.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadRoles();
  }, []);

  const togglePermission = (roleName, permKey) => {
    setRoles((prev) =>
      prev.map((item) => {
        if (item.role !== roleName) return item;
        const exists = item.permissions.includes(permKey);
        return {
          ...item,
          permissions: exists
            ? item.permissions.filter((p) => p !== permKey)
            : [...item.permissions, permKey],
        };
      })
    );
  };

  const handleSave = async (roleName, permissions) => {
    setSavingRole(roleName);
    setStatus(null);
    try {
      const data = await saveRolePermissions(roleName, permissions);
      setStatus({ type: 'success', text: data.message });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setSavingRole('');
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Roles &amp; Permissions</h1>
          <p className="portal-page-subtitle">
            Configure access permissions for each role in Neon DB.
          </p>
        </div>
      </div>

      {status && (
        <div className={`auth-message auth-message--${status.type}`} role="alert">
          {status.text}
        </div>
      )}

      {isLoading ? (
        <div className="portal-card">
          <p className="portal-card-subtitle">Loading roles...</p>
        </div>
      ) : (
        roles.map(({ role, permissions }) => (
          <section key={role} className="portal-card">
            <div className="portal-card-header">
              <div>
                <h2 className="portal-card-title" style={{ textTransform: 'capitalize' }}>
                  {role} Role
                </h2>
                <p className="portal-card-subtitle">
                  {permissions.length} permission(s) enabled
                </p>
              </div>
              <button
                type="button"
                className="portal-btn-primary"
                disabled={savingRole === role}
                onClick={() => handleSave(role, permissions)}
              >
                {savingRole === role ? 'Saving...' : 'Save Permissions'}
              </button>
            </div>

            <div className="portal-checkbox-grid">
              {ALL_PERMISSIONS.map(({ key, label }) => (
                <label key={key} className="portal-checkbox-item">
                  <input
                    type="checkbox"
                    checked={permissions.includes(key)}
                    onChange={() => togglePermission(role, key)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
};

export default RolesPermissions;
