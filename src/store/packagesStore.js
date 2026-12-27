import { create } from "zustand";
import { packagesAPI, extractCatalog } from "../api/packages";

const DEFAULT_DURATIONS = [
  { key: "3_months", durationDays: 90, label: "3 Months (90 Days)", shortLabel: "3 Mos" },
  { key: "6_months", durationDays: 180, label: "6 Months (180 Days)", shortLabel: "6 Mos" },
  { key: "12_months", durationDays: 365, label: "12 Months (1 Year)", shortLabel: "1 Yr", badge: "Best Value" },
];

export const usePackagesStore = create((set, get) => ({
  packages: [],
  durations: DEFAULT_DURATIONS,
  trialDuration: { key: "free_trial", durationDays: 30, label: "1 Month Free Trial (30 Days)", shortLabel: "Trial" },
  loading: false,
  error: null,
  filters: {
    search: "",
    status: "",
    duration: "",
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
  },
  selectedPackage: null,
  showDetailsDrawer: false,
  showAddModal: false,
  editingPackage: null,
  showConfirmModal: false,
  confirmAction: null,

  // Fetch Packages & Durations from shared Catalog API
  fetchPackages: async () => {
    set({ loading: true, error: null });
    try {
      const res = await packagesAPI.getCatalog();
      const { packages: list, durations, trialDuration } = extractCatalog(res);
      const resolvedDurations = durations.length > 0 ? durations : DEFAULT_DURATIONS;
      const formatted = list.map((p) => ({
        ...p,
        id: p._id || p.id,
      }));
      set({
        packages: formatted,
        durations: resolvedDurations,
        trialDuration: trialDuration || get().trialDuration,
        loading: false,
        pagination: { ...get().pagination, total: formatted.length },
      });
    } catch (err) {
      set({ loading: false, error: err.message || "Failed to load packages" });
    }
  },

  // Filters
  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters },
    pagination: { ...state.pagination, page: 1 },
  })),

  setFilter: (key, value) => set((state) => ({
    filters: { ...state.filters, [key]: value },
    pagination: { ...state.pagination, page: 1 },
  })),
  resetFilters: () => set({
    filters: { search: "", status: "", duration: "" },
    pagination: { ...get().pagination, page: 1 },
  }),

  // Pagination
  setPage: (page) => set((state) => ({ pagination: { ...state.pagination, page } })),
  setLimit: (limit) => set((state) => ({ pagination: { ...state.pagination, limit, page: 1 } })),

  // Drawer & Modal controls
  openDetails: (pkg) => set({ selectedPackage: pkg, showDetailsDrawer: true }),
  closeDetails: () => set({ selectedPackage: null, showDetailsDrawer: false }),
  openEditModal: (pkg) => set({ editingPackage: pkg, showAddModal: true }),
  closeAddModal: () => set({ editingPackage: null, showAddModal: false }),

  showConfirm: (action, pkg) => set({
    showConfirmModal: true,
    confirmAction: action,
    selectedPackage: pkg,
  }),
  hideConfirm: () => set({
    showConfirmModal: false,
    confirmAction: null,
    selectedPackage: null,
  }),

  updatePackage: async (id, data) => {
    const res = await packagesAPI.updatePackage(id, data);
    const updated = res?.data?._id ? res.data : (res?.data?.data || res);
    if (updated && (updated._id || updated.id)) {
      const formatted = { ...updated, id: updated._id || updated.id };
      set((state) => ({
        packages: state.packages.map((p) => (p._id === id || p.id === id ? formatted : p)),
        selectedPackage:
          state.selectedPackage && (state.selectedPackage._id === id || state.selectedPackage.id === id)
            ? formatted
            : state.selectedPackage,
      }));
    }
    return updated;
  },

  // Status toggle in DB
  toggleStatus: async (id) => {
    try {
      const res = await packagesAPI.toggleStatus(id);
      const updated = res?.data?._id ? res.data : (res?.data?.data || res);
      if (updated && updated.status) {
        set((state) => ({
          packages: state.packages.map((p) =>
            (p._id === id || p.id === id)
              ? { ...p, status: updated.status }
              : p
          ),
          selectedPackage:
            state.selectedPackage && (state.selectedPackage._id === id || state.selectedPackage.id === id)
              ? { ...state.selectedPackage, status: updated.status }
              : state.selectedPackage,
        }));
      }
    } catch (err) {
      console.error("Failed to toggle package status:", err);
    }
  },

  getFilteredPackages: () => {
    const { packages, filters } = get();

    return packages.filter((p) => {
      const name = p.name || "";
      const id = p.id || p._id || "";
      const searchMatch =
        !filters.search ||
        name.toLowerCase().includes(filters.search.toLowerCase()) ||
        id.toLowerCase().includes(filters.search.toLowerCase());

      const statusMatch = !filters.status || p.status === filters.status;
      const durationMatch =
        !filters.duration ||
        p.duration === filters.duration ||
        p.pricing?.some(
          (tier) =>
            tier.duration === filters.duration ||
            String(tier.durationDays) === filters.duration
        );

      return searchMatch && statusMatch && durationMatch;
    });
  },
}));
