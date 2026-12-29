import axios from 'axios';

import { getApiUrl } from '../utils/network';

const baseURL = getApiUrl();




const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For sending cookies
});

// Interceptor to add auth token if stored in local storage
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Allow browser to automatically set Content-Type with boundary for FormData
    if (config.data instanceof FormData) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
      } else {
        delete config.headers['Content-Type'];
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const clearAndRedirectToLogin = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('super_admin_remember');
  localStorage.removeItem('super_admin_refresh_token');
  localStorage.removeItem('super_admin_last_activity');
  if (window.location.pathname !== '/login') {
    window.location.replace('/login');
  }
};

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  failedQueue = [];
};

// Interceptor for handling errors globally (like 401 unauthorized)
axiosClient.interceptors.response.use(
  (response) => {
    return response.data; // Return only data
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (status === 401 && originalRequest) {
      if (
        originalRequest.url?.includes('/auth/refresh-token') ||
        originalRequest.url?.includes('/auth/login') ||
        originalRequest._retry
      ) {
        clearAndRedirectToLogin();
        return Promise.reject(error.response?.data || new Error(error.message));
      }

      const remember = localStorage.getItem('super_admin_remember') === 'true';
      const refreshToken = localStorage.getItem('super_admin_refresh_token');
      const lastActivity = Number(localStorage.getItem('super_admin_last_activity') || 0);
      const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

      if (!remember || !refreshToken || (lastActivity && Date.now() - lastActivity >= THREE_DAYS_MS)) {
        clearAndRedirectToLogin();
        return Promise.reject(error.response?.data || new Error(error.message));
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return axiosClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${baseURL}/auth/refresh-token`,
          { refreshToken },
          { withCredentials: true }
        );
        const newAccessToken = res.data?.data?.token;
        const newRefreshToken = res.data?.data?.refreshToken;
        if (!newAccessToken) {
          throw new Error('Missing refreshed token');
        }
        localStorage.setItem('token', newAccessToken);
        localStorage.setItem('super_admin_last_activity', String(Date.now()));
        if (newRefreshToken) {
          localStorage.setItem('super_admin_refresh_token', newRefreshToken);
        }
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        processQueue(null, newAccessToken);
        return axiosClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        clearAndRedirectToLogin();
        return Promise.reject(refreshErr.response?.data || new Error(refreshErr.message));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error.response?.data || new Error(error.message));
  }
);

export default axiosClient;
