import axiosClient from './axiosClient';

export const packagesAPI = {
  getCatalog: async (params) => {
    return await axiosClient.get('/packages/catalog', { params });
  },
  getPackages: async (params) => {
    return await axiosClient.get('/packages', { params });
  },
  getPackage: async (id) => {
    return await axiosClient.get(`/packages/${id}`);
  },
  updatePackage: async (id, data) => {
    return await axiosClient.put(`/packages/${id}`, data);
  },
  toggleStatus: async (id) => {
    return await axiosClient.patch(`/packages/${id}/status`);
  },
};
