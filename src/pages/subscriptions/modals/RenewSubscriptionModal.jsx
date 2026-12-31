import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import Modal from "../../../components/ui/Modal";
import SellPlanForm from "../components/SellPlanForm";

export default function RenewSubscriptionModal() {
  const { showRenewModal, closeRenewModal, renewSubscription, selectedSubscription: sub } = useSubscriptionsStore();
  if (!showRenewModal || !sub) return null;

  return (
    <Modal isOpen onClose={closeRenewModal} title={`Renew ${sub.packageName} for ${sub.restaurantName}`}>
      <SellPlanForm
        restaurantId={sub.restaurantId}
        fixedPlanId={sub.packageId}
        submitLabel="Renew plan"
        onClose={closeRenewModal}
        onSubmit={async (data) => (await renewSubscription(sub._id, data)).success}
      />
    </Modal>
  );
}
