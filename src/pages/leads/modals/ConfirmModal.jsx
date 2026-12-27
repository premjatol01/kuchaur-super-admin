import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { useLeadsStore } from "../../../store/leadsStore";
import { leadStages } from "../data/leadData";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";

export default function ConfirmModal() {
  const {
    showConfirmModal,
    hideConfirm,
    confirmAction,
    confirmPayload,
    selectedLead,
    toggleStatus,
    changeStage,
  } = useLeadsStore();
  const [loading, setLoading] = useState(false);

  if (!showConfirmModal) return null;

  const isRevertStage = confirmAction === "revertStage";
  const isDeactivating = selectedLead?.status === "active";

  const fromStageLabel =
    leadStages.find((s) => s.value === confirmPayload?.fromStage)?.label ||
    confirmPayload?.fromStage;
  const targetStageLabel =
    leadStages.find((s) => s.value === confirmPayload?.targetStage)?.label ||
    confirmPayload?.targetStage;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      if (isRevertStage && selectedLead && confirmPayload?.targetStage) {
        await changeStage(selectedLead.id, confirmPayload.targetStage);
        toast.success(`Lead moved to ${targetStageLabel}`);
        hideConfirm();
      } else if (confirmAction === "toggleStatus" && selectedLead) {
        await toggleStatus(selectedLead.id);
        toast.success(`Lead ${selectedLead.status === "active" ? "deactivated" : "activated"} successfully`);
        hideConfirm();
      }
    } catch (err) {
      toast.error(err?.message || "Action failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={showConfirmModal}
      onClose={hideConfirm}
      title={isRevertStage ? "Confirm Stage Change" : "Confirm Action"}
      size="sm"
    >
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-amber-500/15 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={24} className="text-amber-600" />
        </div>

        <h3 className="text-base font-semibold text-theme mb-2">
          {isRevertStage
            ? "Move Lead to Previous Stage?"
            : isDeactivating
            ? "Deactivate Lead?"
            : "Activate Lead?"}
        </h3>

        <p className="text-sm text-secondary mb-6 leading-relaxed">
          {isRevertStage ? (
            <>
              Are you sure you want to move{" "}
              <strong className="text-theme">{selectedLead?.restaurantName}</strong>{" "}
              back from <strong className="text-theme">{fromStageLabel}</strong> to{" "}
              <strong className="text-theme">{targetStageLabel}</strong>?
            </>
          ) : isDeactivating ? (
            `Are you sure you want to deactivate "${selectedLead?.restaurantName}"? This lead will no longer appear in active lists.`
          ) : (
            `Are you sure you want to activate "${selectedLead?.restaurantName}"?`
          )}
        </p>

        <div className="flex gap-3 justify-center">
          <Button variant="secondary" size="md" onClick={hideConfirm} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant={isRevertStage ? "primary" : isDeactivating ? "danger" : "primary"}
            size="md"
            onClick={handleConfirm}
            loading={loading}
          >
            {isRevertStage ? "Move Lead" : isDeactivating ? "Deactivate" : "Activate"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}