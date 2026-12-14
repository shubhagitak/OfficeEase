import api from './api';

export const adminService = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  getUsers: async () => {
    const { data } = await api.get('/admin/users');
    return data;
  },
};
