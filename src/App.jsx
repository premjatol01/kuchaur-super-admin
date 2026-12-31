import { useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import useAuthStore from "./store/authStore";
import { getApiUrl } from "./utils/network";
import AdminLayout from "./layouts/AdminLayout";
import DashboardPage from "./pages/dashboard/DashboardPage";
import RestaurantsPage from "./pages/restaurants/RestaurantsPage";
import PackagesPage from "./pages/packages/PackagesPage";
import ModulesPage from "./pages/modules/ModulesPage";
import BillingPage from "./pages/billing/BillingPage";
import SubscriptionsPage from "./pages/subscriptions/SubscriptionsPage";
import LeadsPage from "./pages/leads/LeadsPage";
import QRConfigPage from "./pages/qr-config/QRConfigPage";
import SettingsPage from "./pages/settings/SettingsPage";
import LoginPage from "./pages/auth/LoginPage";
import MasterMenuPage from "./pages/master-menu/MasterMenuPage";
import ProfilePage from "./pages/profile/ProfilePage";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

const REMEMBER_INACTIVITY_LIMIT_MS = 3 * 24 * 60 * 60 * 1000;
const SLIDING_REFRESH_BELOW_MS = 66 * 60 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 60 * 1000;

const decodeJwtExpMs = (tokenStr) => {
  if (!tokenStr || typeof tokenStr !== "string") return null;
  try {
    const parts = tokenStr.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64))?.exp ? JSON.parse(atob(base64)).exp * 1000 : null;
  } catch {
    return null;
  }
};

export default function App() {
  const { isAuthenticated, token, setRefreshedSession, logout } = useAuthStore();
  const refreshingRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;

    const remember = localStorage.getItem("super_admin_remember") === "true";
    const expMs = decodeJwtExpMs(token);

    if (!remember) {
      if (!expMs) return undefined;
      const msRemaining = expMs - Date.now();
      if (msRemaining <= 0) {
        logout();
        return undefined;
      }
      const timer = setTimeout(() => logout(), msRemaining);
      const onResume = () => {
        const currentExp = decodeJwtExpMs(localStorage.getItem("token"));
        if (currentExp && currentExp <= Date.now()) logout();
      };
      window.addEventListener("focus", onResume);
      document.addEventListener("visibilitychange", onResume);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("focus", onResume);
        document.removeEventListener("visibilitychange", onResume);
      };
    }

    if (!localStorage.getItem("super_admin_last_activity")) {
      localStorage.setItem("super_admin_last_activity", String(Date.now()));
    }

    const slideSession = async () => {
      const refreshToken = localStorage.getItem("super_admin_refresh_token");
      if (!refreshToken || refreshingRef.current) return;
      refreshingRef.current = true;
      try {
        const res = await axios.post(
          `${getApiUrl()}/auth/refresh-token`,
          { refreshToken },
          { withCredentials: true }
        );
        const payload = res.data?.data;
        if (!payload?.token) throw new Error("No token");
        setRefreshedSession({
          token: payload.token,
          refreshToken: payload.refreshToken,
          user: payload.user,
        });
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          logout();
        }
      } finally {
        refreshingRef.current = false;
      }
    };

    let lastRecorded = Number(localStorage.getItem("super_admin_last_activity") || Date.now());
    if (Date.now() - lastRecorded >= REMEMBER_INACTIVITY_LIMIT_MS) {
      logout();
      return undefined;
    }

    const checkSession = (userInitiated = false) => {
      const now = Date.now();
      const storedLast = Number(localStorage.getItem("super_admin_last_activity") || now);
      if (now - storedLast >= REMEMBER_INACTIVITY_LIMIT_MS) {
        logout();
        return;
      }
      if (userInitiated && now - lastRecorded >= ACTIVITY_THROTTLE_MS) {
        lastRecorded = now;
        localStorage.setItem("super_admin_last_activity", String(now));
      }
      const latestExp = decodeJwtExpMs(localStorage.getItem("token"));
      if (!latestExp) return;
      const remaining = latestExp - now;
      if (remaining <= 0) {
        slideSession();
      } else if (remaining <= SLIDING_REFRESH_BELOW_MS && (userInitiated || now - storedLast < 6 * 60 * 60 * 1000)) {
        slideSession();
      }
    };

    if (expMs && expMs - Date.now() <= SLIDING_REFRESH_BELOW_MS) {
      slideSession();
    }

    const onActivity = () => checkSession(true);
    const onVisible = () => {
      if (document.visibilityState !== "hidden") checkSession(true);
    };

    const interval = setInterval(() => checkSession(false), 5 * 60 * 1000);
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity, { passive: true });
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(interval);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [isAuthenticated, token, setRefreshedSession, logout]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes (Accessible only when NOT logged in) */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* Protected Routes (Accessible only when logged in) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="/master-menu" element={<MasterMenuPage />} />
            <Route path="/restaurants" element={<RestaurantsPage />} />
            <Route path="/biz-growth" element={<Navigate to="/" replace />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/packages/new" element={<Navigate to="/packages" replace />} />
            <Route path="/modules" element={<ModulesPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/subscriptions" element={<SubscriptionsPage />} />
            <Route path="/qr-config" element={<QRConfigPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/platform-control" element={<Navigate to="/settings" replace />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
