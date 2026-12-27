import { useState, useRef } from "react";
import { Eye, Pencil, Power, Users, Layers } from "lucide-react";

const getTierShortLabel = (tier) => {
  if (tier.durationDays === 30) return tier.price === 0 ? "Trial" : "1 mo";
  if (tier.durationDays === 90 || tier.duration === "3_months") return "3 mos";
  if (tier.durationDays === 180 || tier.duration === "6_months") return "6 mos";
  if (tier.durationDays === 365 || tier.duration === "12_months") return "1 yr";
  return `${tier.durationDays}d`;
};

export default function PackageTable({ 
  packages, 
  loading,
  onView,
  onEdit,
  onToggleStatus,
}) {
  const containerRef = useRef(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-12 text-center">
        <div className="inline-block w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm text-secondary">Loading packages</p>
      </div>
    );
  }

  if (packages.length === 0) {
    return (
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-theme border-b border-theme-faded sticky top-0 z-10">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted w-48">Package</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-32">Table limit</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-80">Pricing tiers</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28">Features</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted w-32">Created</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted w-24">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={7} className="px-4 py-24 text-center text-sm text-muted">
                  No packages found
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden" ref={containerRef}>
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-theme border-b border-theme-faded sticky top-0 z-10">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted w-48">Package</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-32">Table limit</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-80">Pricing tiers</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28">Features</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-28">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted w-32">Created</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-muted w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {packages.map((pkg) => {
              const pId = pkg._id || pkg.id;
              return (
                <tr key={pId} className="border-b border-theme-faded hover:bg-surface-raised/45 transition-colors duration-150">
                  {/* Package Name & Desc */}
                  <td className="px-5 py-4">
                    <div>
                      <p className="font-medium text-theme text-sm">{pkg.name}</p>
                      <p className="text-xs text-muted truncate max-w-xs mt-0.5">{pkg.description}</p>
                    </div>
                  </td>

                  {/* Table Capacity Limit */}
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular px-2.5 py-1 rounded-md bg-surface-raised border border-theme text-theme font-medium whitespace-nowrap">
                      <Users size={13} strokeWidth={1.5} className="text-muted" />
                      {pkg.maxTables ? `${pkg.maxTables} tables` : "15 tables"}
                    </span>
                  </td>

                  {/* Multi-duration Pricing */}
                  <td className="px-4 py-4">
                    {pkg.pricing && pkg.pricing.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {pkg.pricing.map((tier) => (
                          <div
                            key={tier.duration}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono-tabular border ${
                              tier.isPopular
                                ? "bg-surface-raised border-[var(--color-primary)]/40 text-theme font-medium"
                                : "bg-surface border-theme text-theme"
                            }`}
                            title={`${tier.durationDisplay} (${tier.durationDays} days): ₹${tier.price.toLocaleString()}`}
                          >
                            <span className="text-muted">
                              {getTierShortLabel(tier)}:
                            </span>
                            <span>{tier.price === 0 ? "₹0" : `₹${tier.price.toLocaleString()}`}</span>
                            {tier.isPopular && (
                              <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" title="Popular tier" />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-sm font-medium font-mono-tabular text-theme">
                        ₹{pkg.price ? pkg.price.toLocaleString() : "0"}
                      </span>
                    )}
                  </td>

                  {/* Features count */}
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular px-2.5 py-1 rounded-md bg-surface-raised border border-theme text-secondary whitespace-nowrap">
                      <Layers size={12} strokeWidth={1.5} className="text-muted" />
                      {pkg.features?.length || 0} features
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-4">
                    <StatusBadge status={pkg.status} />
                  </td>

                  {/* Created */}
                  <td className="px-4 py-4">
                    <span className="text-xs font-mono-tabular text-muted">{formatDate(pkg.createdAt)}</span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button 
                        onClick={() => onView(pkg)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-theme hover:bg-surface-raised rounded-lg transition-colors duration-150 cursor-pointer"
                        title="View details"
                      >
                        <Eye size={14} strokeWidth={1.5} className="text-muted" />
                        <span>View</span>
                      </button>
                      {onEdit && (
                        <button
                          onClick={() => onEdit(pkg)}
                          className="p-1.5 text-secondary hover:text-theme hover:bg-surface-raised rounded-lg transition-colors duration-150 cursor-pointer"
                          title="Edit package"
                        >
                          <Pencil size={14} strokeWidth={1.5} />
                        </button>
                      )}
                      <button
                        onClick={() => onToggleStatus(pkg)}
                        className={`p-1.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                          pkg.status === "active" 
                            ? "text-red-600 hover:bg-red-500/10" 
                            : "text-[#16a34a] hover:bg-emerald-500/10"
                        }`}
                        title={pkg.status === "active" ? "Deactivate package" : "Activate package"}
                      >
                        <Power size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const isActive = status === "active";

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-xs font-medium text-theme">
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-[#16a34a]" : "bg-[#dc2626]"}`} />
      <span>{isActive ? "Active" : "Inactive"}</span>
    </span>
  );
}
