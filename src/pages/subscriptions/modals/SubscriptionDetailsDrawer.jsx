import { X, RefreshCw, Package, Power, Calendar, CheckCircle, XCircle, Clock } from "lucide-react";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import { getFeaturesByPackageName, getFeaturesByIds } from "../data/featureHelper";
import Button from "../../../components/ui/Button";

export default function SubscriptionDetailsDrawer() {
  const {
    showDetailsDrawer,
    selectedSubscription,
    closeDetails,
    openRenewModal,
    openChangePackageModal,
    showConfirm,
  } = useSubscriptionsStore();

  if (!showDetailsDrawer || !selectedSubscription) return null;

  const features =
    selectedSubscription.features && selectedSubscription.features.length > 0
      ? getFeaturesByIds(selectedSubscription.features)
      : getFeaturesByPackageName(selectedSubscription.packageName);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDaysRemaining = () => {
    const now = new Date();
    const end = new Date(selectedSubscription.endDate);
    return Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  };

  const daysRemaining = getDaysRemaining();
  const isExpired = selectedSubscription.status === "expired";
  const isCancelled = selectedSubscription.status === "cancelled";
  const isScheduled = selectedSubscription.status === "scheduled";
  const isActive = selectedSubscription.status === "active";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/45" onClick={closeDetails} />
      <div className="relative bg-surface w-full max-w-2xl h-full flex flex-col border-l border-theme shadow-[0_8px_24px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-faded bg-surface">
          <div>
            <h2 className="text-base font-semibold text-theme">Subscription details</h2>
            <p className="text-xs text-secondary mt-0.5">{selectedSubscription.restaurantName}</p>
          </div>
          <button
            type="button"
            onClick={closeDetails}
            className="p-1.5 text-secondary hover:text-theme hover:bg-surface-raised rounded-lg transition-colors cursor-pointer"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Header summary (flat) */}
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-theme">{selectedSubscription.restaurantName}</h3>
                <p className="text-xs font-mono-tabular text-muted mt-0.5">
                  ID: {selectedSubscription._id || selectedSubscription.id}
                </p>
              </div>
              <StatusBadge status={selectedSubscription.status} />
            </div>
            <div className="pt-3 border-t border-theme-faded grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted">Admin name</p>
                <p className="text-sm font-medium text-theme mt-0.5">
                  {selectedSubscription.adminName || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Admin email</p>
                <p className="text-sm text-theme truncate mt-0.5">
                  {selectedSubscription.adminEmail || "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Subscription Validity (flat with hairline separator) */}
          <div className="pt-5 border-t border-theme-faded space-y-4">
            <h4 className="text-sm font-semibold text-theme">Subscription validity</h4>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted">Start date</p>
                <p className="text-sm font-medium font-mono-tabular text-theme mt-0.5">
                  {formatDate(selectedSubscription.startDate)}
                </p>
              </div>
              <div className="flex-1 h-px bg-[var(--color-border-faded)]" />
              <div className="text-right">
                <p className="text-xs text-muted">End date</p>
                <p className="text-sm font-medium font-mono-tabular text-theme mt-0.5">
                  {formatDate(selectedSubscription.endDate)}
                </p>
              </div>
            </div>
            <div>
              {isActive && daysRemaining > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16a34a] font-mono-tabular">
                  <Clock size={14} strokeWidth={1.5} />
                  {daysRemaining} days remaining
                </span>
              )}
              {isExpired && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#dc2626]">
                  <XCircle size={14} strokeWidth={1.5} />
                  Expired on {formatDate(selectedSubscription.endDate)}
                </span>
              )}
              {isCancelled && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                  <XCircle size={14} strokeWidth={1.5} />
                  Subscription cancelled
                </span>
              )}
              {isScheduled && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563eb]">
                  <Clock size={14} strokeWidth={1.5} />
                  Starts on {formatDate(selectedSubscription.startDate)}
                </span>
              )}
            </div>
          </div>

          {/* Subscription Information */}
          <div className="pt-5 border-t border-theme-faded space-y-4">
            <h4 className="text-sm font-semibold text-theme">Subscription information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted">Package</p>
                <p className="text-sm font-medium text-theme mt-0.5">{selectedSubscription.packageName}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Duration</p>
                <p className="text-sm font-mono-tabular text-theme mt-0.5">
                  {selectedSubscription.durationDisplay || `${selectedSubscription.duration} Days`}
                </p>
              </div>
              <div className="flex items-start gap-2">
                <Calendar size={14} strokeWidth={1.5} className="text-muted mt-0.5" />
                <div>
                  <p className="text-xs text-muted">Created</p>
                  <p className="text-sm font-mono-tabular text-theme mt-0.5">
                    {formatDate(selectedSubscription.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar size={14} strokeWidth={1.5} className="text-muted mt-0.5" />
                <div>
                  <p className="text-xs text-muted">Updated</p>
                  <p className="text-sm font-mono-tabular text-theme mt-0.5">
                    {formatDate(selectedSubscription.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Included Features */}
          <div className="pt-5 border-t border-theme-faded space-y-3">
            <h4 className="text-sm font-semibold text-theme">Included features</h4>
            <div className="divide-y divide-theme-faded">
              {features.map((feature) => (
                <div key={feature.id} className="flex items-start gap-2.5 py-2.5">
                  <CheckCircle size={15} strokeWidth={1.5} className="text-[#16a34a] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-theme">{feature.name}</p>
                    <p className="text-xs text-secondary mt-0.5">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-theme-faded bg-surface flex flex-wrap gap-3 justify-between">
          <div className="flex gap-2">
            {isActive && (
              <>
                <Button variant="secondary" onClick={() => { closeDetails(); openRenewModal(selectedSubscription); }}>
                  <RefreshCw size={14} strokeWidth={1.5} /> Renew
                </Button>
                <Button variant="secondary" onClick={() => { closeDetails(); openChangePackageModal(selectedSubscription); }}>
                  <Package size={14} strokeWidth={1.5} /> Change
                </Button>
                <Button variant="danger" onClick={() => showConfirm("cancel", selectedSubscription)}>
                  Cancel
                </Button>
              </>
            )}
            {(isExpired || isCancelled) && (
              <>
                <Button onClick={() => { closeDetails(); openRenewModal(selectedSubscription); }}>
                  <RefreshCw size={14} strokeWidth={1.5} /> Renew
                </Button>
                <Button variant="secondary" onClick={() => { closeDetails(); openChangePackageModal(selectedSubscription); }}>
                  <Package size={14} strokeWidth={1.5} /> Change
                </Button>
              </>
            )}
            {isCancelled && (
              <Button onClick={() => showConfirm("reactivate", selectedSubscription)}>
                <Power size={14} strokeWidth={1.5} /> Reactivate
              </Button>
            )}
          </div>
          <Button variant="secondary" onClick={closeDetails}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const config = {
    active: { label: "Active", dot: "bg-[#16a34a]", text: "text-[#16a34a]" },
    expiring: { label: "Expiring soon", dot: "bg-[#c27803]", text: "text-[#c27803]" },
    expired: { label: "Expired", dot: "bg-[#dc2626]", text: "text-[#dc2626]" },
    cancelled: { label: "Cancelled", dot: "bg-gray-400", text: "text-muted" },
    scheduled: { label: "Scheduled", dot: "bg-[#2563eb]", text: "text-[#2563eb]" },
  };
  const { label, dot, text } = config[status] || config.active;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
