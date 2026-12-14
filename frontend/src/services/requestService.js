import api from './api';

export const requestService = {
  create: async (payload) => {
    const { data } = await api.post('/requests', payload);
    return data;
  },
  getMyRequests: async (params = {}) => {
    const { data } = await api.get('/requests/my', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/requests/${id}`);
    return data;
  },
  getAll: async (params = {}) => {
    const { data } = await api.get('/requests', { params });
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await api.patch(`/requests/${id}/status`, payload);
    return data;
  },
};
