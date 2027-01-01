import { client } from './client.js';

export const getReports = () => client.get('/admin/reports');
export const dismissReport = id => client.delete(`/admin/reports/${id}`);
export const findAccounts = search =>
  client.get('/admin/users', { params: { search } });
export const deleteAccount = id => client.delete(`/admin/users/${id}`);
