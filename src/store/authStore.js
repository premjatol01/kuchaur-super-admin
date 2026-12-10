import { create } from 'zustand';
import { authAPI } from '../api/auth';

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    if (!raw || raw === 'undefined' || raw === 'null') return null;
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem('user');
    return null;
  }
};

const isTokenValid = (token) => {
  if (!token || typeof token !== 'string') return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (payload?.exp && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

const initialToken = localStorage.getItem('token');
const initialUser = getStoredUser();
const initialAuth = Boolean(
  isTokenValid(initialToken) && initialUser?.role === 'super_admin'
);

if (!initialAuth && (initialToken || initialUser)) {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

const useAuthStore = create((set) => ({
  user: initialAuth ? initialUser : null,
  token: initialAuth ? initialToken : null,
  isAuthenticated: initialAuth,
  isLoading: false,
  error: null,

  login: async (email, password, rememberMe = false) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login({ email, password, rememberMe });

      const payload = response?.data || response;
      const { user, token } = payload || {};

      if (!token || !user) {
        throw new Error(response?.message || 'Invalid login response from server');
      }

      if (user.role !== 'super_admin') {
        throw new Error('Access denied. Super Admin credentials are required.');
      }

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return response;
    } catch (err) {
      set({
        error: err.message || 'Login failed',
        isLoading: false,
      });
      throw err;
    }
  },

  logout: async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API failed', error);
    } finally {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      set({ user: null, token: null, isAuthenticated: false, error: null });
    }
  },
}));

export default useAuthStore;
