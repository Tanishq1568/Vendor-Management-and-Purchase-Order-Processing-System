import { useEffect, useState } from 'react';
import {
  createVendor,
  getVendors,
  updateVendorStatus,
} from '../../services/vendorService';

const STATUS_OPTIONS = ['active', 'pending', 'inactive'];

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  category: '',
};

const Vendors = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadVendors = async () => {
      try {
        const data = await getVendors();
        setVendors(data.vendors);
      } catch (err) {
        setStatus({ type: 'error', text: err.message });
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
      setStatus({ type: 'error', text: 'Vendor name and email are required.' });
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
        status: 'active',
      });
      setVendors((prev) => [data.vendor, ...prev]);
      setForm(INITIAL_FORM);
      setStatus({ type: 'success', text: `Vendor "${data.vendor.name}" added.` });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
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
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  };

  const filtered = vendors.filter((item) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      item.name.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term) ||
      item.email.toLowerCase().includes(term)
    );
  });

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Vendors</h1>
          <p className="portal-page-subtitle">
            Manage approved suppliers for purchase orders.
          </p>
        </div>
      </div>

      <section className="portal-card">
        <div className="portal-card-header">
          <h2 className="portal-card-title">Onboard Supplier</h2>
        </div>

        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="portal-form-grid">
            <div className="auth-field">
              <label className="auth-label" htmlFor="proc-vendor-name">
                Vendor Name
              </label>
              <input
                id="proc-vendor-name"
                name="name"
                className="auth-input"
                type="text"
                placeholder="Global Tech Supply"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="proc-vendor-email">
                Email
              </label>
              <input
                id="proc-vendor-email"
                name="email"
                className="auth-input"
                type="email"
                placeholder="orders@supplier.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="proc-vendor-phone">
                Phone
              </label>
              <input
                id="proc-vendor-phone"
                name="phone"
                className="auth-input"
                type="text"
                placeholder="+1-555-0188"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="proc-vendor-category">
                Category
              </label>
              <input
                id="proc-vendor-category"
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
              {isSubmitting ? 'Adding...' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </section>

      <section className="portal-card">
        <div className="portal-card-header">
          <h2 className="portal-card-title">
            Supplier Directory ({filtered.length})
          </h2>
          <input
            aria-label="Search vendors"
            className="auth-input"
            style={{ maxWidth: 240 }}
            type="text"
            placeholder="Search vendor or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <p className="portal-card-subtitle">Loading vendors...</p>
        ) : filtered.length === 0 ? (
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
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ id, name, email, phone, category, status: vendorStatus }) => (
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

export default Vendors;
