import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, Eye, RefreshCw, Package, X, ShieldCheck } from "lucide-react";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";

export default function SubscriptionTable({ 
  subscriptions, 
  loading,
  onView,
  onRenew,
  onChangePackage,
}) {
  const { openVerifyPaymentModal } = useSubscriptionsStore();
  const [dropdownMenu, setDropdownMenu] = useState(null);

  useEffect(() => {
    if (!dropdownMenu) return;

    const handleClickOutside = (event) => {
      const menuEl = document.getElementById("subscription-actions-dropdown");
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

  const handleToggleDropdown = (e, sub) => {
    e.stopPropagation();
    const subId = sub._id || sub.id;
    if (dropdownMenu?.id === subId) {
      setDropdownMenu(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const menuHeight = 170;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < menuHeight && rect.top > menuHeight;

    setDropdownMenu({
      id: subId,
      sub,
      top: openUpward ? rect.top - menuHeight - 6 : rect.bottom + 6,
      right: Math.max(16, window.innerWidth - rect.right),
    });
  };

  const handleActionClick = (action, sub) => {
    setDropdownMenu(null);
    action(sub);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getDaysRemaining = (endDate) => {
    if (!endDate) return null;
    const now = new Date();
    const end = new Date(endDate);
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (loading) {
    return (
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-12 text-center">
        <div className="inline-block w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm text-secondary">Loading subscriptions</p>
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-theme border-b border-theme-faded sticky top-0 z-10">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted">Restaurant</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Plan</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Duration</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Start date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">End date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Modules</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted w-28">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={8} className="px-4 py-24 text-center text-sm text-muted">
                  No subscriptions found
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
          <thead className="bg-theme border-b border-theme-faded sticky top-0 z-10">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted">Restaurant</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Plan</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Duration</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Start date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">End date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Modules</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-muted w-28">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((sub) => {
              const subId = sub._id || sub.id;
              const daysRemaining = getDaysRemaining(sub.endDate);
              const isExpired = sub.status !== "cancelled" && (sub.status === "expired" || sub.realtimeStatus === "expired" || (daysRemaining !== null && daysRemaining <= 0));
              const isExpiring = !isExpired && !["cancelled", "scheduled"].includes(sub.status) && (sub.status === "expiring" || (daysRemaining !== null && daysRemaining > 0 && daysRemaining <= 7));
              const hasPendingPayment = Boolean(sub.hasPendingPayment || sub.pendingPayment);
              const effectiveStatus = isExpired ? "expired" : sub.status;

              return (
                <tr
                  key={subId}
                  className={`border-b border-theme-faded transition-colors duration-150 ${
                    hasPendingPayment
                      ? "bg-amber-500/[0.05] shadow-[inset_2px_0_0_#d97706] hover:bg-amber-500/[0.09]"
                      : isExpired
                      ? "bg-red-500/[0.03] hover:bg-red-500/[0.06]"
                      : "hover:bg-surface-raised/45"
                  }`}
                >
                  <td className="px-5 py-3.5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-theme text-sm">{sub.restaurantName}</p>
                        {hasPendingPayment && (
                          <span className="inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            {sub.isInGraceWindow ? `Grace active (${sub.graceHoursRemaining}h)` : "Needs verification"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted truncate max-w-xs">{sub.adminName || sub.adminEmail || "-"}</p>
                      {hasPendingPayment && sub.pendingPayment && (
                        <button
                          type="button"
                          onClick={() => openVerifyPaymentModal(sub.pendingPayment)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline w-fit cursor-pointer"
                        >
                          Review ₹{Number(sub.pendingPayment.amount || 0).toLocaleString("en-IN")} proof →
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-sm font-medium text-theme">{sub.packageName}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-mono-tabular text-secondary">{sub.durationDisplay || (sub.duration ? `${sub.duration} days` : "-")}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-mono-tabular text-muted">{formatDate(sub.startDate)}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div>
                      <span className={`text-xs font-mono-tabular font-medium ${isExpired ? "text-[#dc2626]" : "text-theme"}`}>
                        {formatDate(sub.endDate)}
                      </span>
                      {isExpired ? (
                        <p className="text-[11px] font-medium text-[#dc2626]">
                          Ended
                        </p>
                      ) : sub.cancelAtEnd ? (
                        <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">Stops then</p>
                      ) : isExpiring && daysRemaining !== null && daysRemaining > 0 ? (
                        <p className="text-[11px] font-mono-tabular text-amber-700 dark:text-amber-400">
                          {daysRemaining} {daysRemaining === 1 ? "day" : "days"} left
                        </p>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge
                      status={effectiveStatus}
                      isExpiring={isExpiring}
                      hasPendingPayment={hasPendingPayment}
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center text-xs font-mono-tabular px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-secondary">
                      {sub.features?.length || 0}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {hasPendingPayment && sub.pendingPayment && (
                        <button
                          type="button"
                          onClick={() => openVerifyPaymentModal(sub.pendingPayment)}
                          className="px-2.5 py-1 text-xs font-medium rounded-lg bg-primary hover:bg-[var(--color-primary-hover)] text-white transition-colors duration-150 cursor-pointer shrink-0"
                          title="Verify uploaded payment screenshot"
                        >
                          Verify
                        </button>
                      )}
                      <button 
                        data-dropdown-trigger="true"
                        onClick={(e) => handleToggleDropdown(e, sub)}
                        className={`p-1.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                          dropdownMenu?.id === subId 
                            ? "text-theme bg-surface-raised" 
                            : "text-muted hover:text-theme hover:bg-surface-raised"
                        }`}
                        title="Actions"
                      >
                        {dropdownMenu?.id === subId ? <X size={16} strokeWidth={1.5} /> : <MoreHorizontal size={16} strokeWidth={1.5} />}
                      </button>
                    </div>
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
          id="subscription-actions-dropdown"
          style={{
            position: "fixed",
            top: `${dropdownMenu.top}px`,
            right: `${dropdownMenu.right}px`,
            zIndex: 99999,
          }}
          className="bg-surface border border-theme rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] w-52 py-1.5 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {dropdownMenu.sub.hasPendingPayment && dropdownMenu.sub.pendingPayment && (
            <button 
              onClick={() => {
                const p = dropdownMenu.sub.pendingPayment;
                setDropdownMenu(null);
                openVerifyPaymentModal(p);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-surface-raised transition-colors duration-150 cursor-pointer text-left border-b border-theme-faded"
            >
              <ShieldCheck size={14} strokeWidth={1.5} /> Verify payment proof
            </button>
          )}
          <button 
            onClick={() => handleActionClick(onView, dropdownMenu.sub)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 cursor-pointer text-left"
          >
            <Eye size={14} strokeWidth={1.5} className="text-muted" /> View details
          </button>
          <button 
            onClick={() => handleActionClick(onRenew, dropdownMenu.sub)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 cursor-pointer text-left"
          >
            <RefreshCw size={14} strokeWidth={1.5} className="text-primary" /> Renew plan
          </button>
          <button 
            onClick={() => handleActionClick(onChangePackage, dropdownMenu.sub)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 cursor-pointer text-left"
          >
            <Package size={14} strokeWidth={1.5} className="text-muted" /> Change plan
          </button>
        </div>,
        document.body
      )}
    </div>
  );
}

function StatusBadge({ status, isExpiring, hasPendingPayment }) {
  if (hasPendingPayment) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-xs font-medium text-theme">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        <span>Payment pending</span>
      </span>
    );
  }

  if (isExpiring) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-xs font-medium text-theme">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        <span>Ends soon</span>
      </span>
    );
  }

  const config = {
    active: { label: "Active", dot: "bg-[#16a34a]" },
    expiring: { label: "Ends soon", dot: "bg-amber-500" },
    expired: { label: "Ended", dot: "bg-[#dc2626]" },
    cancelled: { label: "Cancelled", dot: "bg-[#7b7266]" },
    scheduled: { label: "Booked", dot: "bg-blue-500" },
  };

  const current = config[status] || (status === "expired" ? config.expired : config.active);

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-xs font-medium text-theme">
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      <span>{current.label}</span>
    </span>
  );
}
