import axiosClient from './axiosClient';

export const authAPI = {
  login: async (credentials) => {
    return await axiosClient.post('/auth/login', { ...credentials, portal: 'super_admin' });
  },
  logout: async () => {
    return await axiosClient.post('/auth/logout');
  }
};
