import { apiRequest } from './api';

export const register = (userData) =>
  apiRequest('/auth/register', {
    method: 'POST',
    body: userData,
  });

export const login = (credentials) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: credentials,
  });

export const forgotPassword = (payload) =>
  apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: payload,
  });

export const resetPassword = (payload) =>
  apiRequest('/auth/reset-password', {
    method: 'POST',
    body: payload,
  });

export const getMe = () => apiRequest('/auth/me');

export const updateProfile = (payload) =>
  apiRequest('/auth/profile', {
    method: 'PUT',
    body: payload,
  });

export const changePassword = (payload) =>
  apiRequest('/auth/change-password', {
    method: 'PUT',
    body: payload,
  });
