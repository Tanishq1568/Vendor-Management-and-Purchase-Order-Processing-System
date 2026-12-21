import { apiRequest } from './api';

export const getManagerSummary = () => apiRequest('/approvals/summary');

export const getApprovalsByStatus = (status = 'pending') =>
  apiRequest(`/approvals?status=${encodeURIComponent(status)}`);

export const getApprovalDetails = (requestId) =>
  apiRequest(`/approvals/${requestId}`);

export const decideApproval = (requestId, payload) =>
  apiRequest(`/approvals/${requestId}/decide`, {
    method: 'POST',
    body: payload,
  });
