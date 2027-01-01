import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { restaurantAPI } from "../../../api/restaurantAPI";
import { usePackagesStore } from "../../../store/packagesStore";
import { groupModules, useModulesStore } from "../../../store/modulesStore";
import { useLoad } from "../../../utils/useLoad";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Modal from "../../../components/ui/Modal";
import Select from "../../../components/ui/Select";
import Textarea from "../../../components/ui/Textarea";

const KINDS = [
  { value: "public", label: "Every restaurant" },
  { value: "custom", label: "One restaurant" },
  { value: "trial", label: "Free trial" },
];

const kindOf = (pkg) => (pkg?.isTrial ? "trial" : pkg?.restaurantId ? "custom" : "public");

function initialForm(pkg, durations) {
  const tiers = pkg?.pricing || [];
  return {
    kind: kindOf(pkg),
    restaurantId: pkg?.restaurantId || "",
    name: pkg?.name || "",
    description: pkg?.description || "",
    maxTables: pkg?.maxTables ?? 15,
    features: pkg?.features || [],
    prices: Object.fromEntries(durations.map((d) => [d.durationDays, tiers.find((t) => t.durationDays === d.durationDays)?.price ?? ""])),
    popular: tiers.find((t) => t.isPopular)?.durationDays || null,
    applyToCurrent: false,
  };
}

function ModulePicker({ modules, value, onChange }) {
  const names = Object.fromEntries(modules.map((m) => [m.key, m.name]));

  const toggle = (module) => {
    const next = new Set(value);
    if (next.has(module.key)) {
      // Anything that needs this module goes too
      const drop = (key) => {
        next.delete(key);
        modules.filter((m) => next.has(m.key) && m.needs.some((n) => n.key === key)).forEach((m) => drop(m.key));
      };
      drop(module.key);
    } else {
      const add = (key) => {
        next.add(key);
        modules.find((m) => m.key === key)?.needs.forEach((n) => !next.has(n.key) && add(n.key));
      };
      add(module.key);
    }
    onChange([...next]);
  };

  return (
    <div className="space-y-5">
      {groupModules(modules).map(([group, items]) => (
        <fieldset key={group}>
          <legend className="text-xs font-medium text-secondary mb-1">{group}</legend>
          {items.map((m) => (
            <label key={m.key} className="flex items-start gap-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={value.includes(m.key)}
                onChange={() => toggle(m)}
                className="mt-1 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-sm font-medium text-theme">{m.name}</span>
                <span className="block text-xs text-secondary">
                  {m.description}
                  {m.needs.length > 0 && `. Needs ${m.needs.map((n) => names[n.key] || n.name).join(", ")}`}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

function RestaurantSelect({ value, onChange }) {
  const load = useCallback(async () => (await restaurantAPI.getRestaurants({ limit: 500 })).data, []);
  const { data, loading, error } = useLoad(load);
  return (
    <Select
      label="Restaurant"
      required
      value={value}
      onChange={onChange}
      disabled={!data}
      error={error}
      placeholder={loading ? "Loading" : "Choose a restaurant"}
      options={(data || []).map((r) => ({ value: r._id || r.id, label: r.name }))}
    />
  );
}

function PlanForm({ plan, onClose }) {
  const { durations, trialDuration, createPackage, updatePackage } = usePackagesStore();
  const { modules, error: modulesError, fetchModules } = useModulesStore();
  const [form, setForm] = useState(() => initialForm(plan, durations));
  const [saving, setSaving] = useState("");
  const isTrial = form.kind === "trial";
  const customers = plan?.customers || 0;

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const problem = () => {
    if (!form.name.trim()) return "Give the plan a name";
    if (form.kind === "custom" && !form.restaurantId) return "Choose the restaurant this plan is for";
    if (!(Number(form.maxTables) >= 1)) return "Enter how many tables the plan allows";
    if (!isTrial && !Object.values(form.prices).some((p) => Number(p) > 0)) return "Enter at least one price";
    if (!form.features.length) return "Choose at least one module";
    return "";
  };

  const save = async (publish) => {
    const text = problem();
    if (text) {
      toast.error(text);
      return;
    }
    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      maxTables: Number(form.maxTables),
      features: form.features,
      pricing: isTrial
        ? [{ durationDays: trialDuration.durationDays, price: 0 }]
        : durations
            .filter((d) => form.prices[d.durationDays] !== "")
            .map((d) => ({
              durationDays: d.durationDays,
              price: Number(form.prices[d.durationDays]),
              isPopular: form.popular === d.durationDays,
            })),
    };
    setSaving(publish ? "publish" : "save");
    try {
      const message = plan
        ? await updatePackage(plan._id, { ...body, applyToCurrent: form.applyToCurrent })
        : await createPackage({ ...body, isTrial, restaurantId: form.kind === "custom" ? form.restaurantId : null, publish });
      toast.success(message);
      onClose();
    } catch (err) {
      toast.error(err.message || "Couldn't save the plan. Please try again.");
      setSaving("");
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(false);
      }}
      className="space-y-6"
    >
      <div className="space-y-4">
        {!plan && <Select label="Who can buy it" value={form.kind} onChange={(v) => set("kind", v)} options={KINDS} />}
        {!plan && form.kind === "custom" && <RestaurantSelect value={form.restaurantId} onChange={(v) => set("restaurantId", v)} />}
        <div className="grid sm:grid-cols-[1fr_140px] gap-4">
          <Input label="Name" required maxLength={100} value={form.name} onChange={(e) => set("name", e.target.value)} />
          <Input label="Table limit" required type="number" min={1} max={10000} value={form.maxTables} onChange={(e) => set("maxTables", e.target.value)} />
        </div>
        <Textarea label="Description" maxLength={500} rows={2} value={form.description} onChange={(e) => set("description", e.target.value)} />
      </div>

      {isTrial ? (
        <p className="text-sm text-secondary">Free for {trialDuration.durationDays} days. Each restaurant can use a trial once.</p>
      ) : (
        <div>
          <h3 className="text-sm font-medium text-theme">Prices</h3>
          <p className="text-xs text-secondary mt-0.5 mb-3">For the whole period. Leave a price empty to not sell that length.</p>
          <div className="grid sm:grid-cols-3 gap-4">
            {durations.map((d) => (
              <div key={d.durationDays} className="space-y-2">
                <Input
                  label={`${d.label} (₹)`}
                  type="number"
                  min={1}
                  max={1000000}
                  value={form.prices[d.durationDays]}
                  onChange={(e) => setForm((f) => ({ ...f, prices: { ...f.prices, [d.durationDays]: e.target.value } }))}
                />
                <label className="flex items-center gap-2 text-xs text-secondary cursor-pointer">
                  <input
                    type="radio"
                    name="popular"
                    checked={form.popular === d.durationDays}
                    onChange={() => set("popular", d.durationDays)}
                    className="accent-[var(--color-primary)]"
                  />
                  Mark as popular
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-medium text-theme mb-3">Modules</h3>
        {modules ? (
          <ModulePicker modules={modules} value={form.features} onChange={(v) => set("features", v)} />
        ) : modulesError ? (
          <div className="flex items-center gap-3 text-sm text-theme">
            {modulesError}
            <Button type="button" size="sm" variant="secondary" onClick={fetchModules}>Try again</Button>
          </div>
        ) : (
          <div className="h-24 rounded-lg bg-surface-raised animate-pulse" aria-label="Loading modules" />
        )}
      </div>

      {customers > 0 && (
        <div className="pt-4 border-t border-theme-faded">
          <p className="text-sm text-secondary">
            {customers === 1 ? "1 restaurant is" : `${customers} restaurants are`} on this plan. They keep the modules and table limit they bought until they renew.
          </p>
          <label className="flex items-center gap-2 text-sm text-theme mt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.applyToCurrent}
              onChange={(e) => set("applyToCurrent", e.target.checked)}
              className="accent-[var(--color-primary)]"
            />
            Change modules and tables for them now
          </label>
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-theme-faded">
        <Button type="button" variant="secondary" onClick={onClose} disabled={Boolean(saving)}>Cancel</Button>
        <Button type="submit" variant={plan ? "primary" : "secondary"} loading={saving === "save"} disabled={Boolean(saving)}>{plan ? "Save changes" : "Save as draft"}</Button>
        {!plan && (
          <Button type="button" loading={saving === "publish"} disabled={Boolean(saving)} onClick={() => save(true)}>Save and put on sale</Button>
        )}
      </div>
    </form>
  );
}

export default function AddEditPackageModal() {
  const { showAddModal, closeAddModal, editingPackage } = usePackagesStore();
  if (!showAddModal) return null;
  return (
    <Modal isOpen onClose={closeAddModal} title={editingPackage ? `Edit ${editingPackage.name}` : "New plan"} size="lg">
      <PlanForm plan={editingPackage} onClose={closeAddModal} />
    </Modal>
  );
}
