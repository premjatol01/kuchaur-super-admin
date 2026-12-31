import DataTable from "../../../components/ui/DataTable";
import StatusDot from "../../../components/ui/StatusDot";
import Button from "../../../components/ui/Button";
import { rupees } from "../../../utils/format";
import { PLAN_STATUS, durationLabel } from "../data/planStatus";

export default function PackageTable({ packages, loading, error, onRetry, onView, onEdit, onToggleStatus, onDelete }) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <DataTable
        rows={loading ? null : packages}
        error={error}
        onRetry={onRetry}
        empty="No plans match"
        columns={[
          {
            label: "Plan",
            render: (p) => (
              <div className="min-w-[160px] max-w-[260px]">
                <button type="button" onClick={() => onView(p)} className="font-medium text-left hover:underline cursor-pointer">{p.name}</button>
                <p className="text-xs text-secondary truncate mt-0.5">
                  {p.restaurantName ? `Only for ${p.restaurantName}` : p.description}
                </p>
              </div>
            ),
          },
          { label: "Tables", render: (p) => <span className="font-mono-tabular">{p.maxTables}</span> },
          {
            label: "Prices",
            render: (p) =>
              p.isTrial ? (
                <span>Free for {durationLabel(p.pricing?.[0]?.durationDays || 30)}</span>
              ) : (
                <div className="space-y-0.5">
                  {(p.pricing || []).map((t) => (
                    <p key={t.durationDays} className="whitespace-nowrap font-mono-tabular">
                      {rupees(t.price)} <span className="text-secondary">for {durationLabel(t.durationDays)}</span>
                    </p>
                  ))}
                </div>
              ),
          },
          { label: "Modules", render: (p) => <span className="font-mono-tabular">{p.features?.length || 0}</span> },
          { label: "Customers", render: (p) => <span className="font-mono-tabular">{p.customers || 0}</span> },
          {
            label: "Status",
            render: (p) => {
              const [tone, label] = PLAN_STATUS[p.status] || PLAN_STATUS.inactive;
              return <StatusDot tone={tone}>{label}</StatusDot>;
            },
          },
          {
            render: (p) => (
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => onEdit(p)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => onToggleStatus(p)}>
                  {p.status === "active" ? "Retire" : "Put on sale"}
                </Button>
                {p.status === "draft" && <Button size="sm" variant="ghost" onClick={() => onDelete(p)}>Delete</Button>}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
