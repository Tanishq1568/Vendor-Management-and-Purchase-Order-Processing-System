import {
  createPurchaseOrder,
  findPurchaseOrderById,
  getProcurementOverview,
  listApprovedRequestsReadyForPO,
  listPurchaseOrders,
  updatePurchaseOrderStatus,
} from '../models/purchaseOrderModel.js';

const ALLOWED_PO_STATUSES = ['draft', 'issued', 'in_transit', 'delivered', 'cancelled'];

export const getSummary = async (req, res) => {
  try {
    const overview = await getProcurementOverview();
    return res.status(200).json(overview);
  } catch (error) {
    console.error('Procurement summary error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading procurement dashboard.' });
  }
};

export const getApprovedRequests = async (req, res) => {
  try {
    const requests = await listApprovedRequestsReadyForPO();
    return res.status(200).json({ requests });
  } catch (error) {
    console.error('Approved requests for PO error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading approved requests.' });
  }
};

export const getOrders = async (req, res) => {
  try {
    const status = req.query.status || 'all';
    if (status !== 'all' && !ALLOWED_PO_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status filter. Allowed: ${ALLOWED_PO_STATUSES.join(', ')}.`,
      });
    }

    const orders = await listPurchaseOrders(status);
    return res.status(200).json({ orders });
  } catch (error) {
    console.error('Get purchase orders error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while fetching purchase orders.' });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId)) {
      return res.status(400).json({ message: 'Invalid purchase order ID.' });
    }

    const order = await findPurchaseOrderById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Purchase order not found.' });
    }

    return res.status(200).json({ order });
  } catch (error) {
    console.error('Get purchase order error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading purchase order.' });
  }
};

export const addOrder = async (req, res) => {
  try {
    const {
      requestId,
      vendorId,
      status = 'issued',
      expectedDeliveryDate,
      notes = '',
      items,
    } = req.body;

    if (!vendorId || !Number.isInteger(Number(vendorId))) {
      return res.status(400).json({ message: 'Please select a valid vendor.' });
    }

    if (!ALLOWED_PO_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid PO status. Allowed: ${ALLOWED_PO_STATUSES.join(', ')}.`,
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: 'At least one line item is required.' });
    }

    for (const item of items) {
      const qty = Number(item.quantity);
      const price = Number(item.unitPrice);
      if (
        !item.itemName?.trim() ||
        !Number.isInteger(qty) ||
        qty < 1 ||
        Number.isNaN(price) ||
        price < 0
      ) {
        return res.status(400).json({
          message:
            'Each line item requires a name, quantity >= 1, and unit price >= 0.',
        });
      }
    }

    const order = await createPurchaseOrder({
      requestId: requestId ? Number(requestId) : null,
      vendorId: Number(vendorId),
      createdBy: req.user.id,
      status,
      expectedDeliveryDate: expectedDeliveryDate || null,
      notes: notes.trim(),
      items,
    });

    return res.status(201).json({
      message: `Purchase order ${order.poNumber} created successfully.`,
      order,
    });
  } catch (error) {
    console.error('Create purchase order error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while creating purchase order.' });
  }
};

export const changeOrderStatus = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(orderId)) {
      return res.status(400).json({ message: 'Invalid purchase order ID.' });
    }

    if (!ALLOWED_PO_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed: ${ALLOWED_PO_STATUSES.join(', ')}.`,
      });
    }

    const order = await updatePurchaseOrderStatus(orderId, status);
    if (!order) {
      return res.status(404).json({ message: 'Purchase order not found.' });
    }

    return res.status(200).json({
      message: `Purchase order ${order.poNumber} updated to ${status}.`,
      order,
    });
  } catch (error) {
    console.error('Update PO status error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while updating purchase order.' });
  }
};
