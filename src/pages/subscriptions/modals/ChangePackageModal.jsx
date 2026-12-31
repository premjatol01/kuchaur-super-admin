import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import Modal from "../../../components/ui/Modal";
import SellPlanForm from "../components/SellPlanForm";

export default function ChangePackageModal() {
  const { showChangePackageModal, closeChangePackageModal, changePackage, selectedSubscription: sub } = useSubscriptionsStore();
  if (!showChangePackageModal || !sub) return null;

  return (
    <Modal isOpen onClose={closeChangePackageModal} title={`Change plan for ${sub.restaurantName}`}>
      <SellPlanForm
        restaurantId={sub.restaurantId}
        skipPlanId={sub.packageId}
        timing="change"
        submitLabel="Change plan"
        onClose={closeChangePackageModal}
        onSubmit={async (data) => (await changePackage(sub._id, data)).success}
      />
    </Modal>
  );
}
