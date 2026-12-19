import {
  createVendor,
  deleteVendorById,
  listVendors,
  updateVendorStatus,
} from '../models/vendorModel.js';

const ALLOWED_STATUSES = ['active', 'pending', 'inactive'];

export const getVendors = async (req, res) => {
  try {
    const vendors = await listVendors();
    return res.status(200).json({ vendors });
  } catch (error) {
    console.error('Get vendors error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while fetching vendors.' });
  }
};

export const addVendor = async (req, res) => {
  try {
    const {
      name,
      email,
      phone = '',
      category = 'General',
      status = 'active',
    } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res
        .status(400)
        .json({ message: 'Vendor name and email are required.' });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const vendor = await createVendor({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      category: category.trim() || 'General',
      status,
    });

    return res.status(201).json({
      message: 'Vendor added successfully.',
      vendor,
    });
  } catch (error) {
    console.error('Create vendor error:', error);
    return res.status(500).json({ message: 'Server error while creating vendor.' });
  }
};

export const changeVendorStatus = async (req, res) => {
  try {
    const vendorId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(vendorId)) {
      return res.status(400).json({ message: 'Invalid vendor ID.' });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const vendor = await updateVendorStatus(vendorId, status);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found.' });
    }

    return res.status(200).json({
      message: 'Vendor status updated.',
      vendor,
    });
  } catch (error) {
    console.error('Update vendor status error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while updating vendor.' });
  }
};

export const removeVendor = async (req, res) => {
  try {
    const vendorId = Number(req.params.id);
    if (!Number.isInteger(vendorId)) {
      return res.status(400).json({ message: 'Invalid vendor ID.' });
    }

    const deleted = await deleteVendorById(vendorId);
    if (!deleted) {
      return res.status(404).json({ message: 'Vendor not found.' });
    }

    return res.status(200).json({ message: 'Vendor deleted successfully.' });
  } catch (error) {
    console.error('Delete vendor error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while deleting vendor.' });
  }
};
