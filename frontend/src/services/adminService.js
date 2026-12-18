import { apiRequest } from './api';

export const getAdminOverview = () => apiRequest('/admin/overview');

export const getRolePermissions = () => apiRequest('/admin/roles');

export const saveRolePermissions = (role, permissions) =>
  apiRequest(`/admin/roles/${role}`, {
    method: 'PUT',
    body: { permissions },
  });

export const getSystemSettings = () => apiRequest('/admin/settings');

export const saveSystemSettings = (settings) =>
  apiRequest('/admin/settings', {
    method: 'PUT',
    body: settings,
  });
