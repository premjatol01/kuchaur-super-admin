import { useState } from "react";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import { showDate } from "../../../utils/format";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";

function CancelChoice({ sub, value, onChange }) {
  const options = [
    ["end", `On ${showDate(sub.endDate)}`, "The restaurant keeps the time it paid for. No renewal invoice is sent."],
    ["now", "Now", "Paid modules lock straight away. Refund any payment separately."],
  ];
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm text-secondary mb-3">When should it stop?</legend>
      {options.map(([id, label, about]) => (
        <label key={id} className="flex items-start gap-3 cursor-pointer">
          <input type="radio" name="cancel-when" checked={value === id} onChange={() => onChange(id)} className="mt-1 accent-[var(--color-primary)]" />
          <span>
            <span className="block text-sm font-medium text-theme">{label}</span>
            <span className="block text-xs text-secondary">{about}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export default function ConfirmModal() {
  const { showConfirmModal, confirmAction, selectedSubscription: sub, hideConfirm, cancelSubscription, reactivateSubscription } = useSubscriptionsStore();
  const [when, setWhen] = useState("end");
  const [saving, setSaving] = useState(false);

  if (!showConfirmModal || !sub) return null;

  const cancelling = confirmAction === "cancel";
  const booked = sub.status === "scheduled";
  const canEndLater = cancelling && !booked && !sub.cancelAtEnd && new Date(sub.endDate) > new Date();

  const confirm = async () => {
    setSaving(true);
    const res = cancelling
      ? await cancelSubscription(sub._id, canEndLater ? when : "now")
      : await reactivateSubscription(sub._id);
    setSaving(false);
    if (res.success) hideConfirm();
  };

  return (
    <Modal isOpen onClose={hideConfirm} size="sm" title={cancelling ? `Cancel ${sub.packageName}` : `Reactivate ${sub.packageName}`}>
      {canEndLater ? (
        <CancelChoice sub={sub} value={when} onChange={setWhen} />
      ) : (
        <p className="text-sm text-secondary">
          {!cancelling
            ? `${sub.restaurantName} gets this plan back until ${showDate(sub.endDate)}.`
            : booked
            ? "The booked plan will not start. Refund any payment separately."
            : "Paid modules lock straight away. Refund any payment separately."}
        </p>
      )}
      <div className="flex justify-end gap-3 pt-6">
        <Button variant="secondary" onClick={hideConfirm} disabled={saving}>Back</Button>
        <Button variant={cancelling ? "danger" : "primary"} loading={saving} onClick={confirm}>
          {cancelling ? "Cancel plan" : "Reactivate"}
        </Button>
      </div>
    </Modal>
  );
}
