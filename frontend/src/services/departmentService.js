import { apiRequest } from './api';

export const getDepartments = () => apiRequest('/departments');

export const createDepartment = (payload) =>
  apiRequest('/departments', {
    method: 'POST',
    body: payload,
  });

export const deleteDepartment = (id) =>
  apiRequest(`/departments/${id}`, {
    method: 'DELETE',
  });
