import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Select from "../../../components/ui/Select";

const renewDurationOptions = [
  { value: "30", label: "30 Days (1 Month)" },
  { value: "90", label: "90 Days (3 Months)" },
  { value: "180", label: "180 Days (6 Months)" },
  { value: "365", label: "365 Days (1 Year)" },
];

export default function RenewSubscriptionModal() {
  const { showRenewModal, closeRenewModal, renewSubscription, selectedSubscription } = useSubscriptionsStore();
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState(30);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (showRenewModal) {
      setDuration(30);
      setShowConfirm(false);
    }
  }, [showRenewModal]);

  const currentEndDate = selectedSubscription?.endDate ? new Date(selectedSubscription.endDate) : new Date();
  const now = new Date();
  const baseDate = currentEndDate > now ? currentEndDate : now;

  const newEndDate = useMemo(() => {
    const end = new Date(baseDate);
    end.setDate(end.getDate() + Number(duration));
    return end.toISOString().split('T')[0];
  }, [baseDate, duration]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleSubmit = async () => {
    if (!selectedSubscription) return;
    
    setLoading(true);
    const subId = selectedSubscription._id || selectedSubscription.id;
    const durOpt = renewDurationOptions.find(d => Number(d.value) === Number(duration));

    const result = await renewSubscription(subId, {
      duration: Number(duration),
      durationDays: Number(duration),
      durationDisplay: durOpt?.label || `${duration} Days`
    });

    setLoading(false);
    if (result?.success) {
      closeRenewModal();
    }
  };

  if (!showRenewModal || !selectedSubscription) return null;

  if (showConfirm) {
    return (
      <Modal isOpen={showRenewModal} onClose={closeRenewModal} title="Confirm renewal" size="md">
        <div className="space-y-4">
          <div className="divide-y divide-theme-faded text-sm">
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Restaurant</span>
              <span className="text-theme font-medium">{selectedSubscription.restaurantName}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Package</span>
              <span className="text-theme font-medium">{selectedSubscription.packageName}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Current expiry</span>
              <span className="text-theme font-mono-tabular">{formatDate(selectedSubscription.endDate)}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">Added duration</span>
              <span className="text-theme font-mono-tabular font-medium">{duration} days</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-secondary">New expiry date</span>
              <span className="text-primary font-mono-tabular font-medium">{formatDate(newEndDate)}</span>
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t border-theme-faded">
            <Button variant="secondary" className="flex-1" onClick={() => setShowConfirm(false)}>
              Back
            </Button>
            <Button className="flex-1" loading={loading} onClick={handleSubmit}>
              Confirm &amp; renew
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={showRenewModal} onClose={closeRenewModal} title="Renew subscription" size="md">
      <div className="space-y-5">
        <div className="divide-y divide-theme-faded text-sm">
          <div className="py-2 flex justify-between">
            <span className="text-secondary">Restaurant</span>
            <span className="text-theme font-medium">{selectedSubscription.restaurantName}</span>
          </div>
          <div className="py-2 flex justify-between">
            <span className="text-secondary">Current package</span>
            <span className="text-theme font-medium">{selectedSubscription.packageName}</span>
          </div>
          <div className="py-2 flex justify-between">
            <span className="text-secondary">Current expiry</span>
            <span className="text-theme font-mono-tabular">{formatDate(selectedSubscription.endDate)}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-theme-faded space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-theme">Renewal duration</h3>
            <p className="text-xs text-secondary mt-0.5">Choose how many days to extend this subscription</p>
          </div>
          <Select
            label="Extension duration"
            value={String(duration)}
            onChange={(v) => setDuration(parseInt(v))}
            options={renewDurationOptions}
          />
          <div className="pt-2 text-sm flex justify-between items-center">
            <span className="text-secondary">Projected expiry date</span>
            <span className="text-primary font-mono-tabular font-medium">{formatDate(newEndDate)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-theme-faded">
          <Button variant="secondary" onClick={closeRenewModal}>Cancel</Button>
          <Button onClick={() => setShowConfirm(true)}>
            Continue
          </Button>
        </div>
      </div>
    </Modal>
  );
}
