import api from './axiosClient';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const userApi = {
  updateProfile: (data) => api.patch('/users/profile', data),
  changePassword: (data) => api.patch('/users/password', data),
};

export const bankApi = {
  list: () => api.get('/banks'),
  create: (data) => api.post('/banks', data),
  update: (id, data) => api.patch(`/banks/${id}`, data),
  remove: (id) => api.delete(`/banks/${id}`),
};

export const loanApi = {
  list: () => api.get('/loans'),
  create: (data) => api.post('/loans', data),
  update: (id, data) => api.patch(`/loans/${id}`, data),
  remove: (id) => api.delete(`/loans/${id}`),
  markPaid: (id) => api.patch(`/loans/${id}/mark-paid`),
};

export const creditCardApi = {
  list: () => api.get('/credit-cards'),
  create: (data) => api.post('/credit-cards', data),
  update: (id, data) => api.patch(`/credit-cards/${id}`, data),
  remove: (id) => api.delete(`/credit-cards/${id}`),
};

export const debitCardApi = {
  list: () => api.get('/debit-cards'),
  create: (data) => api.post('/debit-cards', data),
  update: (id, data) => api.patch(`/debit-cards/${id}`, data),
  remove: (id) => api.delete(`/debit-cards/${id}`),
};

export const transactionApi = {
  list: (params) => api.get('/transactions', { params }),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.patch(`/transactions/${id}`, data),
  remove: (id) => api.delete(`/transactions/${id}`),
};

export const dashboardApi = {
  summary: () => api.get('/dashboard/summary'),
};

export const reportApi = {
  monthly: (month) => api.get('/reports/monthly', { params: { month } }),
  trend: (months) => api.get('/reports/trend', { params: { months } }),
};

export const adminApi = {
  listUsers: () => api.get('/admin/users'),
  stats: () => api.get('/admin/stats'),
  updateRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  updateStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),
};
