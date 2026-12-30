import { apiRequest } from './api';

export const getUsers = () => apiRequest('/users');

export const createUser = (userData) =>
  apiRequest('/users', {
    method: 'POST',
    body: userData,
  });

export const deleteUser = (id) =>
  apiRequest(`/users/${id}`, {
    method: 'DELETE',
  });
