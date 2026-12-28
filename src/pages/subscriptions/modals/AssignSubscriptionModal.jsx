import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import { restaurantAPI } from "../../../api/restaurantAPI";
import { subscriptionsAPI } from "../../../api/subscriptions";
import { packagesAPI, extractCatalog } from "../../../api/packages";
import { getFeaturesByIds } from "../data/featureHelper";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import { CheckCircle } from "lucide-react";

const DEFAULT_DURATIONS = [
  { key: "3_months", durationDays: 90, label: "3 Months (90 Days)" },
  { key: "6_months", durationDays: 180, label: "6 Months (180 Days)" },
  { key: "12_months", durationDays: 365, label: "12 Months (1 Year)" },
];

const getInitialFormData = () => ({
  restaurantId: "",
  restaurantName: "",
  adminName: "",
  adminEmail: "",
  packageId: "",
  packageName: "",
  duration: 90,
  durationDisplay: "3 Months (90 Days)",
  price: 0,
  startDate: new Date().toISOString().split('T')[0],
});

export default function AssignSubscriptionModal() {
  const { showAssignModal, closeAssignModal, assignSubscription } = useSubscriptionsStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(getInitialFormData());
  const [showConfirm, setShowConfirm] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantsLoading, setRestaurantsLoading] = useState(false);
  const [packages, setPackages] = useState([]);
  const [catalogDurations, setCatalogDurations] = useState(DEFAULT_DURATIONS);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (showAssignModal) {
      setFormData(getInitialFormData());
      setShowConfirm(false);
      setRestaurantsLoading(true);
      
      // Load all restaurants & subscriptions to show only restaurants without an active plan
      Promise.all([
        restaurantAPI.getRestaurants({ limit: 500 }).catch(() => null),
        subscriptionsAPI.getSubscriptions({ limit: 500 }).catch(() => null),
      ])
        .then(([restRes, subRes]) => {
          const allRestaurants = Array.isArray(restRes?.data)
            ? restRes.data
            : Array.isArray(restRes?.data?.data)
            ? restRes.data.data
            : Array.isArray(restRes)
            ? restRes
            : [];

          const allSubs = Array.isArray(subRes?.data)
            ? subRes.data
            : Array.isArray(subRes?.data?.data)
            ? subRes.data.data
            : Array.isArray(subRes)
            ? subRes
            : [];

          const now = new Date();
          const activeRestaurantIds = new Set();

          allSubs.forEach((sub) => {
            const rId = sub.restaurantId ? String(sub.restaurantId) : null;
            if (!rId) return;
            const status = sub.realtimeStatus || sub.status;
            const isNotCancelledOrExpired = !["cancelled", "expired"].includes(status);
            const notPastEnd = !sub.endDate || new Date(sub.endDate) > now;
            if (isNotCancelledOrExpired && notPastEnd) {
              activeRestaurantIds.add(rId);
            }
          });

          const withoutActivePlan = allRestaurants.filter((r) => {
            const rId = String(r._id || r.id || "");
            if (activeRestaurantIds.has(rId)) return false;

            const sub = r.subscription;
            if (!sub || (!sub.packageName && !sub.packageId && !sub.package)) {
              return true;
            }

            const hasActiveStatus = ["active", "expiring", "scheduled"].includes(sub.status);
            const notExpired = !sub.endDate || new Date(sub.endDate) > now;
            return !(hasActiveStatus && notExpired);
          });

          setRestaurants(withoutActivePlan);
        })
        .finally(() => setRestaurantsLoading(false));

      // Load canonical packages and durations from shared catalog API
      packagesAPI.getCatalog({ status: 'active' })
        .then(res => {
          const { packages: pkgs, durations: catDurations } = extractCatalog(res);
          const durations = catDurations.length > 0 ? catDurations : DEFAULT_DURATIONS;
          setPackages(pkgs);
          setCatalogDurations(durations);
          if (pkgs.length > 0) {
            const first = pkgs[0];
            const firstTier = first.pricing?.[0];
            setFormData(prev => ({
              ...prev,
              packageId: first._id,
              packageName: first.name,
              duration: firstTier?.durationDays || durations[0]?.durationDays || 90,
              durationDisplay: firstTier?.durationDisplay || durations[0]?.label || "3 Months (90 Days)",
              price: firstTier?.price ?? first.price ?? 0
            }));
          }
        })
        .catch(() => {});
    }
  }, [showAssignModal]);

  const selectedPackage = packages.find(p => (p._id === formData.packageId || p.name === formData.packageName)) || packages[0];
  const features = selectedPackage ? getFeaturesByIds(selectedPackage.features || []) : [];

  const handleRestaurantChange = (rId) => {
    const restaurant = restaurants.find(r => (r._id || r.id) === rId);
    setFormData(prev => ({
      ...prev,
      restaurantId: rId,
      restaurantName: restaurant?.name || "",
      adminName: restaurant?.admin?.name || "",
      adminEmail: restaurant?.admin?.email || "",
    }));
    setErrors((prev) => ({
      ...prev,
      restaurantId: rId ? "" : "Please select a restaurant",
    }));
  };

  const handlePackageChange = (pName) => {
    const pkg = packages.find(p => p.name === pName);
    const firstTier = pkg?.pricing?.[0];
    setFormData(prev => ({
      ...prev,
      packageId: pkg?._id || "",
      packageName: pName,
      duration: firstTier?.durationDays || catalogDurations[0]?.durationDays || 90,
      durationDisplay: firstTier?.durationDisplay || catalogDurations[0]?.label || "3 Months (90 Days)",
      price: firstTier?.price ?? pkg?.price ?? 0
    }));
    setErrors((prev) => ({
      ...prev,
      packageName: pName ? "" : "Please select a package",
    }));
  };

  const handleDurationChange = (durVal) => {
    const days = Number(durVal);
    const tier = selectedPackage?.pricing?.find(p => p.durationDays === days);
    const durMeta = catalogDurations.find(d => d.durationDays === days);
    setFormData(prev => ({
      ...prev,
      duration: days,
      durationDisplay: tier?.durationDisplay || durMeta?.label || `${days} Days`,
      price: tier?.price ?? prev.price
    }));
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (field === "startDate") {
      setErrors((prev) => ({
        ...prev,
        startDate: value ? "" : "Please select a start date",
      }));
    }
  };

  const calculatedEndDate = useMemo(() => {
    if (!formData.startDate || !formData.duration) return "";
    const start = new Date(formData.startDate);
    start.setDate(start.getDate() + Number(formData.duration));
    return start.toISOString().split('T')[0];
  }, [formData.startDate, formData.duration]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    
    if (!formData.restaurantId) {
      toast.error("Please select a restaurant");
      return;
    }
    if (!formData.packageName) {
      toast.error("Please select a package");
      return;
    }
    if (!formData.startDate) {
      toast.error("Please select a start date");
      return;
    }

    setLoading(true);
    
    const result = await assignSubscription({
      restaurantId: formData.restaurantId,
      packageId: selectedPackage?._id || formData.packageId,
      packageName: formData.packageName,
      duration: Number(formData.duration),
      durationDisplay: formData.durationDisplay,
      price: Number(formData.price) || 0,
      startDate: formData.startDate,
    });

    setLoading(false);
    if (result?.success) {
      closeAssignModal();
    }
  };

  if (!showAssignModal) return null;

  const durationSelectOptions = (selectedPackage?.pricing && selectedPackage.pricing.length > 0)
    ? selectedPackage.pricing.map(item => ({
        value: String(item.durationDays),
        label: `${item.durationDisplay} — ₹${item.price.toLocaleString()}${item.isPopular ? ' ★ (Best Value)' : ''}`
      }))
    : catalogDurations.map(d => ({
        value: String(d.durationDays),
        label: d.label
      }));

  if (showConfirm) {
    return (
      <Modal isOpen={showAssignModal} onClose={closeAssignModal} title="Confirm subscription assignment" size="lg">
        <div className="space-y-5">
          <p className="text-sm text-secondary">
            You are assigning the <strong className="text-theme font-medium">{formData.packageName}</strong> package to <strong className="text-theme font-medium">{formData.restaurantName}</strong>.
          </p>
          <div className="divide-y divide-theme-faded border-t border-theme-faded text-sm">
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Restaurant</span>
              <span className="text-theme font-medium">{formData.restaurantName}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Package tier</span>
              <span className="text-theme font-medium">{formData.packageName}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Duration</span>
              <span className="text-theme font-mono-tabular">{formData.durationDisplay} ({formData.duration} days)</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Price</span>
              <span className="text-theme font-medium font-mono-tabular">₹{formData.price?.toLocaleString()}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Start date</span>
              <span className="text-theme font-mono-tabular">{formatDate(formData.startDate)}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">End date</span>
              <span className="text-primary font-medium font-mono-tabular">{formatDate(calculatedEndDate)}</span>
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t border-theme-faded">
            <Button variant="secondary" className="flex-1" onClick={() => setShowConfirm(false)}>
              Back
            </Button>
            <Button className="flex-1" loading={loading} onClick={handleSubmit}>
              Confirm assignment
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  const handleContinueToConfirm = (e) => {
    e.preventDefault();
    const nextErrors = {
      restaurantId: !formData.restaurantId ? "Please select a restaurant" : "",
      packageName: !formData.packageName ? "Please select a package" : "",
      startDate: !formData.startDate ? "Please select a start date" : "",
    };
    setErrors(nextErrors);
    const firstError = Object.values(nextErrors).find(Boolean);
    if (firstError) {
      toast.error(firstError);
      return;
    }
    setShowConfirm(true);
  };

  return (
    <Modal isOpen={showAssignModal} onClose={closeAssignModal} title="Assign subscription" size="lg">
      <form onSubmit={handleContinueToConfirm} className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-theme">Restaurant</h3>
            <p className="text-xs text-secondary mt-0.5">
              Only restaurants without an active subscription plan are listed
            </p>
          </div>
          <Select
            label="Restaurant"
            required
            value={formData.restaurantId}
            onChange={handleRestaurantChange}
            error={errors.restaurantId}
            options={restaurants.map(r => ({
              value: r._id || r.id,
              label: `${r.name} (Admin: ${r.admin?.name || '-'})`
            }))}
            placeholder={
              restaurantsLoading
                ? "Loading restaurants..."
                : restaurants.length === 0
                ? "No restaurants without an active plan"
                : "Select restaurant"
            }
            disabled={restaurantsLoading || restaurants.length === 0}
          />
          {!restaurantsLoading && restaurants.length === 0 && (
            <p className="text-xs text-secondary">
              All registered restaurants currently have an active subscription plan. Use Renew or Change Package for existing plans.
            </p>
          )}
        </div>

        <div className="pt-5 border-t border-theme-faded space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-theme">Subscription package</h3>
            <p className="text-xs text-secondary mt-0.5">Select package tier and duration</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Package tier"
              required
              value={formData.packageName}
              onChange={handlePackageChange}
              error={errors.packageName}
              options={packages.map(p => ({ value: p.name, label: `${p.name} (${p.maxTables || 15} Tables limit)` }))}
              placeholder="Select package"
            />
            <Select
              label="Duration option"
              required
              value={String(formData.duration)}
              onChange={handleDurationChange}
              options={durationSelectOptions}
            />
          </div>

          {selectedPackage && (
            <div className="pt-3 border-t border-theme-faded space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-theme text-sm">{selectedPackage.name} package</h4>
                  <p className="text-xs text-secondary mt-0.5">{selectedPackage.description}</p>
                </div>
                <div className="text-right font-mono-tabular">
                  <span className="text-base font-medium text-theme">₹{formData.price?.toLocaleString()}</span>
                  <p className="text-xs text-secondary">{formData.durationDisplay}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {features.map(f => (
                  <div key={f.id} className="flex items-center gap-2 text-xs text-theme">
                    <CheckCircle size={13} strokeWidth={1.5} className="text-[#16a34a] shrink-0" />
                    <span>{f.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-5 border-t border-theme-faded space-y-4">
          <h3 className="text-sm font-semibold text-theme">Subscription timeline</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Start date"
              required
              type="date"
              value={formData.startDate}
              onChange={(e) => handleChange("startDate", e.target.value)}
              error={errors.startDate}
            />
            <div>
              <label className="block text-sm font-medium text-theme mb-1">Calculated end date</label>
              <div className="h-9 px-3 rounded-lg border border-theme bg-surface-raised flex items-center text-sm font-mono-tabular font-medium text-theme">
                {calculatedEndDate ? formatDate(calculatedEndDate) : "N/A"}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-theme-faded">
          <Button type="button" variant="secondary" onClick={closeAssignModal}>Cancel</Button>
          <Button type="submit">
            Continue to confirm
          </Button>
        </div>
      </form>
    </Modal>
  );
}
