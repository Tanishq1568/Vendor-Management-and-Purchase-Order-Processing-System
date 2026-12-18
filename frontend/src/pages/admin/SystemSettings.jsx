import { useEffect, useState } from 'react';
import {
  getSystemSettings,
  saveSystemSettings,
} from '../../services/adminService';

const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP'];

const SystemSettings = () => {
  const [form, setForm] = useState({
    companyName: '',
    currency: 'USD',
    autoApproveLimit: 500,
    emailNotifications: true,
    maintenanceMode: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getSystemSettings();
        if (data.settings) {
          setForm({
            companyName: data.settings.companyName,
            currency: data.settings.currency,
            autoApproveLimit: data.settings.autoApproveLimit,
            emailNotifications: data.settings.emailNotifications,
            maintenanceMode: data.settings.maintenanceMode,
          });
        }
      } catch (error) {
        setStatus({ type: 'error', text: error.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleChange = ({ target: { name, type, checked, value } }) => {
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setStatus(null);

    try {
      const data = await saveSystemSettings({
        ...form,
        autoApproveLimit: Number(form.autoApproveLimit),
      });
      setStatus({ type: 'success', text: data.message });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">System Settings</h1>
          <p className="portal-page-subtitle">
            Manage global procurement preferences stored in Neon DB.
          </p>
        </div>
      </div>

      <section className="portal-card">
        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        {isLoading ? (
          <p className="portal-card-subtitle">Loading settings...</p>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="portal-form-grid">
              <div className="auth-field">
                <label className="auth-label" htmlFor="setting-company">
                  Organization Name
                </label>
                <input
                  id="setting-company"
                  name="companyName"
                  className="auth-input"
                  type="text"
                  value={form.companyName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="setting-currency">
                  Default Currency
                </label>
                <select
                  id="setting-currency"
                  name="currency"
                  className="auth-input"
                  value={form.currency}
                  onChange={handleChange}
                >
                  {CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="setting-limit">
                  Auto-Approve Threshold
                </label>
                <input
                  id="setting-limit"
                  name="autoApproveLimit"
                  className="auth-input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.autoApproveLimit}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-field">
                <span className="auth-label">System Toggles</span>
                <div className="portal-checkbox-grid">
                  <label className="portal-checkbox-item">
                    <input
                      type="checkbox"
                      name="emailNotifications"
                      checked={form.emailNotifications}
                      onChange={handleChange}
                    />
                    <span>Email Notifications</span>
                  </label>
                  <label className="portal-checkbox-item">
                    <input
                      type="checkbox"
                      name="maintenanceMode"
                      checked={form.maintenanceMode}
                      onChange={handleChange}
                    />
                    <span>Maintenance Mode</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="portal-actions">
              <button
                type="submit"
                className="portal-btn-primary"
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        )}
      </section>
    </>
  );
};

export default SystemSettings;
