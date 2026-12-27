import { getBackendOrigin } from "../../../utils/network";
import { useNavigate } from "react-router-dom";
import {
  X,
  Edit2,
  CreditCard,
  ToggleLeft,
  ExternalLink,
  MapPin,
  Phone,
  Mail,
  Globe,
  Calendar,
  Info,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useRestaurantsStore } from "../../../store/restaurantsStore";
import { platformFeatures } from "../data/restaurantData";
import Button from "../../../components/ui/Button";
import StatusBadge from "../components/StatusBadge";

function formatDate(dateStr) {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
}

export default function RestaurantDetailsDrawer() {
  const navigate = useNavigate();
  const {
    showDetailsDrawer,
    selectedRestaurant,
    closeDetails,
    openEditModal,
    showConfirm,
    detailsDrawerTab,
    setDetailsDrawerTab,
  } = useRestaurantsStore();

  if (!showDetailsDrawer || !selectedRestaurant) return null;

  const currentTab = detailsDrawerTab || "overview";
  const rId = selectedRestaurant._id || selectedRestaurant.id || "";
  const packageName =
    selectedRestaurant.subscription?.packageName ||
    selectedRestaurant.subscription?.packageId?.name ||
    selectedRestaurant.subscription?.package ||
    "N/A";

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Restaurant Identity Header (flat) */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center text-white font-semibold text-lg shrink-0 overflow-hidden">
          {selectedRestaurant.logo ? (
            <img
              src={
                selectedRestaurant.logo.startsWith("http")
                  ? selectedRestaurant.logo
                  : `${getBackendOrigin()}${selectedRestaurant.logo}`
              }
              alt={selectedRestaurant.name}
              className="w-full h-full object-cover"
            />
          ) : (
            (selectedRestaurant.name?.[0] || "R").toUpperCase()
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-semibold text-theme">{selectedRestaurant.name}</h3>
            <StatusBadge status={selectedRestaurant.status} />
          </div>
          <p className="text-xs font-mono-tabular text-muted mt-0.5">
            ID: {rId ? rId.slice(-8) : "N/A"}
          </p>
          {selectedRestaurant.description && (
            <p className="text-sm text-secondary mt-2 leading-relaxed">
              {selectedRestaurant.description}
            </p>
          )}
        </div>
      </div>

      {/* Contact & Location (flat with hairline separator) */}
      <div className="pt-5 border-t border-theme-faded space-y-4">
        <h4 className="text-sm font-semibold text-theme">Contact &amp; location</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-2.5 sm:col-span-2">
            <MapPin size={15} strokeWidth={1.5} className="text-muted mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted">Address</p>
              <p className="text-sm text-theme mt-0.5">
                {selectedRestaurant.address?.fullAddress ||
                  [
                    selectedRestaurant.detailedAddress?.line1,
                    selectedRestaurant.detailedAddress?.line2,
                    selectedRestaurant.detailedAddress?.area,
                    selectedRestaurant.detailedAddress?.landmark
                      ? `Near ${selectedRestaurant.detailedAddress.landmark}`
                      : null,
                    selectedRestaurant.detailedAddress?.city || selectedRestaurant.address?.city,
                    selectedRestaurant.detailedAddress?.state || selectedRestaurant.address?.state,
                    selectedRestaurant.detailedAddress?.pincode || selectedRestaurant.address?.pincode,
                    selectedRestaurant.detailedAddress?.country || selectedRestaurant.address?.country || "India",
                  ]
                    .filter(Boolean)
                    .join(", ") ||
                  "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone size={15} strokeWidth={1.5} className="text-muted mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted">Restaurant phone</p>
              <p className="text-sm font-mono-tabular text-theme mt-0.5">
                {selectedRestaurant.phone || selectedRestaurant.contact?.primaryPhone
                  ? `+91 ${String(
                      selectedRestaurant.phone || selectedRestaurant.contact?.primaryPhone
                    )
                      .replace(/\D/g, "")
                      .slice(-10)}`
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Mail size={15} strokeWidth={1.5} className="text-muted mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted">Email</p>
              <p className="text-sm text-theme truncate mt-0.5">
                {selectedRestaurant.email || selectedRestaurant.contact?.email || "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 sm:col-span-2">
            <Globe size={15} strokeWidth={1.5} className="text-muted mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted">Website</p>
              <p className="text-sm text-theme truncate mt-0.5">
                {selectedRestaurant.websiteUrl ||
                  (typeof selectedRestaurant.website === "string"
                    ? selectedRestaurant.website
                    : selectedRestaurant.website?.url || selectedRestaurant.website?.subdomain) ||
                  "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Info (flat with hairline separator) */}
      <div className="pt-5 border-t border-theme-faded space-y-4">
        <h4 className="text-sm font-semibold text-theme">Restaurant administrator</h4>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-surface-raised border border-theme flex items-center justify-center text-primary text-sm font-medium shrink-0">
            {(selectedRestaurant.admin?.name?.[0] || "A").toUpperCase()}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 min-w-0">
            <div>
              <p className="text-xs text-muted">Admin name</p>
              <p className="text-sm font-medium text-theme mt-0.5">
                {selectedRestaurant.admin?.name || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Admin email</p>
              <p className="text-sm text-theme truncate mt-0.5">
                {selectedRestaurant.admin?.email || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Admin phone</p>
              <p className="text-sm font-mono-tabular text-theme mt-0.5">
                {selectedRestaurant.admin?.phone
                  ? `+91 ${String(selectedRestaurant.admin.phone).replace(/\D/g, "").slice(-10)}`
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSubscription = () => (
    <div className="space-y-6">
      {/* Plan Headline (flat) */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-primary">Active plan</span>
          <h4 className="text-xl font-semibold text-theme mt-0.5">{packageName}</h4>
          <p className="text-xs text-secondary mt-1">
            Duration:{" "}
            {selectedRestaurant.subscription?.durationDisplay ||
              selectedRestaurant.subscription?.duration ||
              "Standard"}
          </p>
        </div>
        <div className="text-right">
          <StatusBadge status={selectedRestaurant.subscription?.status} type="subscription" />
          <p className="text-base font-medium font-mono-tabular text-theme mt-2">
            {selectedRestaurant.subscription?.price != null &&
            !isNaN(Number(selectedRestaurant.subscription.price))
              ? `₹${Number(selectedRestaurant.subscription.price).toLocaleString("en-IN")}`
              : "Free"}
          </p>
        </div>
      </div>

      {/* Subscription Details (flat with hairline separator) */}
      <div className="pt-5 border-t border-theme-faded space-y-4">
        <h4 className="text-sm font-semibold text-theme">Subscription details</h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted">Package plan</p>
            <p className="text-sm font-medium text-theme mt-0.5">{packageName}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Subscription status</p>
            <div className="mt-0.5">
              <StatusBadge status={selectedRestaurant.subscription?.status} type="subscription" />
            </div>
          </div>
          <div>
            <p className="text-xs text-muted">Duration</p>
            <p className="text-sm text-theme mt-0.5">
              {selectedRestaurant.subscription?.durationDisplay ||
                selectedRestaurant.subscription?.duration ||
                "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">Plan price</p>
            <p className="text-sm font-mono-tabular text-theme mt-0.5">
              {selectedRestaurant.subscription?.price != null &&
              !isNaN(Number(selectedRestaurant.subscription.price))
                ? `₹${Number(selectedRestaurant.subscription.price).toLocaleString("en-IN")}`
                : "—"}
            </p>
          </div>
          <div className="flex items-start gap-2">
            <Calendar size={14} strokeWidth={1.5} className="text-muted mt-0.5" />
            <div>
              <p className="text-xs text-muted">Start date</p>
              <p className="text-sm font-mono-tabular text-theme mt-0.5">
                {formatDate(selectedRestaurant.subscription?.startDate)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Calendar size={14} strokeWidth={1.5} className="text-muted mt-0.5" />
            <div>
              <p className="text-xs text-muted">End date</p>
              <p className="text-sm font-mono-tabular text-theme mt-0.5">
                {formatDate(selectedRestaurant.subscription?.endDate)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Link to Subscriptions Module (flat with hairline separator) */}
      <div className="pt-5 border-t border-theme-faded flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-theme">Need to change or renew subscription?</p>
          <p className="text-xs text-secondary mt-0.5">
            Manage billing, renew, or change plans in the Subscriptions module.
          </p>
        </div>
        <Button
          variant="secondary"
          size="md"
          onClick={() => {
            closeDetails();
            navigate("/subscriptions");
          }}
          className="shrink-0"
        >
          <span>Open subscriptions</span>
          <ExternalLink size={14} strokeWidth={1.5} />
        </Button>
      </div>
    </div>
  );

  const renderFeatures = () => (
    <div className="space-y-6">
      {/* Platform Features (flat divided rows) */}
      <div className="space-y-3">
        <div>
          <h4 className="text-sm font-semibold text-theme">Platform features</h4>
          <p className="text-xs text-secondary mt-0.5">
            Modules and services enabled for this restaurant tier
          </p>
        </div>
        <div className="divide-y divide-theme-faded">
          {platformFeatures.map((feature) => (
            <div key={feature.id} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {feature.enabled ? (
                  <CheckCircle2 size={15} strokeWidth={1.5} className="text-[#16a34a] shrink-0" />
                ) : (
                  <XCircle size={15} strokeWidth={1.5} className="text-muted shrink-0" />
                )}
                <span className="text-sm text-theme truncate">{feature.name}</span>
              </div>
              <span
                className={`text-xs font-medium ${
                  feature.enabled ? "text-[#16a34a]" : "text-muted"
                }`}
              >
                {feature.enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Operational Settings (flat with hairline separator) */}
      <div className="pt-5 border-t border-theme-faded space-y-3">
        <div>
          <h4 className="text-sm font-semibold text-theme">Operational settings</h4>
          <p className="text-xs text-secondary mt-0.5">
            Live status of ordering and public availability
          </p>
        </div>
        <div className="divide-y divide-theme-faded">
          <div className="py-2.5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-theme">Accept orders</p>
              <p className="text-xs text-secondary">Table &amp; online QR ordering</p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                selectedRestaurant.settings?.acceptOrders !== false
                  ? "text-[#16a34a]"
                  : "text-[#dc2626]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  selectedRestaurant.settings?.acceptOrders !== false
                    ? "bg-[#16a34a]"
                    : "bg-[#dc2626]"
                }`}
              />
              {selectedRestaurant.settings?.acceptOrders !== false ? "Active" : "Paused"}
            </span>
          </div>

          <div className="py-2.5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-theme">Public directory</p>
              <p className="text-xs text-secondary">Shown on platform search</p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                selectedRestaurant.settings?.showOnPublicWebsite
                  ? "text-[#16a34a]"
                  : "text-muted"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  selectedRestaurant.settings?.showOnPublicWebsite
                    ? "bg-[#16a34a]"
                    : "bg-[var(--color-border)]"
                }`}
              />
              {selectedRestaurant.settings?.showOnPublicWebsite ? "Visible" : "Hidden"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/45" onClick={closeDetails} />
      <div className="relative bg-surface w-full max-w-2xl h-full flex flex-col border-l border-theme shadow-[0_8px_24px_rgba(0,0,0,0.08)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-faded bg-surface">
          <div>
            <h2 className="text-base font-semibold text-theme">Restaurant details</h2>
            <p className="text-xs text-secondary mt-0.5">{selectedRestaurant.name}</p>
          </div>
          <button
            type="button"
            onClick={closeDetails}
            className="p-1.5 text-secondary hover:text-theme hover:bg-surface-raised rounded-lg transition-colors cursor-pointer"
            title="Close drawer"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-theme-faded px-6 bg-surface">
          <button
            type="button"
            onClick={() => setDetailsDrawerTab("overview")}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              currentTab === "overview"
                ? "border-primary text-primary"
                : "border-transparent text-secondary hover:text-theme"
            }`}
          >
            <Info size={15} strokeWidth={1.5} />
            <span>Overview</span>
          </button>
          <button
            type="button"
            onClick={() => setDetailsDrawerTab("subscription")}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              currentTab === "subscription"
                ? "border-primary text-primary"
                : "border-transparent text-secondary hover:text-theme"
            }`}
          >
            <CreditCard size={15} strokeWidth={1.5} />
            <span>Subscription</span>
          </button>
          <button
            type="button"
            onClick={() => setDetailsDrawerTab("features")}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              currentTab === "features"
                ? "border-primary text-primary"
                : "border-transparent text-secondary hover:text-theme"
            }`}
          >
            <ToggleLeft size={15} strokeWidth={1.5} />
            <span>Features</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {currentTab === "overview" && renderOverview()}
          {currentTab === "subscription" && renderSubscription()}
          {currentTab === "features" && renderFeatures()}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-theme-faded bg-surface flex flex-wrap gap-3 justify-between">
          <Button
            variant={selectedRestaurant.status === "active" ? "danger" : "primary"}
            onClick={() => showConfirm("toggleStatus", selectedRestaurant)}
          >
            {selectedRestaurant.status === "active" ? "Deactivate" : "Activate"}
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => closeDetails()}>
              Close
            </Button>
            <Button
              onClick={() => {
                closeDetails();
                openEditModal(selectedRestaurant);
              }}
            >
              <Edit2 size={14} strokeWidth={1.5} /> Edit
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
