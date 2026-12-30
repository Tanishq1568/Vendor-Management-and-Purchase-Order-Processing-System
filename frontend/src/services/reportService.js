import { apiRequest } from './api';

export const getProcurementReports = () => apiRequest('/reports/procurement');
