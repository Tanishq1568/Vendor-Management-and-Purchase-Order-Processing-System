import { useEffect, useState } from 'react';
import {
  createVendor,
  deleteVendor,
  getVendors,
  updateVendorStatus,
} from '../../services/vendorService';

const STATUS_OPTIONS = ['active', 'pending', 'inactive'];

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  category: '',
  status: 'active',
};

const VendorManagement = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadVendors = async () => {
      try {
        const data = await getVendors();
        setVendors(data.vendors);
      } catch (error) {
        setStatus({ type: 'error', text: error.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadVendors();
  }, []);

  const handleChange = ({ target: { name, value } }) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      setStatus({
        type: 'error',
        text: 'Vendor name and email are required.',
      });
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    try {
      const data = await createVendor({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        category: form.category.trim() || 'General',
        status: form.status,
      });

      setVendors((prev) => [data.vendor, ...prev]);
      setForm(INITIAL_FORM);
      setStatus({
        type: 'success',
        text: `Vendor "${data.vendor.name}" added.`,
      });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    setStatus(null);
    try {
      const data = await updateVendorStatus(id, nextStatus);
      setVendors((prev) =>
        prev.map((item) => (item.id === id ? data.vendor : item))
      );
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    }
  };

  const handleDelete = async (id, name) => {
    setStatus(null);
    try {
      await deleteVendor(id);
      setVendors((prev) => prev.filter((item) => item.id !== id));
      setStatus({ type: 'success', text: `Vendor "${name}" deleted.` });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Vendor Management</h1>
          <p className="portal-page-subtitle">
            Onboard suppliers, update vendor statuses, and manage categories.
          </p>
        </div>
      </div>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <h2 className="portal-card-title">Add Vendor</h2>
          </div>
        </div>

        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="portal-form-grid">
            <div className="auth-field">
              <label className="auth-label" htmlFor="vendor-name">
                Vendor Name
              </label>
              <input
                id="vendor-name"
                name="name"
                className="auth-input"
                type="text"
                placeholder="ABC Logistics"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="vendor-email">
                Email
              </label>
              <input
                id="vendor-email"
                name="email"
                className="auth-input"
                type="email"
                placeholder="abc@examplecom"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="vendor-phone">
                Phone
              </label>
              <input
                id="vendor-phone"
                name="phone"
                className="auth-input"
                type="text"
                placeholder="Enter the phone number"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="vendor-category">
                Category
              </label>
              <input
                id="vendor-category"
                name="category"
                className="auth-input"
                type="text"
                placeholder="IT Hardware, Office Supplies"
                value={form.category}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="portal-actions">
            <button
              type="submit"
              className="portal-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </section>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <h2 className="portal-card-title">Registered Vendors</h2>
          </div>
        </div>

        {isLoading ? (
          <p className="portal-card-subtitle">Loading vendors...</p>
        ) : vendors.length === 0 ? (
          <p className="portal-card-subtitle">No vendors found.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map(({ id, name, email, phone, category, status: vendorStatus }) => (
                  <tr key={id}>
                    <td>{name}</td>
                    <td>{email}</td>
                    <td>{phone || '-'}</td>
                    <td>{category}</td>
                    <td>
                      <select
                        aria-label={`Status for ${name}`}
                        className="auth-input"
                        value={vendorStatus}
                        onChange={(e) => handleStatusChange(id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="portal-btn-danger"
                        onClick={() => handleDelete(id, name)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
};

export default VendorManagement;
