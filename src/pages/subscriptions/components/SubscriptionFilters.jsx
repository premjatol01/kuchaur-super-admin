import { useState, useMemo, useEffect, useRef } from "react";
import { Search, X, SlidersHorizontal, Plus } from "lucide-react";
import Button from "../../../components/ui/Button";
import Select from "../../../components/ui/Select";
import { packagesAPI } from "../../../api/packages";

const DEFAULT_DURATION_FILTERS = [
  { value: "30", label: "1 Month Free Trial (30 Days)" },
  { value: "90", label: "3 Months (90 Days)" },
  { value: "180", label: "6 Months (180 Days)" },
  { value: "365", label: "12 Months (1 Year)" },
];

export default function SubscriptionFilters({ 
  filters, 
  onFilterChange, 
  onApplyFilters,
  onResetFilters, 
  subscriptionCount,
  onAssign
}) {
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const drawerRef = useRef(null);
  const [packageOptions, setPackageOptions] = useState([]);
  const [durationFilterOptions, setDurationFilterOptions] = useState(DEFAULT_DURATION_FILTERS);

  // Local draft state for drawer filters
  const [draftFilters, setDraftFilters] = useState({
    status: filters.status || "",
    package: filters.package || "",
    duration: filters.duration || "",
  });

  useEffect(() => {
    let mounted = true;
    packagesAPI.getCatalog()
      .then(res => {
        const payload = res?.data?.data || {};
        const pkgs = Array.isArray(payload) ? payload : (payload.packages || []);
        const durations = Array.isArray(payload.durations) ? payload.durations : [];
        const trialDur = payload.trialDuration;
        if (!mounted) return;

        if (pkgs.length > 0) {
          setPackageOptions(pkgs.map(p => ({ value: p.name, label: p.name })));
        }
        if (durations.length > 0) {
          const mapped = [];
          if (trialDur) mapped.push({ value: String(trialDur.durationDays), label: trialDur.label });
          durations.forEach(d => mapped.push({ value: String(d.durationDays), label: d.label }));
          setDurationFilterOptions(mapped);
        }
      })
      .catch(err => {
        console.warn("Failed to load packages catalog for filters:", err);
      });
    return () => { mounted = false; };
  }, []);

  const effectivePackages = packageOptions;

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some(v => v && v !== "");
  }, [filters]);

  // Sync draft filters when drawer opens
  useEffect(() => {
    if (showFilterDrawer) {
      setDraftFilters({
        status: filters.status || "",
        package: filters.package || "",
        duration: filters.duration || "",
      });
    }
  }, [showFilterDrawer, filters]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (drawerRef.current && !drawerRef.current.contains(event.target)) {
        setShowFilterDrawer(false);
      }
    };
    if (showFilterDrawer) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showFilterDrawer]);

  const handleDraftChange = (key, value) => {
    setDraftFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    if (onApplyFilters) {
      onApplyFilters(draftFilters);
    } else {
      Object.entries(draftFilters).forEach(([k, v]) => onFilterChange(k, v));
    }
    setShowFilterDrawer(false);
  };

  const handleReset = () => {
    setDraftFilters({
      status: "",
      package: "",
      duration: "",
    });
    onResetFilters();
    setShowFilterDrawer(false);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex-1">
        <div className="relative">
          <Search size={15} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            placeholder="Search restaurant, admin, package..."
            className="w-full h-9 pl-9 pr-8 rounded-lg border border-theme text-sm text-theme bg-surface focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-light)]"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onFilterChange("search", "")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-theme cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 relative" ref={drawerRef}>
        <Button 
          variant="secondary" 
          size="md" 
          onClick={() => setShowFilterDrawer(!showFilterDrawer)}
          className="relative"
        >
          <SlidersHorizontal size={14} strokeWidth={1.5} /> 
          Filters 
          {hasActiveFilters && (
            <span className="ml-1 w-2 h-2 rounded-full bg-primary" />
          )}
        </Button>
        
        {hasActiveFilters && (
          <Button variant="ghost" size="md" onClick={onResetFilters}>
            <X size={14} /> Clear
          </Button>
        )}

        {onAssign && (
          <Button size="md" onClick={onAssign}>
            <Plus size={14} strokeWidth={1.5} /> Assign Subscription
          </Button>
        )}

        {showFilterDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowFilterDrawer(false)} />
            <div className="relative bg-surface w-full max-w-md h-full flex flex-col shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-theme bg-surface">
                <h2 className="text-lg font-semibold text-theme">Filters</h2>
                <button 
                  onClick={() => setShowFilterDrawer(false)}
                  className="p-1.5 text-secondary hover:text-theme hover:bg-primary-light rounded-lg transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <Select 
                  label="Status" 
                  value={draftFilters.status} 
                  onChange={(v) => handleDraftChange("status", v)} 
                  options={[
                    { value: "active", label: "Active" },
                    { value: "expiring", label: "Expiring Soon" },
                    { value: "expired", label: "Expired" },
                    { value: "cancelled", label: "Cancelled" },
                    { value: "scheduled", label: "Scheduled" },
                  ]} 
                  placeholder="All Status" 
                />
                
                <Select 
                  label="Package" 
                  value={draftFilters.package} 
                  onChange={(v) => handleDraftChange("package", v)} 
                  options={effectivePackages}
                  placeholder="All Packages" 
                />

                <Select 
                  label="Duration" 
                  value={draftFilters.duration} 
                  onChange={(v) => handleDraftChange("duration", v)} 
                  options={durationFilterOptions}
                  placeholder="All Durations" 
                />
              </div>

              <div className="px-6 py-4 border-t border-theme bg-surface flex gap-3">
                <Button 
                  variant="secondary" 
                  onClick={handleReset}
                  className="flex-1"
                >
                  Reset
                </Button>
                <Button 
                  onClick={handleApply}
                  className="flex-1"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
