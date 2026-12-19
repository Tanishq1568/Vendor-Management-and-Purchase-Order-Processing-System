import {
  getAdminOverviewStats,
  getSystemSettings,
  listRolePermissions,
  updateRolePermissions,
  updateSystemSettings,
} from '../models/adminModel.js';

export const getAdminOverview = async (req, res) => {
  try {
    const overview = await getAdminOverviewStats();
    return res.status(200).json(overview);
  } catch (error) {
    console.error('Admin overview error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading admin dashboard.' });
  }
};

export const getRoles = async (req, res) => {
  try {
    const roles = await listRolePermissions();
    return res.status(200).json({ roles });
  } catch (error) {
    console.error('Get roles error:', error);
    return res.status(500).json({ message: 'Server error while loading roles.' });
  }
};

export const saveRolePermissions = async (req, res) => {
  try {
    const { role } = req.params;
    const { permissions } = req.body;

    if (!Array.isArray(permissions)) {
      return res.status(400).json({ message: 'Permissions must be an array.' });
    }

    const updated = await updateRolePermissions(role, permissions);
    if (!updated) {
      return res.status(404).json({ message: 'Role not found.' });
    }

    return res.status(200).json({
      message: `Permissions updated for ${role}.`,
      role: updated,
    });
  } catch (error) {
    console.error('Save role permissions error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while updating role permissions.' });
  }
};

export const getSettings = async (req, res) => {
  try {
    const settings = await getSystemSettings();
    return res.status(200).json({ settings });
  } catch (error) {
    console.error('Get settings error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading system settings.' });
  }
};

export const saveSettings = async (req, res) => {
  try {
    const {
      companyName,
      currency,
      autoApproveLimit,
      emailNotifications,
      maintenanceMode,
    } = req.body;

    if (!companyName?.trim()) {
      return res.status(400).json({ message: 'Company name is required.' });
    }

    const limitValue = Number(autoApproveLimit);
    if (Number.isNaN(limitValue) || limitValue < 0) {
      return res
        .status(400)
        .json({ message: 'Auto-approve limit must be a non-negative number.' });
    }

    const settings = await updateSystemSettings({
      companyName: companyName.trim(),
      currency: (currency || 'USD').trim().toUpperCase(),
      autoApproveLimit: limitValue,
      emailNotifications: Boolean(emailNotifications),
      maintenanceMode: Boolean(maintenanceMode),
    });

    return res.status(200).json({
      message: 'System settings saved successfully.',
      settings,
    });
  } catch (error) {
    console.error('Save settings error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while saving system settings.' });
  }
};
