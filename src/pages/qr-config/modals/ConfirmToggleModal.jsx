import { X, AlertTriangle } from "lucide-react";
import Button from "../../../components/ui/Button";

export default function ConfirmToggleModal({ qrCode, loading = false, onCancel, onConfirm }) {
  if (!qrCode) return null;
  const willActivate = qrCode.status !== "active";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-sm rounded-xl bg-surface p-5 shadow-lg">
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light">
            <AlertTriangle size={18} className="text-theme" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="text-secondary hover:text-theme disabled:opacity-50 cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <h3 className="mt-3 text-sm font-semibold text-theme">
          {willActivate ? "Activate this QR code?" : "Deactivate this QR code?"}
        </h3>
        <p className="mt-1 text-sm text-secondary">
          {willActivate
            ? `"${qrCode.name}" will become scannable and visible again.`
            : `"${qrCode.name}" will stop working for anyone who scans it.`}
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button loading={loading} onClick={() => onConfirm(qrCode)}>
            {willActivate ? "Activate" : "Deactivate"}
          </Button>
        </div>
      </div>
    </div>
  );
}
