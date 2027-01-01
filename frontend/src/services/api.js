const LOCAL_ORIGIN_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i;

const getApiBaseUrl = () => {
  const configured = import.meta.env.VITE_API_URL?.trim();

  if (import.meta.env.DEV) {
    if (!configured || LOCAL_ORIGIN_REGEX.test(configured)) {
      return '/api';
    }
    return configured.replace(/\/+$/, '');
  }

  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname)
  ) {
    return 'http://localhost:5000/api';
  }

  return '/api';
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
    const error = new Error(
      data.message || 'Something went wrong. Please try again.'
    );
    error.status = response.status;
    throw error;
  }

  return data;
};
