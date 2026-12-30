import { useEffect, useState } from 'react';
import { getVendors } from '../../services/vendorService';
import {
  createPurchaseOrder,
  getApprovedRequestsForPO,
} from '../../services/purchaseOrderService';

const EMPTY_ITEM = { itemName: '', quantity: 1, unitPrice: '' };

const CreatePurchaseOrder = ({ preselectedRequest, onCreated, onCancel }) => {
  const [vendors, setVendors] = useState([]);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [form, setForm] = useState({
    requestId: preselectedRequest?.id ? String(preselectedRequest.id) : '',
    vendorId: preselectedRequest?.vendorId ? String(preselectedRequest.vendorId) : '',
    status: 'issued',
    expectedDeliveryDate: '',
    notes: preselectedRequest
      ? `Generated from ${preselectedRequest.requestNumber}: ${preselectedRequest.title}`
      : '',
  });
  const [items, setItems] = useState(
    preselectedRequest?.items?.length
      ? preselectedRequest.items.map((item) => ({
          itemName: item.itemName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }))
      : [{ ...EMPTY_ITEM }]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [vendorData, reqData] = await Promise.all([
          getVendors(),
          getApprovedRequestsForPO(),
        ]);
        setVendors(
          vendorData.vendors.filter((vendor) => vendor.status === 'active')
        );
        setApprovedRequests(reqData.requests);
      } catch (err) {
        setStatus({ type: 'error', text: err.message });
      }
    };

    loadOptions();
  }, []);

  const handleRequestSelect = (requestId) => {
    const selected = approvedRequests.find(
      (item) => String(item.id) === String(requestId)
    );
    if (!selected) {
      setForm((prev) => ({ ...prev, requestId: '' }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      requestId: String(selected.id),
      vendorId: selected.vendorId ? String(selected.vendorId) : prev.vendorId,
      notes: `Generated from ${selected.requestNumber}: ${selected.title}`,
    }));

    if (selected.items?.length) {
      setItems(
        selected.items.map((item) => ({
          itemName: item.itemName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }))
      );
    }
  };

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

    if (!form.vendorId) {
      setStatus({ type: 'error', text: 'Please select an active vendor.' });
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
        text: 'Each line item requires a name, quantity >= 1, and valid unit price.',
      });
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    try {
      await createPurchaseOrder({
        requestId: form.requestId ? Number(form.requestId) : null,
        vendorId: Number(form.vendorId),
        status: form.status,
        expectedDeliveryDate: form.expectedDeliveryDate || null,
        notes: form.notes.trim(),
        items: validItems,
      });
      onCreated?.();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Create Purchase Order</h1>
          <p className="portal-page-subtitle">
            Issue a purchase order from an approved request or directly to a vendor.
          </p>
        </div>
        {onCancel && (
          <button type="button" className="portal-btn-outline" onClick={onCancel}>
            Back to Orders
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
            <div className="auth-field">
              <label className="auth-label" htmlFor="po-request">
                Approved Request (Optional)
              </label>
              <select
                id="po-request"
                className="auth-input"
                value={form.requestId}
                onChange={(e) => handleRequestSelect(e.target.value)}
              >
                <option value="">Direct Purchase Order (No Request)</option>
                {approvedRequests.map(({ id, requestNumber, title }) => (
                  <option key={id} value={id}>
                    {requestNumber} — {title}
                  </option>
                ))}
              </select>
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="po-vendor">
                Vendor
              </label>
              <select
                id="po-vendor"
                name="vendorId"
                className="auth-input"
                value={form.vendorId}
                onChange={handleFieldChange}
                required
              >
                <option value="">Select Active Vendor</option>
                {vendors.map(({ id, name, category }) => (
                  <option key={id} value={id}>
                    {name} ({category})
                  </option>
                ))}
              </select>
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="po-status">
                Initial Status
              </label>
              <select
                id="po-status"
                name="status"
                className="auth-input"
                value={form.status}
                onChange={handleFieldChange}
              >
                <option value="issued">Issued</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="po-date">
                Expected Delivery Date
              </label>
              <input
                id="po-date"
                name="expectedDeliveryDate"
                className="auth-input"
                type="date"
                value={form.expectedDeliveryDate}
                onChange={handleFieldChange}
              />
            </div>

            <div className="auth-field portal-form-full">
              <label className="auth-label" htmlFor="po-notes">
                Order Notes
              </label>
              <textarea
                id="po-notes"
                name="notes"
                className="auth-input"
                rows="2"
                placeholder="Delivery instructions or PO terms..."
                value={form.notes}
                onChange={handleFieldChange}
              />
            </div>
          </div>

          <div className="portal-card-header" style={{ marginTop: 22 }}>
            <div>
              <h2 className="portal-card-title">Order Line Items</h2>
              <p className="portal-card-subtitle">
                Order Total: ${estimatedTotal.toLocaleString(undefined, {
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
                <label className="auth-label" htmlFor={`po-item-${index}`}>
                  Item Name
                </label>
                <input
                  id={`po-item-${index}`}
                  className="auth-input"
                  type="text"
                  placeholder="Workstation Monitor"
                  value={item.itemName}
                  onChange={(e) =>
                    handleItemChange(index, 'itemName', e.target.value)
                  }
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor={`po-qty-${index}`}>
                  Qty
                </label>
                <input
                  id={`po-qty-${index}`}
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
                <label className="auth-label" htmlFor={`po-price-${index}`}>
                  Unit Price ($)
                </label>
                <input
                  id={`po-price-${index}`}
                  className="auth-input"
                  type="number"
                  min="0"
                  step="0.01"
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
              {isSubmitting ? 'Creating PO...' : 'Create Purchase Order'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
};

export default CreatePurchaseOrder;
