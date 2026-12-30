import { apiRequest } from './api';

export const getProcurementSummary = () =>
  apiRequest('/purchase-orders/summary');

export const getApprovedRequestsForPO = () =>
  apiRequest('/purchase-orders/approved-requests');

export const getPurchaseOrders = (status = 'all') =>
  apiRequest(`/purchase-orders?status=${encodeURIComponent(status)}`);

export const getPurchaseOrderById = (id) =>
  apiRequest(`/purchase-orders/${id}`);

export const createPurchaseOrder = (payload) =>
  apiRequest('/purchase-orders', {
    method: 'POST',
    body: payload,
  });

export const updatePurchaseOrderStatus = (id, status) =>
  apiRequest(`/purchase-orders/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });

export const getDeliveries = () => apiRequest('/deliveries');

export const updateDeliveryTracking = (purchaseOrderId, payload) =>
  apiRequest(`/deliveries/${purchaseOrderId}`, {
    method: 'PUT',
    body: payload,
  });
