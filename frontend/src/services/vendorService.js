import { apiRequest } from './api';

export const getVendors = () => apiRequest('/vendors');

export const createVendor = (payload) =>
  apiRequest('/vendors', {
    method: 'POST',
    body: payload,
  });

export const updateVendorStatus = (id, status) =>
  apiRequest(`/vendors/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });

export const deleteVendor = (id) =>
  apiRequest(`/vendors/${id}`, {
    method: 'DELETE',
  });
