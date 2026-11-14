import { useLocation } from "react-router-dom";
import NotificationDropdown from "./NotificationDropdown";

const ROUTE_TITLES = {
  "/": { title: "Dashboard", desc: "Overview of platform" },
  "/master-menu": { title: "Master Menu", desc: "Manage global menu items and categories" },
  "/design-requests": { title: "Design Requests", desc: "" },
  "/restaurants": { title: "Restaurants", desc: "Manage all onboarded restaurants" },
  "/leads": { title: "Leads", desc: "Manage and track restaurant prospects" },
  "/packages": { title: "Subscription Packages", desc: "Manage available subscription tiers" },
  "/features": { title: "Feature Management", desc: "Configure features and limits" },
  "/subscriptions": { title: "Subscriptions", desc: "Track active restaurant subscriptions" },
  "/qr-config": { title: "QR Configuration", desc: "Global QR code settings" },
  "/biz-growth": { title: "Biz Growth", desc: "Curate learning resources, videos, and articles for restaurant owners" },
  "/settings": { title: "Platform Settings", desc: "Manage global platform configuration, branding & maintenance mode" },
  "/profile": { title: "Super Admin Profile", desc: "Manage super-admin credentials, personal address & security" },
};

export default function Header() {
  const location = useLocation();
  const current = ROUTE_TITLES[location.pathname] || { title: "Super Admin Panel", desc: "" };

  return (
    <header className="h-16 bg-surface border-b border-theme flex items-center justify-between px-6 shrink-0">
      <div>
        <h1 className="text-theme font-semibold text-lg leading-tight">{current.title}</h1>
        {current.desc && <p className="text-xs text-secondary">{current.desc}</p>}
      </div>

      <div className="flex items-center gap-2">
        <NotificationDropdown />
      </div>
    </header>
  );
}