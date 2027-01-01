import { getApiUrl } from "../../utils/network";
import { useEffect } from "react";
import { toast } from "sonner";
import { useRestaurantsStore } from "../../store/restaurantsStore";
import { useAsyncAction } from "../../utils/useAsyncAction";
import Button from "../../components/ui/Button";
import SearchFilters from "./components/SearchFilters";
import RestaurantTable from "./components/RestaurantTable";
import Pagination from "./components/Pagination";
import AddEditRestaurantModal from "./modals/AddEditRestaurantModal";
import RestaurantDetailsDrawer from "./modals/RestaurantDetailsDrawer";
import ConfirmModal from "./modals/ConfirmModal";

export default function RestaurantsPage() {
  const {
    restaurants,
    loading,
    filters,
    setFilter,
    setFilters,
    resetFilters,
    pagination,
    setPage,
    setLimit,
    selectedRestaurants,
    toggleSelectAll,
    toggleSelect,
    clearSelection,
    openAddModal,
    openDetails,
    openEditModal,
    showConfirm,
    fetchRestaurants,
    bulkUpdateStatus,
  } = useRestaurantsStore();
  const { busyKey, isBusy, run } = useAsyncAction();

  useEffect(() => {
    fetchRestaurants();
  }, [filters, pagination.page, pagination.limit, fetchRestaurants]);

  const handleFilterChange = (key, value) => {
    setFilter(key, value);
  };

  const handleResetFilters = () => {
    resetFilters();
  };

  const handleManageSubscription = (restaurant) => {
    openDetails(restaurant, "subscription");
  };

  const handleManageFeatures = (restaurant) => {
    openDetails(restaurant, "features");
  };

  const handleToggleStatus = (restaurant) => {
    showConfirm("toggleStatus", restaurant);
  };

  const handleSendInvite = (restaurant) => {
    const id = restaurant._id || restaurant.id;
    return run(`invite:${id}`, async () => {
      try {
        toast.loading("Sending invitation...", { id: "invite" });
        const token = localStorage.getItem('token');
        const response = await fetch(`${getApiUrl()}/restaurants/${id}/send-invite`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success) {
          toast.success(`Invitation sent to ${restaurant.admin?.email}`, { id: "invite" });
        } else {
          toast.error(data.message || 'Failed to send invite', { id: "invite" });
        }
      } catch {
        toast.error('Network error', { id: "invite" });
      }
    });
  };

  const handleBulkActivate = () =>
    run("bulkActivate", async () => {
      try {
        await bulkUpdateStatus(selectedRestaurants, 'active');
        toast.success(`Activated ${selectedRestaurants.length} restaurants`);
      } catch {
        toast.error('Failed to activate restaurants');
      }
    });

  const handleBulkDeactivate = () =>
    run("bulkDeactivate", async () => {
      try {
        await bulkUpdateStatus(selectedRestaurants, 'inactive');
        toast.success(`Deactivated ${selectedRestaurants.length} restaurants`);
      } catch {
        toast.error('Failed to deactivate restaurants');
      }
    });

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Search & Filters */}
      <div className="flex-none mb-3">
        <SearchFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={setFilters}
          onResetFilters={handleResetFilters}
          restaurantCount={pagination.total}
          onAdd={openAddModal}
        />
      </div>

      {/* Table & Bottom Pinned Pagination */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <RestaurantTable
          restaurants={restaurants}
          loading={loading}
          selectedRestaurants={selectedRestaurants}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onView={openDetails}
          onEdit={openEditModal}
          onToggleStatus={handleToggleStatus}
          onManageSubscription={handleManageSubscription}
          onManageFeatures={handleManageFeatures}
          onSendInvite={handleSendInvite}
          sendingInviteId={busyKey?.startsWith("invite:") ? busyKey.slice(7) : null}
        />

        {/* Pinned Pagination at Bottom */}
        <Pagination
          pagination={pagination}
          totalItems={pagination.total}
          onPageChange={setPage}
          onLimitChange={setLimit}
          itemName="restaurants"
        />
      </div>

      {/* Bulk Actions Bar */}
      {selectedRestaurants.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-surface border border-theme rounded-xl px-5 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.08)] flex items-center gap-4 z-40">
          <span className="text-sm font-mono-tabular text-theme font-medium">{selectedRestaurants.length} selected</span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" loading={isBusy("bulkActivate")} disabled={isBusy()} onClick={handleBulkActivate}>
              Activate
            </Button>
            <Button variant="secondary" size="sm" loading={isBusy("bulkDeactivate")} disabled={isBusy()} onClick={handleBulkDeactivate}>
              Deactivate
            </Button>
            <Button variant="ghost" size="sm" disabled={isBusy()} onClick={clearSelection}>
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddEditRestaurantModal />
      <RestaurantDetailsDrawer />
      <ConfirmModal />
    </div>
  );
}
