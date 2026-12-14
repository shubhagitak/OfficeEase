import api from './api';

export const supplyService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/supplies', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/supplies/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/supplies', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/supplies/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/supplies/${id}`);
    return data;
  },
};
