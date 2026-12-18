import { useEffect, useState } from 'react';
import { getDepartments } from '../../services/departmentService';
import { getVendors } from '../../services/vendorService';
import { createRequest } from '../../services/requestService';

const EMPTY_ITEM = { itemName: '', quantity: 1, unitPrice: '' };

const CreateRequest = ({ onCreated, onCancel }) => {
  const [departments, setDepartments] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [form, setForm] = useState({
    title: '',
    departmentId: '',
    vendorId: '',
    priority: 'medium',
    neededBy: '',
    description: '',
  });
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [deptData, vendorData] = await Promise.all([
          getDepartments(),
          getVendors(),
        ]);
        setDepartments(deptData.departments);
        setVendors(
          vendorData.vendors.filter((vendor) => vendor.status === 'active')
        );
      } catch (error) {
        setStatus({ type: 'error', text: error.message });
      }
    };

    loadOptions();
  }, []);

  const handleFieldChange = ({ target: { name, value } }) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addItemRow = () => {
    setItems((prev) => [...prev, { ...EMPTY_ITEM }]);
  };

  const removeItemRow = (index) => {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  };

  const estimatedTotal = items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    return sum + qty * price;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setStatus({ type: 'error', text: 'Request title is required.' });
      return;
    }

    const validItems = items.map((item) => ({
      itemName: item.itemName.trim(),
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
    }));

    const hasInvalid = validItems.some(
      (item) =>
        !item.itemName ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        Number.isNaN(item.unitPrice) ||
        item.unitPrice < 0
    );

    if (hasInvalid) {
      setStatus({
        type: 'error',
        text: 'Each line item needs a name, quantity >= 1, and valid unit price.',
      });
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    try {
      const data = await createRequest({
        ...form,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        vendorId: form.vendorId ? Number(form.vendorId) : null,
        items: validItems,
      });

      onCreated?.(data.request.id);
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Create Purchase Request</h1>
          <p className="portal-page-subtitle">
            Submit items needed for approval and procurement.
          </p>
        </div>
        {onCancel && (
          <button type="button" className="portal-btn-outline" onClick={onCancel}>
            Back to My Requests
          </button>
        )}
      </div>

      <section className="portal-card">
        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="portal-form-grid">
            <div className="auth-field portal-form-full">
              <label className="auth-label" htmlFor="req-title">
                Request Title
              </label>
              <input
                id="req-title"
                name="title"
                className="auth-input"
                type="text"
                placeholder="e.g., Office Laptops & Monitors"
                value={form.title}
                onChange={handleFieldChange}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="req-dept">
                Department
              </label>
              <select
                id="req-dept"
                name="departmentId"
                className="auth-input"
                value={form.departmentId}
                onChange={handleFieldChange}
              >
                <option value="">Select Department</option>
                {departments.map(({ id, name, code }) => (
                  <option key={id} value={id}>
                    {name} ({code})
                  </option>
                ))}
              </select>
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="req-vendor">
                Preferred Vendor (Optional)
              </label>
              <select
                id="req-vendor"
                name="vendorId"
                className="auth-input"
                value={form.vendorId}
                onChange={handleFieldChange}
              >
                <option value="">Any Approved Vendor</option>
                {vendors.map(({ id, name, category }) => (
                  <option key={id} value={id}>
                    {name} ({category})
                  </option>
                ))}
              </select>
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="req-priority">
                Priority
              </label>
              <select
                id="req-priority"
                name="priority"
                className="auth-input"
                value={form.priority}
                onChange={handleFieldChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="req-date">
                Needed By (Optional)
              </label>
              <input
                id="req-date"
                name="neededBy"
                className="auth-input"
                type="date"
                value={form.neededBy}
                onChange={handleFieldChange}
              />
            </div>

            <div className="auth-field portal-form-full">
              <label className="auth-label" htmlFor="req-desc">
                Notes / Justification
              </label>
              <textarea
                id="req-desc"
                name="description"
                className="auth-input"
                rows="3"
                placeholder="Explain why these items are needed..."
                value={form.description}
                onChange={handleFieldChange}
              />
            </div>
          </div>

          <div className="portal-card-header" style={{ marginTop: 22 }}>
            <div>
              <h2 className="portal-card-title">Line Items</h2>
              <p className="portal-card-subtitle">
                Estimated Total: ${estimatedTotal.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <button
              type="button"
              className="portal-btn-outline"
              onClick={addItemRow}
            >
              + Add Item
            </button>
          </div>

          {items.map((item, index) => (
            <div key={index} className="portal-item-row">
              <div className="auth-field">
                <label className="auth-label" htmlFor={`item-name-${index}`}>
                  Item Name
                </label>
                <input
                  id={`item-name-${index}`}
                  className="auth-input"
                  type="text"
                  placeholder="27-inch Monitor"
                  value={item.itemName}
                  onChange={(e) =>
                    handleItemChange(index, 'itemName', e.target.value)
                  }
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor={`item-qty-${index}`}>
                  Qty
                </label>
                <input
                  id={`item-qty-${index}`}
                  className="auth-input"
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(index, 'quantity', e.target.value)
                  }
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor={`item-price-${index}`}>
                  Unit Price ($)
                </label>
                <input
                  id={`item-price-${index}`}
                  className="auth-input"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="250"
                  value={item.unitPrice}
                  onChange={(e) =>
                    handleItemChange(index, 'unitPrice', e.target.value)
                  }
                  required
                />
              </div>

              <button
                type="button"
                className="portal-btn-danger"
                onClick={() => removeItemRow(index)}
                disabled={items.length === 1}
              >
                Remove
              </button>
            </div>
          ))}

          <div className="portal-actions">
            <button
              type="submit"
              className="portal-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
};

export default CreateRequest;
