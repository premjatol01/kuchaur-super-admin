import { useMemo, useEffect } from "react";
import { usePackagesStore } from "../../store/packagesStore";
import PackageFilters from "./components/PackageFilters";
import PackageTable from "./components/PackageTable";
import Pagination from "../restaurants/components/Pagination";
import PackageDetailsDrawer from "./modals/PackageDetailsDrawer";
import AddEditPackageModal from "./modals/AddEditPackageModal";
import ConfirmModal from "./modals/ConfirmModal";

export default function PackagesPage() {
  const {
    packages,
    durations,
    loading,
    filters,
    setFilter,
    setFilters,
    resetFilters,
    pagination,
    setPage,
    setLimit,
    openDetails,
    openEditModal,
    showConfirm,
    getFilteredPackages,
    fetchPackages,
  } = usePackagesStore();

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const filteredPackages = useMemo(() => getFilteredPackages(), [filters, getFilteredPackages, packages]);
  
  const paginatedPackages = useMemo(() => {
    const start = (pagination.page - 1) * pagination.limit;
    return filteredPackages.slice(start, start + pagination.limit);
  }, [filteredPackages, pagination]);

  const handleFilterChange = (key, value) => {
    setFilter(key, value);
  };

  const handleResetFilters = () => {
    resetFilters();
  };

  const handleViewDetails = (pkg) => {
    openDetails(pkg);
  };

  const handleToggleStatus = (pkg) => {
    showConfirm("toggleStatus", pkg);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Search & Filters */}
      <div className="flex-none mb-3">
        <PackageFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={setFilters}
          onResetFilters={handleResetFilters}
          packageCount={filteredPackages.length}
          durations={durations}
        />
      </div>

      {/* Table & Bottom Pinned Pagination (Borderless) */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <PackageTable
          packages={paginatedPackages}
          loading={loading}
          onView={handleViewDetails}
          onEdit={openEditModal}
          onToggleStatus={handleToggleStatus}
        />

        {/* Pinned Pagination at Bottom */}
        <Pagination
          pagination={pagination}
          totalItems={filteredPackages.length}
          onPageChange={setPage}
          onLimitChange={setLimit}
          itemName="packages"
        />
      </div>

      {/* Modals & Drawers */}
      <PackageDetailsDrawer />
      <AddEditPackageModal />
      <ConfirmModal />
    </div>
  );
}
