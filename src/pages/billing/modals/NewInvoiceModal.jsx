import { useCallback, useState } from "react";
import { toast } from "sonner";
import { billingAPI } from "../../../api/billing";
import { restaurantAPI } from "../../../api/restaurantAPI";
import { useLoad } from "../../../utils/useLoad";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Modal from "../../../components/ui/Modal";
import Select from "../../../components/ui/Select";

export default function NewInvoiceModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ restaurantId: "", label: "", amount: "", dueDays: 7 });
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => (await restaurantAPI.getRestaurants({ limit: 500 })).data, []);
  const restaurants = useLoad(load);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.restaurantId) {
      toast.error("Choose a restaurant");
      return;
    }
    setSaving(true);
    try {
      const res = await billingAPI.createInvoice({ ...form, amount: Number(form.amount), dueDays: Number(form.dueDays) });
      toast.success(res.message);
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err.message || "Couldn't create the invoice");
      setSaving(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="New invoice">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-secondary">For one-off charges such as setup or printed standees. To sell a plan, use Subscriptions.</p>
        <Select
          label="Restaurant"
          required
          value={form.restaurantId}
          onChange={(restaurantId) => setForm((f) => ({ ...f, restaurantId }))}
          disabled={!restaurants.data}
          placeholder={restaurants.loading ? "Loading" : "Choose a restaurant"}
          error={restaurants.error}
          options={(restaurants.data || []).map((r) => ({ value: r._id || r.id, label: r.name }))}
        />
        <Input label="What it is for" required maxLength={200} value={form.label} onChange={set("label")} placeholder="Printed QR standees" />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Amount (₹)" required type="number" min="1" step="0.01" value={form.amount} onChange={set("amount")} hint="GST is added on top" />
          <Input label="Due in days" required type="number" min="1" max="90" value={form.dueDays} onChange={set("dueDays")} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>Create invoice</Button>
        </div>
      </form>
    </Modal>
  );
}
