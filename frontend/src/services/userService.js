import { apiRequest } from './api';

export const getUsers = () => apiRequest('/users');

export const createUser = (userData) =>
  apiRequest('/users', {
    method: 'POST',
    body: userData,
  });
