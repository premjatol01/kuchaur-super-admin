import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import NotificationDropdown from "./NotificationDropdown";

const ROUTE_TITLES = {
  "/": { title: "Platform overview", desc: "Live subscriptions, restaurants, orders and leads" },
  "/master-menu": { title: "Master menu", desc: "Manage global menu items and categories" },
  "/restaurants": { title: "Restaurants", desc: "Manage all onboarded restaurants" },
  "/leads": { title: "Leads", desc: "Track and convert restaurant prospects" },
  "/packages": { title: "Plans", desc: "What restaurants can buy, with modules, table limits and prices" },
  "/modules": { title: "Modules", desc: "Parts of the restaurant admin that plans switch on" },
  "/billing": { title: "Billing", desc: "Invoices, payments and Razorpay" },
  "/subscriptions": { title: "Subscriptions", desc: "Track active restaurant subscriptions and renewals" },
  "/qr-config": { title: "QR configuration", desc: "Manage QR code templates and scan layout" },
  "/biz-growth": { title: "Biz growth", desc: "Curate learning resources for restaurant owners" },
  "/settings": { title: "Platform settings", desc: "Global configuration, branding and maintenance mode" },
  "/profile": { title: "Account profile", desc: "Manage administrator credentials and security" },
};

export default function Header({ onOpenMobileMenu }) {
  const location = useLocation();
  const current = ROUTE_TITLES[location.pathname] || { title: "Super Admin", desc: "" };

  return (
    <header className="h-16 bg-surface border-b border-theme flex items-center justify-between gap-4 px-4 sm:px-6 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden h-9 w-9 rounded-lg flex items-center justify-center text-secondary hover:text-theme hover:bg-surface-raised transition-colors duration-150 cursor-pointer shrink-0"
        >
          <Menu size={18} strokeWidth={1.5} />
        </button>

        <div className="min-w-0">
          <h1 className="text-theme font-medium text-base sm:text-lg leading-tight truncate">
            {current.title}
          </h1>
          {current.desc && (
            <p className="text-xs text-muted truncate mt-0.5 hidden sm:block">
              {current.desc}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <NotificationDropdown />
      </div>
    </header>
  );
}