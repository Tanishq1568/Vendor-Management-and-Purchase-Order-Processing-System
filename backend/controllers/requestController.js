import {
  cancelPurchaseRequest,
  createPurchaseRequest,
  findRequestById,
  getEmployeeRequestSummary,
  listRequestsByUser,
} from '../models/requestModel.js';

const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];

export const getMyRequests = async (req, res) => {
  try {
    const requests = await listRequestsByUser(req.user.id);
    return res.status(200).json({ requests });
  } catch (error) {
    console.error('Get my requests error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while fetching your requests.' });
  }
};

export const getMySummary = async (req, res) => {
  try {
    const summary = await getEmployeeRequestSummary(req.user.id);
    return res.status(200).json(summary);
  } catch (error) {
    console.error('Get employee summary error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading employee dashboard.' });
  }
};

export const getRequestById = async (req, res) => {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId)) {
      return res.status(400).json({ message: 'Invalid request ID.' });
    }

    const request = await findRequestById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Purchase request not found.' });
    }

    const canAccess =
      request.userId === req.user.id ||
      ['admin', 'manager', 'procurement'].includes(req.user.role);

    if (!canAccess) {
      return res
        .status(403)
        .json({ message: 'Forbidden: cannot view this request.' });
    }

    return res.status(200).json({ request });
  } catch (error) {
    console.error('Get request details error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading request details.' });
  }
};

export const addRequest = async (req, res) => {
  try {
    const {
      title,
      departmentId,
      vendorId,
      priority = 'medium',
      neededBy,
      description = '',
      items,
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ message: 'Request title is required.' });
    }

    if (!ALLOWED_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        message: `Invalid priority. Allowed: ${ALLOWED_PRIORITIES.join(', ')}.`,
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

    const request = await createPurchaseRequest({
      userId: req.user.id,
      departmentId: departmentId ? Number(departmentId) : null,
      vendorId: vendorId ? Number(vendorId) : null,
      title: title.trim(),
      description: description.trim(),
      priority,
      neededBy: neededBy || null,
      items,
    });

    return res.status(201).json({
      message: 'Purchase request submitted successfully.',
      request,
    });
  } catch (error) {
    console.error('Create request error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while creating purchase request.' });
  }
};

export const cancelMyRequest = async (req, res) => {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId)) {
      return res.status(400).json({ message: 'Invalid request ID.' });
    }

    const updated = await cancelPurchaseRequest(requestId, req.user.id);
    if (!updated) {
      return res.status(400).json({
        message: 'Only your pending purchase requests can be cancelled.',
      });
    }

    return res.status(200).json({
      message: 'Purchase request cancelled.',
      request: updated,
    });
  } catch (error) {
    console.error('Cancel request error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while cancelling request.' });
  }
};
