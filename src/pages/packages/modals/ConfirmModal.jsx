import { useState } from "react";
import { toast } from "sonner";
import { usePackagesStore } from "../../../store/packagesStore";
import { plural } from "../../../utils/format";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";

function contentFor(action, plan) {
  if (action === "delete") {
    return { title: `Delete ${plan.name}`, text: "This draft has never been sold. Deleting it can't be undone.", label: "Delete draft", danger: true };
  }
  if (plan.status === "active") {
    const customers = plan.customers ? ` ${plural(plan.customers, "restaurant")} on it can use it until it ends, then choose another plan.` : "";
    return { title: `Retire ${plan.name}`, text: `Restaurants can no longer buy or renew this plan.${customers}`, label: "Retire plan", danger: true };
  }
  return {
    title: `Put ${plan.name} on sale`,
    text: plan.restaurantName ? `${plan.restaurantName} can buy it from their Subscription page.` : "Every restaurant can buy it, and it shows on the public pricing list.",
    label: "Put on sale",
  };
}

export default function ConfirmModal() {
  const { showConfirmModal, confirmAction, selectedPackage, hideConfirm, closeDetails, toggleStatus, deletePackage } = usePackagesStore();
  const [saving, setSaving] = useState(false);

  if (!showConfirmModal || !selectedPackage) return null;
  const content = contentFor(confirmAction, selectedPackage);

  const confirm = async () => {
    setSaving(true);
    try {
      const action = confirmAction === "delete" ? deletePackage : toggleStatus;
      toast.success(await action(selectedPackage._id));
      hideConfirm();
      closeDetails();
    } catch (err) {
      toast.error(err.message || "That didn't work. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen onClose={hideConfirm} title={content.title} size="sm">
      <p className="text-sm text-secondary mb-6">{content.text}</p>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={hideConfirm} disabled={saving}>Cancel</Button>
        <Button variant={content.danger ? "danger" : "primary"} loading={saving} onClick={confirm}>{content.label}</Button>
      </div>
    </Modal>
  );
}
