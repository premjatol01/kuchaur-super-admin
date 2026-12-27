export default function SubscriptionSummaryCard({ summary }) {
  const pendingCount = summary.pendingVerification || 0;

  const cards = [
    { label: "Total subscriptions", value: summary.total || 0, dot: "bg-secondary" },
    { label: "Active", value: summary.active || 0, dot: "bg-[#16a34a]" },
    { label: "Expiring soon", value: summary.expiring || 0, dot: "bg-amber-500" },
    { label: "Expired", value: summary.expired || 0, dot: "bg-[#dc2626]" },
    {
      label: "Pending verification",
      value: pendingCount,
      dot: "bg-amber-500",
      alert: pendingCount > 0,
    },
  ];

  return (
    <div className="bg-surface rounded-2xl border border-theme grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-theme-faded shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      {cards.map(({ label, value, dot, alert }) => (
        <div
          key={label}
          className={`px-4 py-3.5 ${
            alert ? "bg-amber-500/[0.06]" : ""
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
            <p className="text-xs text-secondary truncate">{label}</p>
          </div>
          <p className="text-xl sm:text-2xl font-medium font-mono-tabular text-theme mt-1 leading-tight">
            {Number(value).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}
