import { apiRequest } from './api';

export const getMyRequests = () => apiRequest('/requests/my');

export const getMySummary = () => apiRequest('/requests/my/summary');

export const getRequestById = (id) => apiRequest(`/requests/${id}`);

export const createRequest = (payload) =>
  apiRequest('/requests', {
    method: 'POST',
    body: payload,
  });

export const cancelRequest = (id) =>
  apiRequest(`/requests/${id}/cancel`, {
    method: 'PATCH',
  });
