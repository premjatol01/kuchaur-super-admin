import axiosClient from './axiosClient';

export const extractCatalog = (res) => {
  const raw = res?.data?.packages
    ? res.data
    : res?.data?.data?.packages
    ? res.data.data
    : Array.isArray(res?.data)
    ? { packages: res.data }
    : Array.isArray(res)
    ? { packages: res }
    : res?.packages
    ? res
    : {};

  return {
    packages: Array.isArray(raw.packages) ? raw.packages : [],
    durations: Array.isArray(raw.durations) ? raw.durations : [],
    trialDuration: raw.trialDuration || null,
  };
};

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
  createPackage: async (data) => {
    return await axiosClient.post('/packages', data);
  },
  deletePackage: async (id) => {
    return await axiosClient.delete(`/packages/${id}`);
  },
  getVersions: async (id) => {
    return await axiosClient.get(`/packages/${id}/versions`);
  },
  updatePackage: async (id, data) => {
    return await axiosClient.put(`/packages/${id}`, data);
  },
  toggleStatus: async (id) => {
    return await axiosClient.patch(`/packages/${id}/status`);
  },
};
