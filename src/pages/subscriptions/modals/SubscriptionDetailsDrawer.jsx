import { useCallback, useEffect } from "react";
import { Check, X } from "lucide-react";
import { billingAPI } from "../../../api/billing";
import { useModulesStore } from "../../../store/modulesStore";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import { useLoad } from "../../../utils/useLoad";
import { plural, rupees, showDate } from "../../../utils/format";
import Button from "../../../components/ui/Button";
import StatusDot from "../../../components/ui/StatusDot";

const STATUS = {
  active: ["green", "Active"],
  expiring: ["amber", "Ends soon"],
  expired: ["red", "Ended"],
  cancelled: ["gray", "Cancelled"],
  scheduled: ["blue", "Booked"],
};

const Detail = ({ label, children }) => (
  <div>
    <p className="text-xs text-muted">{label}</p>
    <p className="text-sm text-theme mt-0.5 break-words">{children || "-"}</p>
  </div>
);

const Section = ({ title, children }) => (
  <section className="pt-5 border-t border-theme-faded">
    <h3 className="text-sm font-medium text-theme mb-3">{title}</h3>
    {children}
  </section>
);

function History({ restaurantId }) {
  const load = useCallback(async () => (await billingAPI.history(restaurantId)).data, [restaurantId]);
  const { data, error } = useLoad(load);
  if (error) return <p className="text-sm text-secondary">{error}</p>;
  if (!data) return <div className="h-10 rounded-lg bg-surface-raised animate-pulse" aria-label="Loading history" />;
  if (!data.length) return <p className="text-sm text-secondary">No changes recorded yet</p>;
  return (
    <ul className="space-y-3">
      {data.map((h) => (
        <li key={h._id} className="text-sm text-theme">
          {h.message}
          <span className="block text-xs text-secondary">{showDate(h.createdAt)}{h.by ? `, ${h.by}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}

export default function SubscriptionDetailsDrawer() {
  const { showDetailsDrawer, selectedSubscription: sub, closeDetails, openRenewModal, openChangePackageModal, showConfirm } = useSubscriptionsStore();
  const { modules, fetchModules } = useModulesStore();
  const open = showDetailsDrawer && Boolean(sub);

  useEffect(() => {
    if (open && !modules) fetchModules();
  }, [open, modules, fetchModules]);

  if (!open) return null;

  const [tone, label] = STATUS[sub.status] || STATUS.active;
  const running = ["active", "expiring"].includes(sub.status);
  const booked = sub.status === "scheduled";
  const timeLeft = new Date(sub.endDate) > new Date();
  const go = (action) => {
    closeDetails();
    action(sub);
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/45" onClick={closeDetails} />
      <div role="dialog" aria-label={sub.restaurantName} className="relative bg-surface w-full max-w-xl h-full flex flex-col border-l border-theme">
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-faded">
          <h2 className="text-base font-medium text-theme">{sub.restaurantName}</h2>
          <button type="button" onClick={closeDetails} aria-label="Close" className="p-1.5 text-secondary hover:text-theme hover:bg-surface-raised rounded-lg cursor-pointer">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="space-y-4">
            <StatusDot tone={sub.cancelAtEnd ? "amber" : tone}>{sub.cancelAtEnd && running ? `Stops on ${showDate(sub.endDate)}` : label}</StatusDot>
            <div className="grid grid-cols-2 gap-4">
              <Detail label="Plan">{sub.packageName}</Detail>
              <Detail label="Price">{rupees(sub.price)}</Detail>
              <Detail label="Started">{showDate(sub.startDate)}</Detail>
              <Detail label="Ends">{showDate(sub.endDate)}</Detail>
              <Detail label="Duration">{sub.durationDisplay || plural(sub.duration, "day")}</Detail>
              <Detail label="Table limit">{sub.maxTables}</Detail>
              <Detail label="Owner">{sub.adminName}</Detail>
              <Detail label="Email">{sub.adminEmail}</Detail>
            </div>
          </div>

          <Section title="Modules in this plan">
            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5">
              {(modules || []).filter((m) => sub.features?.includes(m.key)).map((m) => (
                <li key={m.key} className="flex items-start gap-2 text-sm text-theme">
                  <Check size={14} strokeWidth={2} className="text-[#16a34a] shrink-0 mt-1" /> {m.name}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="History">
            <History restaurantId={sub.restaurantId} />
          </Section>
        </div>

        <div className="px-6 py-4 border-t border-theme-faded flex flex-wrap gap-2">
          {!booked && <Button onClick={() => go(openRenewModal)}>Renew</Button>}
          {!booked && <Button variant="secondary" onClick={() => go(openChangePackageModal)}>Change plan</Button>}
          {(sub.status === "cancelled" || sub.cancelAtEnd) && timeLeft && (
            <Button variant="secondary" onClick={() => showConfirm("reactivate", sub)}>Reactivate</Button>
          )}
          {(running || booked) && <Button variant="ghost" onClick={() => showConfirm("cancel", sub)}>Cancel plan</Button>}
        </div>
      </div>
    </div>
  );
}
