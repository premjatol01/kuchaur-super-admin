import { getBackendOrigin } from "../../../utils/network";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, Eye, Edit2, Power, CreditCard, ToggleLeft, X, Mail, Loader2 } from "lucide-react";
import StatusBadge from "./StatusBadge";

export default function RestaurantTable({ 
  restaurants, 
  loading,
  selectedRestaurants = [], 
  onToggleSelect, 
  onToggleSelectAll,
  onView,
  onEdit,
  onToggleStatus,
  onManageSubscription,
  onManageFeatures,
  onSendInvite,
  sendingInviteId = null,
}) {
  const [dropdownMenu, setDropdownMenu] = useState(null);

  const allSelected = restaurants.length > 0 && restaurants.every(r => selectedRestaurants.includes(r._id || r.id));

  const handleToggleDropdown = (e, restaurant) => {
    e.stopPropagation();
    const rId = restaurant._id || restaurant.id;
    if (dropdownMenu?.id === rId) {
      setDropdownMenu(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const menuHeight = 250;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < menuHeight && rect.top > menuHeight;

    setDropdownMenu({
      id: rId,
      restaurant,
      top: openUpward ? rect.top - menuHeight - 4 : rect.bottom + 4,
      right: Math.max(16, window.innerWidth - rect.right),
    });
  };

  const handleActionClick = (action, restaurant) => {
    setDropdownMenu(null);
    if (typeof action === 'function') {
      action(restaurant);
    }
  };

  // Close dropdown on click outside, window scroll, or resize
  useEffect(() => {
    if (!dropdownMenu) return;

    const handleClickOutside = (event) => {
      const menuEl = document.getElementById("restaurant-actions-dropdown");
      if (menuEl && !menuEl.contains(event.target)) {
        if (event.target.closest("[data-dropdown-trigger]")) {
          return;
        }
        setDropdownMenu(null);
      }
    };

    const handleScrollOrResize = () => {
      setDropdownMenu(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [dropdownMenu]);

  if (loading) {
    return (
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-12 text-center">
        <div className="inline-block w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm text-secondary">Loading restaurants</p>
      </div>
    );
  }

  if (restaurants.length === 0) {
    return (
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-theme-faded sticky top-0 z-10 bg-theme">
              <tr>
                <th className="w-12 min-w-[48px] max-w-[48px] px-3 py-3 text-center">
                  <input type="checkbox" checked={false} onChange={() => {}} className="rounded border-theme opacity-50 cursor-not-allowed" disabled />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted min-w-[220px]">Restaurant</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-36 min-w-[140px]">Admin</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-48 min-w-[180px]">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-32 min-w-[120px]">Phone</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28 min-w-[110px]">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28 min-w-[110px]">Package</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28 min-w-[110px]">Subscription</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-24 min-w-[90px]">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28 min-w-[110px]">Created</th>
                <th className="px-3 py-3 text-center text-xs font-medium text-muted w-16 min-w-[64px]">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={11} className="px-4 py-24 text-center text-sm text-muted">
                  No restaurants found
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="border-b border-theme-faded sticky top-0 z-10 bg-theme">
            <tr>
              <th className="w-12 min-w-[48px] max-w-[48px] px-3 py-3 text-center">
                <input 
                  type="checkbox" 
                  checked={allSelected} 
                  onChange={onToggleSelectAll} 
                  className="rounded border-theme cursor-pointer accent-[var(--color-primary)]" 
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted min-w-[220px]">Restaurant</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-36 min-w-[140px]">Admin</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-48 min-w-[180px]">Email</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-32 min-w-[120px]">Phone</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28 min-w-[110px]">Location</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28 min-w-[110px]">Package</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28 min-w-[110px]">Subscription</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-24 min-w-[90px]">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28 min-w-[110px]">Created</th>
              <th className="px-3 py-3 text-center text-xs font-medium text-muted w-16 min-w-[64px]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {restaurants.map((restaurant) => {
              const rId = restaurant._id || restaurant.id;
              const isSelected = selectedRestaurants.includes(rId);
              return (
                <tr 
                  key={rId} 
                  className={`border-b border-theme-faded transition-colors duration-150 ${
                    isSelected ? "bg-surface-raised/80" : "hover:bg-surface-raised/45"
                  }`}
                >
                  <td className="w-12 min-w-[48px] max-w-[48px] px-3 py-3 text-center align-middle">
                    <input 
                      type="checkbox" 
                      checked={isSelected} 
                      onChange={() => onToggleSelect(rId)} 
                      className="rounded border-theme cursor-pointer accent-[var(--color-primary)]" 
                    />
                  </td>
                  <td className="px-4 py-3 min-w-[220px]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-surface-raised border border-theme flex items-center justify-center text-theme font-medium text-xs shrink-0 overflow-hidden">
                        {restaurant.logo ? (
                          <img 
                            src={restaurant.logo.startsWith('http') ? restaurant.logo : `${getBackendOrigin()}${restaurant.logo}`} 
                            alt={restaurant.name} 
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          (restaurant.name || 'R')[0]?.toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-theme truncate">{restaurant.name}</p>
                        <p className="text-xs font-mono-tabular text-muted">#{rId.slice(-6)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 w-36 min-w-[140px]">
                    <p className="text-sm text-theme truncate">{restaurant.admin?.name || "-"}</p>
                  </td>
                  <td className="px-4 py-3 w-48 min-w-[180px]">
                    <p className="text-xs text-secondary truncate" title={restaurant.admin?.email}>{restaurant.admin?.email || "-"}</p>
                  </td>
                  <td className="px-4 py-3 w-32 min-w-[120px]">
                    <p className="text-xs font-mono-tabular text-secondary whitespace-nowrap">
                      {restaurant.admin?.phone ? `+91 ${String(restaurant.admin.phone).replace(/\D/g, "").slice(-10)}` : "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3 w-28 min-w-[110px]">
                    <p className="text-xs text-secondary truncate" title={restaurant.address?.fullAddress || restaurant.detailedAddress?.city || restaurant.address?.city}>
                      {restaurant.detailedAddress?.city || restaurant.address?.city || "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3 w-28 min-w-[110px]">
                    <p className="text-xs text-theme truncate">{restaurant.subscription?.packageName || restaurant.subscription?.package || "-"}</p>
                  </td>
                  <td className="px-4 py-3 w-28 min-w-[110px]">
                    <StatusBadge status={restaurant.subscription?.status} type="subscription" />
                  </td>
                  <td className="px-4 py-3 w-24 min-w-[90px]">
                    <StatusBadge status={restaurant.status} />
                  </td>
                  <td className="px-4 py-3 w-28 min-w-[110px]">
                    <p className="text-xs font-mono-tabular text-muted whitespace-nowrap">
                      {restaurant.createdAt ? new Date(restaurant.createdAt).toLocaleDateString() : "-"}
                    </p>
                  </td>
                  <td className="px-3 py-3 w-16 min-w-[64px] text-center align-middle">
                    <button 
                      data-dropdown-trigger="true"
                      onClick={(e) => handleToggleDropdown(e, restaurant)}
                      className={`p-1.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                        dropdownMenu?.id === rId 
                          ? "text-theme bg-surface-raised" 
                          : "text-muted hover:text-theme hover:bg-surface-raised"
                      }`}
                      title="Actions"
                    >
                      {dropdownMenu?.id === rId ? <X size={16} strokeWidth={1.5} /> : <MoreHorizontal size={16} strokeWidth={1.5} />}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Dropdown Portal */}
      {dropdownMenu && createPortal(
        <div 
          id="restaurant-actions-dropdown"
          style={{
            position: "fixed",
            top: `${dropdownMenu.top}px`,
            right: `${dropdownMenu.right}px`,
            zIndex: 99999,
          }}
          className="bg-surface border border-theme rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] w-48 py-1.5 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            onClick={() => handleActionClick(onView, dropdownMenu.restaurant)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 text-left cursor-pointer"
          >
            <Eye size={15} strokeWidth={1.5} className="text-muted" /> 
            <span>View details</span>
          </button>
          <button 
            onClick={() => handleActionClick(onEdit, dropdownMenu.restaurant)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 text-left cursor-pointer"
          >
            <Edit2 size={15} strokeWidth={1.5} className="text-muted" /> 
            <span>Edit</span>
          </button>
          <button 
            onClick={() => handleActionClick(onManageSubscription, dropdownMenu.restaurant)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 text-left cursor-pointer"
          >
            <CreditCard size={15} strokeWidth={1.5} className="text-muted" /> 
            <span>Subscription</span>
          </button>
          <button 
            onClick={() => handleActionClick(onManageFeatures, dropdownMenu.restaurant)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 text-left cursor-pointer"
          >
            <ToggleLeft size={15} strokeWidth={1.5} className="text-muted" /> 
            <span>Features</span>
          </button>
          <button
            type="button"
            disabled={sendingInviteId === dropdownMenu.id}
            onClick={() => handleActionClick(onSendInvite, dropdownMenu.restaurant)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sendingInviteId === dropdownMenu.id ? (
              <Loader2 size={15} strokeWidth={1.5} className="text-muted animate-spin" />
            ) : (
              <Mail size={15} strokeWidth={1.5} className="text-muted" />
            )}
            <span>{sendingInviteId === dropdownMenu.id ? "Sending invite..." : "Send invite"}</span>
          </button>
          <div className="h-px bg-[var(--color-border)] my-1" />
          <button 
            onClick={() => handleActionClick(onToggleStatus, dropdownMenu.restaurant)}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium transition-colors duration-150 text-left cursor-pointer ${
              dropdownMenu.restaurant.status === "active" 
                ? "text-red-600 hover:bg-red-500/10" 
                : "text-[#16a34a] hover:bg-emerald-500/10"
            }`}
          >
            <Power size={15} strokeWidth={1.5} /> 
            <span>{dropdownMenu.restaurant.status === "active" ? "Deactivate" : "Activate"}</span>
          </button>
        </div>,
        document.body
      )}
    </div>
  );
}
