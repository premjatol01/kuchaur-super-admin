export default function StatusBadge({ status }) {
  const labels = {
    active: "Active",
    inactive: "Inactive",
    expired: "Expired",
    pending: "Pending",
  };

  const dotColors = {
    active: "bg-[#16a34a]",
    inactive: "bg-[#7b7266]",
    expired: "bg-[#dc2626]",
    pending: "bg-amber-500",
  };

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-xs font-medium text-theme">
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[status] || dotColors.inactive}`} />
      <span>{labels[status] || status || "Unknown"}</span>
    </span>
  );
}