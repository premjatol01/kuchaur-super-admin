import { getApiUrl } from "../../../utils/network";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { X, CheckCircle, XCircle, ExternalLink, AlertCircle, Clock } from "lucide-react";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import Button from "../../../components/ui/Button";

function getImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  const apiBase = getApiUrl();
  const base = apiBase.replace(/\/api\/?$/, "");
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}

export default function VerifyPaymentModal() {
  const { verifyingPayment, showVerifyPaymentModal, closeVerifyPaymentModal, reviewPayment } = useSubscriptionsStore();
  const [reviewNote, setReviewNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (showVerifyPaymentModal) {
      setReviewNote("");
      setNoteError("");
    }
  }, [showVerifyPaymentModal, verifyingPayment?._id]);

  if (!showVerifyPaymentModal || !verifyingPayment) return null;

  const payment = verifyingPayment;
  const isPending = payment.status === "pending";
  const isConfirmed = payment.status === "confirmed" || payment.status === "approved";
  const rawUrl = payment.screenshotUrl || payment.screenshot?.url || payment.screenshot?.dataUrl || "";
  const imageUrl = getImageUrl(rawUrl);

  const handleConfirm = async () => {
    setLoading(true);
    await reviewPayment(payment._id || payment.id, "confirmed", reviewNote);
    setLoading(false);
  };

  const handleReject = async () => {
    const trimmed = reviewNote.trim();
    if (!trimmed) {
      const msg = "Please provide a rejection note explaining why the payment proof was rejected.";
      setNoteError(msg);
      toast.error(msg);
      return;
    }
    if (trimmed.length < 5) {
      const msg = "Rejection note must be at least 5 characters.";
      setNoteError(msg);
      toast.error(msg);
      return;
    }
    setNoteError("");
    setLoading(true);
    await reviewPayment(payment._id || payment.id, "rejected", trimmed);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-xs" onClick={closeVerifyPaymentModal} />
      <div className="relative bg-surface rounded-xl border border-theme-faded w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-faded bg-surface">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <h3 className="text-base font-semibold text-theme">Verify Payment Screenshot</h3>
            </div>
            <p className="text-xs text-secondary mt-0.5">
              Review transaction proof and confirm subscription activation for {payment.restaurantName}.
            </p>
          </div>
          <button
            type="button"
            onClick={closeVerifyPaymentModal}
            className="h-9 w-9 inline-flex items-center justify-center text-secondary hover:text-theme rounded-lg hover:bg-theme transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Restaurant & Plan Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-theme-faded text-xs">
            <div>
              <span className="text-secondary block mb-0.5">Restaurant</span>
              <strong className="text-theme text-sm">{payment.restaurantName}</strong>
            </div>
            <div>
              <span className="text-secondary block mb-0.5">Plan Requested</span>
              <strong className="text-theme text-sm">{payment.planName}</strong>
              <span className="block text-[11px] text-secondary">({payment.durationDisplay || `${payment.durationDays || 30} Days`})</span>
            </div>
            <div>
              <span className="text-secondary block mb-0.5">Amount Paid</span>
              <strong className="text-sm text-green-600 dark:text-green-400">
                ₹{Number(payment.amount || 0).toLocaleString("en-IN")}
              </strong>
            </div>
            <div>
              <span className="text-secondary block mb-0.5">UTR / Ref Number</span>
              <strong className="text-theme font-mono">{payment.transactionRef || "Not provided"}</strong>
            </div>
          </div>

          {/* User Contact & Note */}
          <div className="text-xs pb-4 border-b border-theme-faded space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-secondary">Submitted By: <strong className="text-theme">{payment.adminName || payment.adminEmail || "Restaurant Admin"}</strong> ({payment.adminPhone || payment.adminEmail})</span>
              <span className="text-secondary">{payment.requestedAt || payment.createdAt ? new Date(payment.requestedAt || payment.createdAt).toLocaleString("en-IN") : ""}</span>
            </div>
            {payment.userNote && (
              <p className="text-secondary">
                <strong className="text-theme">Restaurant Note:</strong> "{payment.userNote}"
              </p>
            )}
            {isPending && payment.isInGraceWindow && (
              <div className="flex items-center gap-2 pt-1 text-amber-700 dark:text-amber-400 font-medium">
                <Clock size={13} />
                <span>
                  Restaurant is currently running on a 72-hour grace window ({payment.graceHoursRemaining}h remaining).
                </span>
              </div>
            )}
          </div>

          {/* Payment Screenshot Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-theme">Uploaded Payment Screenshot</label>
              {imageUrl && (
                <a
                  href={imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                >
                  <ExternalLink size={12} /> Open Full Size
                </a>
              )}
            </div>

            <div className="p-3 bg-theme rounded-xl border border-theme-faded flex items-center justify-center min-h-[220px] max-h-[360px] overflow-auto">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Payment Screenshot"
                  className="max-h-[340px] max-w-full object-contain rounded-lg border border-theme-faded"
                />
              ) : (
                <div className="text-center p-6 text-secondary text-xs">
                  <AlertCircle size={24} className="mx-auto mb-1 opacity-50" />
                  No screenshot image found for this payment request.
                </div>
              )}
            </div>
          </div>

          {/* Review Note Input (when pending) OR Audit Details (when already reviewed) */}
          {isPending ? (
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-semibold text-theme">
                  Admin Remarks / Review Note (Optional for approval, required for rejection)
                </label>
                <span className={`text-[11px] font-mono-tabular ${reviewNote.length >= 300 ? "text-red-500 font-medium" : "text-secondary"}`}>
                  {reviewNote.length}/300
                </span>
              </div>
              <input
                type="text"
                maxLength={300}
                className={`w-full h-9 text-sm rounded-lg border bg-surface px-3 text-theme placeholder:text-secondary focus:outline-none transition-colors ${
                  noteError
                    ? "border-red-500 focus:ring-2 focus:ring-red-200"
                    : "border-theme focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-light)]"
                }`}
                placeholder="e.g., Payment received and verified in HDFC account"
                value={reviewNote}
                onChange={(e) => {
                  const val = e.target.value;
                  setReviewNote(val);
                  if (noteError && val.trim().length >= 5) {
                    setNoteError("");
                  }
                }}
              />
              {noteError && <p className="text-xs text-red-600 mt-1">{noteError}</p>}
            </div>
          ) : (
            <div className="pt-3 border-t border-theme-faded text-xs space-y-1">
              <p className="text-secondary">
                Verification status:{" "}
                <strong className={isConfirmed ? "text-[#16a34a]" : "text-red-600"}>
                  {isConfirmed ? "Confirmed & Activated" : "Rejected"}
                </strong>
                {payment.reviewedBy ? ` by ${payment.reviewedBy}` : ""}
                {payment.reviewedAt ? ` on ${new Date(payment.reviewedAt).toLocaleString("en-IN")}` : ""}
              </p>
              {payment.reviewNote && (
                <p className="text-secondary">
                  <strong className="text-theme">Review Note:</strong> {payment.reviewNote}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-theme-faded bg-surface">
          <Button
            type="button"
            variant="secondary"
            onClick={closeVerifyPaymentModal}
            disabled={loading}
          >
            {isPending ? "Cancel" : "Close"}
          </Button>

          {isPending && (
            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                className="bg-red-600 hover:bg-red-700 text-white border-red-600"
                onClick={handleReject}
                disabled={loading}
              >
                <XCircle size={14} /> Reject Payment
              </Button>
              <Button
                type="button"
                className="bg-green-600 hover:bg-green-700 text-white border-green-600"
                onClick={handleConfirm}
                loading={loading}
                disabled={loading}
              >
                <CheckCircle size={14} /> Confirm & Activate Subscription
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
