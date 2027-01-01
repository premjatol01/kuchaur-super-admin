import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { modulesAPI } from "../../api/modules";
import { restaurantAPI } from "../../api/restaurantAPI";
import { useModulesStore } from "../../store/modulesStore";
import { useLoad } from "../../utils/useLoad";
import { useAsyncAction } from "../../utils/useAsyncAction";
import { showDate } from "../../utils/format";
import Button from "../../components/ui/Button";
import DataTable from "../../components/ui/DataTable";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Select from "../../components/ui/Select";
import StatusDot from "../../components/ui/StatusDot";
import Tabs from "../../components/ui/Tabs";
import Textarea from "../../components/ui/Textarea";

const NameCell = ({ module }) => (
  <div className="min-w-[200px] max-w-sm">
    <p className="font-medium">{module.name}</p>
    {module.description && <p className="text-xs text-secondary mt-0.5">{module.description}</p>}
  </div>
);

function ActionModal({ title, submitLabel, danger, onSubmit, onClose, children }) {
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await onSubmit();
      toast.success(res.message);
      onClose();
    } catch (err) {
      toast.error(err.message || "Couldn't save. Please try again.");
      setSaving(false);
    }
  };
  return (
    <Modal isOpen onClose={onClose} title={title}>
      <form onSubmit={submit} className="space-y-4">
        {children}
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" variant={danger ? "danger" : "primary"} loading={saving}>{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
}

function EditModule({ module, onClose, onSaved }) {
  const [name, setName] = useState(module.name);
  const [description, setDescription] = useState(module.description || "");
  return (
    <ActionModal
      title={`Edit ${module.name}`}
      submitLabel="Save"
      onClose={onClose}
      onSubmit={async () => {
        const res = await modulesAPI.update(module.key, { name: name.trim(), description: description.trim() });
        onSaved();
        return res;
      }}
    >
      <Input label="Name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} hint="Restaurants see this name" />
      <Textarea label="Description" maxLength={300} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
    </ActionModal>
  );
}

function PauseModule({ module, onClose, onSaved }) {
  const [note, setNote] = useState(module.maintenanceNote || "");
  return (
    <ActionModal
      title={`Pause ${module.name}`}
      submitLabel="Pause for everyone"
      danger
      onClose={onClose}
      onSubmit={async () => {
        const res = await modulesAPI.update(module.key, { maintenance: true, maintenanceNote: note.trim() });
        onSaved();
        return res;
      }}
    >
      <p className="text-sm text-secondary">Every restaurant loses this module until you resume it. Their data is kept.</p>
      <Textarea label="Message for restaurants" maxLength={300} rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Back by 6 PM today" />
    </ActionModal>
  );
}

function Catalog() {
  const { modules, error, fetchModules } = useModulesStore();
  const [open, setOpen] = useState(null); // { type, module }
  const { isBusy, run } = useAsyncAction();

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  const resume = (module) =>
    run(`resume:${module.key}`, async () => {
      try {
        const res = await modulesAPI.update(module.key, { maintenance: false });
        toast.success(res.message);
        await fetchModules();
      } catch (err) {
        toast.error(err.message || "Couldn't resume this module");
      }
    });

  const close = () => setOpen(null);

  return (
    <>
      <DataTable
        rows={modules}
        error={modules ? "" : error}
        onRetry={fetchModules}
        rowKey={(m) => m.key}
        columns={[
          { label: "Module", render: (m) => <NameCell module={m} /> },
          { label: "Needs", render: (m) => <div className="min-w-[130px]">{m.needs.map((n) => n.name).join(", ") || "-"}</div> },
          { label: "Plans", render: (m) => <div className="min-w-[220px]">{m.plans.join(", ") || "None"}</div> },
          { label: "Exceptions", render: (m) => <span className="font-mono-tabular">{m.exceptions}</span> },
          { label: "Status", render: (m) => <StatusDot tone={m.maintenance ? "amber" : "green"}>{m.maintenance ? "Paused" : "On"}</StatusDot> },
          {
            render: (m) => (
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" disabled={isBusy(`resume:${m.key}`)} onClick={() => setOpen({ type: "edit", module: m })}>Edit</Button>
                <Button
                  size="sm"
                  variant="ghost"
                  loading={isBusy(`resume:${m.key}`)}
                  onClick={() => (m.maintenance ? resume(m) : setOpen({ type: "pause", module: m }))}
                >
                  {m.maintenance ? "Resume" : "Pause"}
                </Button>
              </div>
            ),
          },
        ]}
      />
      {open?.type === "edit" && <EditModule module={open.module} onClose={close} onSaved={fetchModules} />}
      {open?.type === "pause" && <PauseModule module={open.module} onClose={close} onSaved={fetchModules} />}
    </>
  );
}

function ChangeForRestaurant({ restaurant, module, onClose, onSaved }) {
  const turnOn = !module.available;
  const [reason, setReason] = useState("");
  const [until, setUntil] = useState("");
  return (
    <ActionModal
      title={`Turn ${turnOn ? "on" : "off"} ${module.name}`}
      submitLabel={turnOn ? "Turn on" : "Turn off"}
      danger={!turnOn}
      onClose={onClose}
      onSubmit={async () => {
        const res = await modulesAPI.setException(restaurant.id, module.key, { mode: turnOn ? "allow" : "block", reason: reason.trim(), until });
        onSaved();
        return res;
      }}
    >
      <p className="text-sm text-secondary">Only for {restaurant.name}. The plan and its price stay the same.</p>
      <Input label="Reason" required maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
      <Input label="End date" type="date" value={until} onChange={(e) => setUntil(e.target.value)} hint="Leave empty for no end date" />
    </ActionModal>
  );
}

function whyText(module, exception) {
  if (exception) {
    const until = exception.until ? ` until ${showDate(exception.until)}` : "";
    return `Exception${until}: ${exception.reason}${module.available || module.reason === "blocked" ? "" : `. ${module.message}`}`;
  }
  return module.available ? "In the plan" : module.message.replace("your plan", "the plan");
}

function ByRestaurant() {
  const [restaurantId, setRestaurantId] = useState("");
  const [changing, setChanging] = useState(null);
  const { isBusy, run } = useAsyncAction();

  const loadRestaurants = useCallback(async () => (await restaurantAPI.getRestaurants({ limit: 500 })).data, []);
  const restaurants = useLoad(loadRestaurants);
  const loadAccess = useCallback(
    async () => (restaurantId ? (await modulesAPI.forRestaurant(restaurantId)).data : null),
    [restaurantId]
  );
  const access = useLoad(loadAccess);
  const data = access.data?.restaurant.id === restaurantId ? access.data : null;

  const removeException = (module) =>
    run(`remove:${module.key}`, async () => {
      try {
        const res = await modulesAPI.removeException(restaurantId, module.key);
        toast.success(res.message);
        await access.reload();
      } catch (err) {
        toast.error(err.message || "Couldn't end this exception");
      }
    });

  return (
    <div className="space-y-4">
      <div className="px-5 pt-1 flex flex-col sm:flex-row sm:items-end gap-4">
        <Select
          label="Restaurant"
          className="w-full sm:w-80"
          value={restaurantId}
          onChange={setRestaurantId}
          disabled={!restaurants.data}
          placeholder={restaurants.loading ? "Loading" : "Choose a restaurant"}
          error={restaurants.error}
          options={(restaurants.data || []).map((r) => ({ value: r._id || r.id, label: r.name }))}
        />
        {data && (
          <p className="text-sm text-secondary sm:pb-2">
            {data.planName || "No plan"}, up to <span className="font-mono-tabular">{data.maxTables}</span> tables
          </p>
        )}
      </div>

      {!restaurantId ? (
        <p className="px-5 text-sm text-secondary">See why each module is on or off, and change one for a single restaurant.</p>
      ) : (
        <DataTable
          rows={data?.modules}
          error={access.error}
          onRetry={access.reload}
          loading={access.loading}
          rowKey={(m) => m.key}
          columns={[
            { label: "Module", render: (m) => <span className="font-medium">{m.name}</span> },
            { label: "Access", render: (m) => <StatusDot tone={m.available ? "green" : "gray"}>{m.available ? "On" : "Off"}</StatusDot> },
            {
              label: "Why",
              render: (m) => (
                <span className="text-secondary">{whyText(m, m.exception && data.exceptions.find((e) => e.moduleKey === m.key))}</span>
              ),
            },
            {
              render: (m) =>
                m.exception ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    loading={isBusy(`remove:${m.key}`)}
                    onClick={() => removeException(m)}
                  >
                    End exception
                  </Button>
                ) : ["", "plan"].includes(m.reason) ? (
                  <Button size="sm" variant="ghost" onClick={() => setChanging(m)}>Turn {m.available ? "off" : "on"}</Button>
                ) : null,
            },
          ]}
        />
      )}
      {changing && (
        <ChangeForRestaurant restaurant={data.restaurant} module={changing} onClose={() => setChanging(null)} onSaved={access.reload} />
      )}
    </div>
  );
}

export default function ModulesPage() {
  const [tab, setTab] = useState("all");
  return (
    <div className="space-y-4">
      <Tabs value={tab} onChange={setTab} items={[{ id: "all", label: "All modules" }, { id: "restaurant", label: "By restaurant" }]} />
      {tab === "all" ? <Catalog /> : <ByRestaurant />}
    </div>
  );
}
