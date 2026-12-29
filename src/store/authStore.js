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

const LAST_ACTIVITY_KEY = 'super_admin_last_activity';
const REMEMBER_KEY = 'super_admin_remember';
const REFRESH_TOKEN_KEY = 'super_admin_refresh_token';
const INACTIVITY_LIMIT_MS = 3 * 24 * 60 * 60 * 1000;

const clearStoredSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem(REMEMBER_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(LAST_ACTIVITY_KEY);
};

const isSessionExpiredByActivity = () => {
  const remember = localStorage.getItem(REMEMBER_KEY) === 'true';
  if (!remember) return false;
  const last = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || 0);
  return Boolean(last && Date.now() - last >= INACTIVITY_LIMIT_MS);
};

const initialToken = localStorage.getItem('token');
const initialUser = getStoredUser();
const initialRemember = localStorage.getItem(REMEMBER_KEY) === 'true';
const initialRefresh = localStorage.getItem(REFRESH_TOKEN_KEY);
const initialAuth = Boolean(
  initialUser?.role === 'super_admin' &&
    !isSessionExpiredByActivity() &&
    (isTokenValid(initialToken) || (initialRemember && initialRefresh))
);

if (!initialAuth && (initialToken || initialUser || initialRefresh)) {
  clearStoredSession();
}

const useAuthStore = create((set) => ({
  user: initialAuth ? initialUser : null,
  token: initialAuth ? initialToken : null,
  isAuthenticated: initialAuth,
  isLoading: false,
  error: null,

  setRefreshedSession: ({ token, refreshToken, user }) => {
    if (token) localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    if (user) localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
    set((state) => ({
      token: token || state.token,
      user: user || state.user,
      isAuthenticated: true,
    }));
  },

  login: async (email, password, rememberMe = false) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login({ email, password, rememberMe });

      const payload = response?.data || response;
      const { user, token, refreshToken } = payload || {};

      if (!token || !user) {
        throw new Error(response?.message || 'Invalid login response from server');
      }

      if (user.role !== 'super_admin') {
        throw new Error('Access denied. Super Admin credentials are required.');
      }

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);
      localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
      if (rememberMe) {
        localStorage.setItem(REMEMBER_KEY, 'true');
        if (refreshToken) {
          localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        }
      } else {
        localStorage.setItem(REMEMBER_KEY, 'false');
        localStorage.removeItem(REFRESH_TOKEN_KEY);
      }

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
    const currentRefresh = localStorage.getItem(REFRESH_TOKEN_KEY);
    try {
      await authAPI.logout(currentRefresh ? { refreshToken: currentRefresh } : undefined);
    } catch (error) {
      console.error('Logout API failed', error);
    } finally {
      clearStoredSession();
      set({ user: null, token: null, isAuthenticated: false, error: null });
    }
  },
}));

export default useAuthStore;
