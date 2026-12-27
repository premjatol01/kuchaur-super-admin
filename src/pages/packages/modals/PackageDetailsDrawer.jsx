import { X, Calendar, CheckCircle, XCircle, Users, Layers } from "lucide-react";
import { usePackagesStore } from "../../../store/packagesStore";
import { getFeatureById } from "../data/featureData";
import Button from "../../../components/ui/Button";

export default function PackageDetailsDrawer() {
  const { showDetailsDrawer, selectedPackage, closeDetails, showConfirm, openEditModal } = usePackagesStore();

  if (!showDetailsDrawer || !selectedPackage) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/45" onClick={closeDetails} />
      <div className="relative bg-surface w-full max-w-2xl h-full flex flex-col border-l border-theme shadow-[0_8px_24px_rgba(0,0,0,0.08)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-faded bg-surface">
          <div>
            <h2 className="text-base font-semibold text-theme">Package details</h2>
            <p className="text-xs text-secondary mt-0.5">{selectedPackage.name}</p>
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
          {/* Package Overview (flat) */}
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-semibold text-theme">{selectedPackage.name}</h3>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      selectedPackage.status === "active" ? "text-[#16a34a]" : "text-[#dc2626]"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        selectedPackage.status === "active" ? "bg-[#16a34a]" : "bg-[#dc2626]"
                      }`}
                    />
                    {selectedPackage.status === "active" ? "Active" : "Inactive"}
                  </span>
                </div>
                {selectedPackage.description && (
                  <p className="text-sm text-secondary mt-1.5 leading-relaxed">
                    {selectedPackage.description}
                  </p>
                )}
              </div>
              <span className="text-xs font-mono-tabular px-2.5 py-1 rounded-md bg-surface-raised border border-theme text-theme shrink-0">
                {selectedPackage.maxTables || 15} tables max
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-theme-faded">
              <div className="flex items-center gap-2.5">
                <Users size={15} strokeWidth={1.5} className="text-muted shrink-0" />
                <div>
                  <p className="text-xs text-muted">Table capacity</p>
                  <p className="text-sm font-medium font-mono-tabular text-theme">
                    Up to {selectedPackage.maxTables || 15} tables
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Layers size={15} strokeWidth={1.5} className="text-muted shrink-0" />
                <div>
                  <p className="text-xs text-muted">Features included</p>
                  <p className="text-sm font-medium font-mono-tabular text-theme">
                    {selectedPackage.features?.length || 0} modules
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Flexible Durations & Pricing (flat list) */}
          <div className="pt-5 border-t border-theme-faded space-y-3">
            <div>
              <h4 className="text-sm font-semibold text-theme">Durations &amp; pricing</h4>
              <p className="text-xs text-secondary mt-0.5">Pricing options available for this package</p>
            </div>
            <div className="divide-y divide-theme-faded">
              {selectedPackage.pricing && selectedPackage.pricing.length > 0 ? (
                selectedPackage.pricing.map((tier) => (
                  <div key={tier.duration} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} strokeWidth={1.5} className="text-muted shrink-0" />
                        <span className="text-sm font-medium text-theme">{tier.durationDisplay}</span>
                        {tier.isPopular && (
                          <span className="text-[11px] font-medium text-primary">Popular</span>
                        )}
                      </div>
                      <p className="text-xs text-secondary mt-0.5 pl-5 font-mono-tabular">
                        {tier.price > 0
                          ? `≈ ₹${Math.round(tier.price / (tier.durationDays / 30)).toLocaleString()} / month · ${tier.durationDays} days`
                          : `100% free · ${tier.durationDays} days`}
                      </p>
                    </div>
                    <p className="text-base font-medium font-mono-tabular text-theme shrink-0">
                      {tier.price === 0 ? "Free" : `₹${tier.price.toLocaleString()}`}
                    </p>
                  </div>
                ))
              ) : (
                <div className="py-3 flex items-center justify-between">
                  <span className="text-sm text-secondary">
                    {selectedPackage.durationDisplay || "Fixed duration"}
                  </span>
                  <span className="text-sm font-medium font-mono-tabular text-theme">
                    ₹{selectedPackage.price ? selectedPackage.price.toLocaleString() : "0"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Package Specifications */}
          <div className="pt-5 border-t border-theme-faded space-y-3">
            <h4 className="text-sm font-semibold text-theme">Package specifications</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted">Package tier</p>
                <p className="text-sm font-medium text-theme mt-0.5">{selectedPackage.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Max table capacity</p>
                <p className="text-sm font-medium font-mono-tabular text-theme mt-0.5">
                  {selectedPackage.maxTables || 15} tables
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Supported durations</p>
                <p className="text-sm text-theme mt-0.5">
                  {selectedPackage.pricing
                    ?.map((p) =>
                      p.durationDays === 30
                        ? "1 Mo (Trial)"
                        : p.durationDays === 90 || p.duration === "3_months"
                        ? "3 Mos"
                        : p.durationDays === 180 || p.duration === "6_months"
                        ? "6 Mos"
                        : p.durationDays === 365 || p.duration === "12_months"
                        ? "1 Yr"
                        : `${p.durationDays} Days`
                    )
                    .join(", ") || "3 Mos, 6 Mos, 1 Yr"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Status</p>
                <p className="text-sm text-theme capitalize mt-0.5">{selectedPackage.status || "active"}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Created date</p>
                <p className="text-sm font-mono-tabular text-theme mt-0.5">
                  {formatDate(selectedPackage.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Last updated</p>
                <p className="text-sm font-mono-tabular text-theme mt-0.5">
                  {formatDate(selectedPackage.updatedAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Features List */}
          <div className="pt-5 border-t border-theme-faded space-y-3">
            <h4 className="text-sm font-semibold text-theme">Included features</h4>
            <div className="divide-y divide-theme-faded">
              {selectedPackage.features?.map((featureId) => {
                const feature = getFeatureById(featureId);
                return (
                  <div key={featureId} className="flex items-start gap-2.5 py-2.5">
                    <CheckCircle size={15} strokeWidth={1.5} className="text-[#16a34a] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-theme">
                        {feature ? feature.name : featureId}
                      </p>
                      {feature?.description && (
                        <p className="text-xs text-secondary mt-0.5">{feature.description}</p>
                      )}
                    </div>
                  </div>
                );
              })}
              {(!selectedPackage.features || selectedPackage.features.length === 0) && (
                <p className="text-sm text-secondary py-2">No features assigned</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-theme-faded bg-surface flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant={selectedPackage.status === "active" ? "danger" : "primary"}
              onClick={() => showConfirm("toggleStatus", selectedPackage)}
            >
              {selectedPackage.status === "active" ? "Deactivate package" : "Activate package"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                const pkg = selectedPackage;
                closeDetails();
                openEditModal(pkg);
              }}
            >
              Edit package
            </Button>
          </div>
          <Button variant="secondary" onClick={() => closeDetails()}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
