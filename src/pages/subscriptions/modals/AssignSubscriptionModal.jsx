import { useState } from "react";
import { restaurantAPI } from "../../../api/restaurantAPI";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import { useLoad } from "../../../utils/useLoad";
import Modal from "../../../components/ui/Modal";
import Select from "../../../components/ui/Select";
import SellPlanForm from "../components/SellPlanForm";

const hasRunningPlan = ({ subscription: sub }) =>
  Boolean(sub?.packageName || sub?.packageId) &&
  !["cancelled", "expired"].includes(sub.status) &&
  (!sub.endDate || new Date(sub.endDate) > new Date());

const loadRestaurants = async () =>
  (await restaurantAPI.getRestaurants({ limit: 500 })).data.filter((r) => !hasRunningPlan(r));

function AssignForm({ onClose, onSubmit }) {
  const [restaurantId, setRestaurantId] = useState("");
  const { data, loading, error } = useLoad(loadRestaurants);

  return (
    <SellPlanForm
      restaurantId={restaurantId}
      timing="date"
      submitLabel="Assign plan"
      onClose={onClose}
      onSubmit={(plan) => onSubmit({ restaurantId, ...plan })}
      restaurantField={
        <div>
          <Select
            label="Restaurant"
            required
            value={restaurantId}
            onChange={setRestaurantId}
            disabled={!data?.length}
            error={error}
            placeholder={loading ? "Loading" : data?.length ? "Choose a restaurant" : "Every restaurant has a plan"}
            options={(data || []).map((r) => ({ value: r._id || r.id, label: r.name }))}
          />
          <p className="text-xs text-secondary mt-1">Lists restaurants without a running plan. For the others, use Renew or Change plan.</p>
        </div>
      }
    />
  );
}

export default function AssignSubscriptionModal() {
  const { showAssignModal, closeAssignModal, assignSubscription } = useSubscriptionsStore();
  if (!showAssignModal) return null;
  return (
    <Modal isOpen onClose={closeAssignModal} title="Assign plan">
      <AssignForm onClose={closeAssignModal} onSubmit={async (data) => (await assignSubscription(data)).success} />
    </Modal>
  );
}
