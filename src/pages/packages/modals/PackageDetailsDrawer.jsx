import { useCallback, useEffect } from "react";
import { Check, X } from "lucide-react";
import { packagesAPI } from "../../../api/packages";
import { usePackagesStore } from "../../../store/packagesStore";
import { useModulesStore } from "../../../store/modulesStore";
import { useLoad } from "../../../utils/useLoad";
import { plural, rupees, showDate } from "../../../utils/format";
import Button from "../../../components/ui/Button";
import StatusDot from "../../../components/ui/StatusDot";
import { PLAN_STATUS, durationLabel } from "../data/planStatus";

function Section({ title, children }) {
  return (
    <section className="pt-5 border-t border-theme-faded">
      <h3 className="text-sm font-medium text-theme mb-2">{title}</h3>
      {children}
    </section>
  );
}

function Versions({ planId }) {
  const load = useCallback(async () => (await packagesAPI.getVersions(planId)).data, [planId]);
  const { data, error } = useLoad(load);
  if (error) return <p className="text-sm text-secondary">{error}</p>;
  if (!data) return <div className="h-10 rounded-lg bg-surface-raised animate-pulse" aria-label="Loading versions" />;
  return (
    <ul className="divide-y divide-theme-faded">
      {data.map((v) => (
        <li key={v.version} className="py-2.5 flex justify-between gap-4 text-sm">
          <div>
            <p className="text-theme">Version {v.version}{v.current ? ", on sale now" : ""}</p>
            <p className="text-xs text-secondary mt-0.5">
              {plural(v.features.length, "module")}, {plural(v.maxTables, "table")}, {v.pricing.map((t) => rupees(t.price)).join(" / ")}
            </p>
          </div>
          <div className="text-right text-xs text-secondary shrink-0">
            <p>{plural(v.customers, "restaurant")}</p>
            <p className="font-mono-tabular">{showDate(v.createdAt)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function PackageDetailsDrawer() {
  const { showDetailsDrawer, selectedPackage: plan, closeDetails, showConfirm, openEditModal } = usePackagesStore();
  const { modules, fetchModules } = useModulesStore();
  const open = showDetailsDrawer && Boolean(plan);

  useEffect(() => {
    if (open && !modules) fetchModules();
  }, [open, modules, fetchModules]);

  if (!open) return null;
  const [tone, label] = PLAN_STATUS[plan.status] || PLAN_STATUS.inactive;
  const included = (modules || []).filter((m) => plan.features?.includes(m.key));

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/45" onClick={closeDetails} />
      <div role="dialog" aria-label={plan.name} className="relative bg-surface w-full max-w-xl h-full flex flex-col border-l border-theme">
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-faded">
          <h2 className="text-base font-medium text-theme">{plan.name}</h2>
          <button type="button" onClick={closeDetails} aria-label="Close" className="p-1.5 text-secondary hover:text-theme hover:bg-surface-raised rounded-lg cursor-pointer">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="space-y-2">
            <StatusDot tone={tone}>{label}</StatusDot>
            {plan.restaurantName && <p className="text-sm text-theme">Only for {plan.restaurantName}</p>}
            {plan.description && <p className="text-sm text-secondary">{plan.description}</p>}
            <p className="text-sm text-secondary">
              Up to {plural(plan.maxTables, "table")}, {plural(plan.customers || 0, "restaurant")} on it now
            </p>
          </div>

          <Section title="Prices">
            {plan.isTrial ? (
              <p className="text-sm text-secondary">Free for {durationLabel(plan.pricing?.[0]?.durationDays || 30)}</p>
            ) : (
              <ul className="space-y-1.5">
                {(plan.pricing || []).map((t) => (
                  <li key={t.durationDays} className="flex justify-between text-sm">
                    <span className="text-secondary">{durationLabel(t.durationDays)}{t.isPopular ? ", popular" : ""}</span>
                    <span className="font-mono-tabular text-theme">{rupees(t.price)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Modules">
            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5">
              {included.map((m) => (
                <li key={m.key} className="flex items-start gap-2 text-sm text-theme">
                  <Check size={14} strokeWidth={2} className="text-[#16a34a] shrink-0 mt-1" /> {m.name}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Versions">
            <Versions key={`${plan._id}-${plan.version}`} planId={plan._id} />
          </Section>
        </div>

        <div className="px-6 py-4 border-t border-theme-faded flex gap-2">
          <Button
            onClick={() => {
              closeDetails();
              openEditModal(plan);
            }}
          >
            Edit plan
          </Button>
          <Button variant="secondary" onClick={() => showConfirm("toggleStatus", plan)}>
            {plan.status === "active" ? "Retire" : "Put on sale"}
          </Button>
        </div>
      </div>
    </div>
  );
}
