import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Store,
  ClipboardList,
  Package,
  Blocks,
  ReceiptIndianRupee,
  CreditCard,
  QrCode,
  ChevronLeft,
  ChevronRight,
  User,
  Settings,
  LogOut,
  Utensils,
  X,
  Loader2,
} from "lucide-react";
import useAuthStore from "../store/authStore";
import { useAsyncAction } from "../utils/useAsyncAction";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/" },
      { label: "Restaurants", icon: Store, path: "/restaurants" },
      { label: "Leads", icon: ClipboardList, path: "/leads" },
    ],
  },
  {
    label: "Plans & billing",
    items: [
      { label: "Subscriptions", icon: CreditCard, path: "/subscriptions" },
      { label: "Plans", icon: Package, path: "/packages" },
      { label: "Modules", icon: Blocks, path: "/modules" },
      { label: "Billing", icon: ReceiptIndianRupee, path: "/billing" },
      { label: "Master Menu", icon: Utensils, path: "/master-menu" },
    ],
  },
  {
    label: "Configuration",
    items: [
      { label: "QR Config", icon: QrCode, path: "/qr-config" },
    ],
  },
];

export default function Sidebar({ mobileOpen = false, onClose }) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const logout = useAuthStore((state) => state.logout);
  const { isBusy, run } = useAsyncAction();

  const isProfileActive = location.pathname.startsWith("/profile");
  const isSettingsActive = location.pathname.startsWith("/settings");

  const handleNavClick = (path) => {
    if (path) navigate(path);
    onClose?.();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 lg:static lg:z-auto flex flex-col h-screen bg-surface border-r border-theme transition-[width,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-16 w-64" : "w-64"}`}
      >
        {/* Sidebar Header */}
        <div className="h-16 shrink-0 flex items-center justify-between px-4 border-b border-theme">
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="hidden lg:flex w-8 h-8 mx-auto rounded-lg bg-surface-raised border border-theme items-center justify-center text-secondary hover:text-theme transition-colors duration-150 cursor-pointer"
            >
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-primary shrink-0 flex items-center justify-center text-white font-medium text-xs">
                KA
              </div>
              <div className="min-w-0">
                <span className="font-medium text-theme text-sm tracking-[-0.01em] block truncate">
                  KuchAur
                </span>
                <span className="text-[11px] text-muted block leading-none">
                  Super Admin
                </span>
              </div>
            </div>
          )}

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="hidden lg:flex p-1.5 rounded-lg text-secondary hover:text-theme hover:bg-surface-raised transition-colors duration-150 cursor-pointer shrink-0"
            >
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-secondary hover:text-theme hover:bg-surface-raised transition-colors cursor-pointer"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Grouped Navigation (36px row height, aligned 16px icon box) */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group, groupIdx) => (
            <div key={group.label} className={groupIdx > 0 ? "mt-6" : ""}>
              {!collapsed && (
                <p className="px-2.5 mb-2 text-xs font-medium text-muted">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ label, icon: Icon, path }) => (
                  <NavLink
                    key={path}
                    to={path}
                    end={path === "/"}
                    onClick={() => onClose?.()}
                    title={collapsed ? label : undefined}
                    className={({ isActive }) =>
                      `h-9 flex items-center gap-2.5 px-2.5 rounded-lg text-sm transition-colors duration-150 ${
                        collapsed ? "lg:justify-center lg:px-0" : ""
                      } ${
                        isActive
                          ? "bg-surface-raised text-theme font-medium"
                          : "text-secondary hover:text-theme hover:bg-surface-raised/60 font-normal"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="w-4 h-4 flex items-center justify-center shrink-0">
                          <Icon
                            size={16}
                            strokeWidth={1.5}
                            className={isActive ? "text-primary" : "text-muted"}
                          />
                        </span>
                        <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>
                          {label}
                        </span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Utility Row */}
        <div
          className={`border-t border-theme p-3 flex ${
            collapsed
              ? "lg:flex-col lg:items-center gap-2"
              : "items-center gap-2"
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick("/profile")}
            title="Profile"
            aria-label="Profile"
            className={`h-9 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors duration-150 cursor-pointer ${
              collapsed ? "flex-1 px-2.5 lg:flex-none lg:w-9 lg:px-0" : "flex-1 px-2.5"
            } ${
              isProfileActive
                ? "bg-surface-raised text-theme font-medium"
                : "text-secondary hover:text-theme hover:bg-surface-raised/60"
            }`}
          >
            <User size={16} strokeWidth={1.5} className={isProfileActive ? "text-primary" : ""} />
            <span className={`text-xs ${collapsed ? "lg:hidden" : ""}`}>Profile</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick("/settings")}
            title="Settings"
            aria-label="Settings"
            className={`h-9 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors duration-150 cursor-pointer ${
              collapsed ? "flex-1 px-2.5 lg:flex-none lg:w-9 lg:px-0" : "flex-1 px-2.5"
            } ${
              isSettingsActive
                ? "bg-surface-raised text-theme font-medium"
                : "text-secondary hover:text-theme hover:bg-surface-raised/60"
            }`}
          >
            <Settings size={16} strokeWidth={1.5} className={isSettingsActive ? "text-primary" : ""} />
            <span className={`text-xs ${collapsed ? "lg:hidden" : ""}`}>Settings</span>
          </button>

          <button
            type="button"
            disabled={isBusy("logout")}
            onClick={() =>
              run("logout", async () => {
                onClose?.();
                await logout();
                navigate("/login", { replace: true });
              })
            }
            title="Sign out"
            aria-label="Sign out"
            className="h-9 w-9 shrink-0 rounded-lg flex items-center justify-center text-muted hover:text-red-600 hover:bg-red-500/10 transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isBusy("logout") ? (
              <Loader2 size={16} strokeWidth={1.5} className="animate-spin text-red-600" />
            ) : (
              <LogOut size={16} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}