const LOCAL_ORIGIN_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i;
const DEFAULT_PROD_API_URL =
  'https://vendor-management-and-purchase-orde.vercel.app/api';

const normalizeApiBase = (url) => {
  const cleaned = url.replace(/\/+$/, '');
  if (cleaned === '/api' || cleaned.endsWith('/api')) {
    return cleaned;
  }
  return `${cleaned}/api`;
};

const getApiBaseUrl = () => {
  const configured = import.meta.env.VITE_API_URL?.trim();

  if (import.meta.env.DEV) {
    if (!configured || LOCAL_ORIGIN_REGEX.test(configured)) {
      return '/api';
    }
    return normalizeApiBase(configured);
  }

  if (
    configured &&
    configured !== '/api' &&
    !LOCAL_ORIGIN_REGEX.test(configured)
  ) {
    return normalizeApiBase(configured);
  }

  if (
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname)
  ) {
    return 'http://localhost:5000/api';
  }

  return DEFAULT_PROD_API_URL;
};

const API_BASE_URL = getApiBaseUrl();

export const apiRequest = async (endpoint, options = {}) => {
  const token =
    localStorage.getItem('token') || sessionStorage.getItem('token');
  const { headers: customHeaders, body, ...restOptions } = options;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...restOptions,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...customHeaders,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error(
      'Unable to reach the server. Check your connection and backend API URL.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const fallbackMessage =
      response.status === 405
        ? 'API endpoint returned 405. Set VITE_API_URL to your deployed backend URL in Vercel and redeploy.'
        : 'Something went wrong. Please try again.';
    const error = new Error(data.message || fallbackMessage);
    error.status = response.status;
    throw error;
  }

  return data;
};
