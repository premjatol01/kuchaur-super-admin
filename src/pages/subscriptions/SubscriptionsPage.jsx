import { useEffect } from "react";
import { Users, MessageSquare, QrCode, ShieldCheck } from "lucide-react";
import { useSubscriptionsStore } from "../../store/subscriptionsStore";
import SubscriptionFilters from "./components/SubscriptionFilters";
import SubscriptionTable from "./components/SubscriptionTable";
import SubscriptionSummaryCard from "./components/SubscriptionSummaryCard";
import SubscriptionTicketsView from "./components/SubscriptionTicketsView";
import PaymentSettingsView from "./components/PaymentSettingsView";
import PaymentVerificationView from "./components/PaymentVerificationView";
import Pagination from "../restaurants/components/Pagination";
import AssignSubscriptionModal from "./modals/AssignSubscriptionModal";
import SubscriptionDetailsDrawer from "./modals/SubscriptionDetailsDrawer";
import RenewSubscriptionModal from "./modals/RenewSubscriptionModal";
import ChangePackageModal from "./modals/ChangePackageModal";
import ConfirmModal from "./modals/ConfirmModal";
import VerifyPaymentModal from "./modals/VerifyPaymentModal";

export default function SubscriptionsPage() {
  const {
    activeTab,
    setActiveTab,
    subscriptions,
    loading,
    summary,
    filters,
    setFilter,
    setFilters,
    resetFilters,
    pagination,
    setPage,
    setLimit,
    openAssignModal,
    openDetails,
    openRenewModal,
    openChangePackageModal,
    fetchSubscriptions,
  } = useSubscriptionsStore();

  useEffect(() => {
    if (activeTab === "subscriptions") {
      fetchSubscriptions();
    }
  }, [filters, pagination.page, pagination.limit, activeTab, fetchSubscriptions]);

  const handleFilterChange = (key, value) => {
    setFilter(key, value);
  };

  const handleResetFilters = () => {
    resetFilters();
  };

  const handleViewDetails = (sub) => {
    openDetails(sub);
  };

  const handleRenew = (sub) => {
    openRenewModal(sub);
  };

  const handleChangePackage = (sub) => {
    openChangePackageModal(sub);
  };

  const pendingVerificationCount = summary?.pendingVerification || 0;

  return (
    <div className="flex-1 min-h-0 flex flex-col space-y-3">
      {/* Summary Ledger */}
      <div className="flex-none">
        <SubscriptionSummaryCard summary={summary} />
      </div>

      {/* Module Tabs */}
      <div className="flex-none flex items-center justify-between overflow-x-auto">
        <div className="inline-flex items-center gap-1 bg-surface-raised p-1 rounded-xl border border-theme">
          <button
            type="button"
            onClick={() => setActiveTab("subscriptions")}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              activeTab === "subscriptions"
                ? "bg-surface text-theme shadow-xs"
                : "text-secondary hover:text-theme"
            }`}
          >
            <Users size={14} strokeWidth={1.5} className={activeTab === "subscriptions" ? "text-primary" : "text-muted"} />
            <span>Subscriptions</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("verifications")}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              activeTab === "verifications"
                ? "bg-surface text-theme shadow-xs"
                : "text-secondary hover:text-theme"
            }`}
          >
            <ShieldCheck size={14} strokeWidth={1.5} className={activeTab === "verifications" ? "text-primary" : "text-muted"} />
            <span>Payment verification</span>
            {pendingVerificationCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 font-mono-tabular font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                {pendingVerificationCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("tickets")}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              activeTab === "tickets"
                ? "bg-surface text-theme shadow-xs"
                : "text-secondary hover:text-theme"
            }`}
          >
            <MessageSquare size={14} strokeWidth={1.5} className={activeTab === "tickets" ? "text-primary" : "text-muted"} />
            <span>Support tickets</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("paymentConfig")}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              activeTab === "paymentConfig"
                ? "bg-surface text-theme shadow-xs"
                : "text-secondary hover:text-theme"
            }`}
          >
            <QrCode size={14} strokeWidth={1.5} className={activeTab === "paymentConfig" ? "text-primary" : "text-muted"} />
            <span>Payment settings</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Subscriptions List */}
      {activeTab === "subscriptions" && (
        <div className="flex-1 min-h-0 flex flex-col space-y-3">
          {/* Search, Filters & Assign Button */}
          <div className="flex-none">
            <SubscriptionFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onApplyFilters={setFilters}
              onResetFilters={handleResetFilters}
              subscriptionCount={pagination.total || subscriptions.length}
              onAssign={openAssignModal}
            />
          </div>

          {/* Table & Bottom Pinned Pagination (Borderless) */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <SubscriptionTable
              subscriptions={subscriptions}
              loading={loading}
              onView={handleViewDetails}
              onRenew={handleRenew}
              onChangePackage={handleChangePackage}
            />

            {/* Pinned Pagination Bar */}
            <Pagination
              pagination={pagination}
              totalItems={pagination.total || subscriptions.length}
              onPageChange={setPage}
              onLimitChange={setLimit}
              itemName="subscriptions"
            />
          </div>
        </div>
      )}

      {/* Tab 2: Payment Screenshot Verification Queue */}
      {activeTab === "verifications" && (
        <PaymentVerificationView />
      )}

      {/* Tab 3: Support Tickets & Notes */}
      {activeTab === "tickets" && (
        <SubscriptionTicketsView />
      )}

      {/* Tab 3: Payment Settings (QR & UPI) */}
      {activeTab === "paymentConfig" && (
        <PaymentSettingsView />
      )}

      {/* Modals & Drawers */}
      <VerifyPaymentModal />
      <AssignSubscriptionModal />
      <SubscriptionDetailsDrawer />
      <RenewSubscriptionModal />
      <ChangePackageModal />
      <ConfirmModal />
    </div>
  );
}
