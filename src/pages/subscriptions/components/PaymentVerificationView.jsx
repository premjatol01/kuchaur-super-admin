import { useEffect, useState } from "react";
import { Search, ShieldCheck, Clock, CheckCircle2, XCircle, ExternalLink, ImageOff } from "lucide-react";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import { getApiUrl } from "../../../utils/network";
import Button from "../../../components/ui/Button";

function getImageUrl(path) {
  if (!path) return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }
  const base = getApiUrl().replace(/\/api\/?$/, "");
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}

export default function PaymentVerificationView() {
  const {
    paymentRequests,
    paymentRequestsLoading,
    paymentRequestFilter,
    setPaymentRequestFilter,
    fetchPaymentRequests,
    openVerifyPaymentModal,
  } = useSubscriptionsStore();

  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchPaymentRequests();
  }, [fetchPaymentRequests]);

  const filteredRequests = paymentRequests.filter((req) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      req.restaurantName?.toLowerCase().includes(q) ||
      req.adminName?.toLowerCase().includes(q) ||
      req.adminEmail?.toLowerCase().includes(q) ||
      req.transactionRef?.toLowerCase().includes(q) ||
      req.planName?.toLowerCase().includes(q)
    );
  });

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={15}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by restaurant, UTR number or plan..."
            className="w-full h-9 pl-9 pr-4 rounded-lg border border-theme text-sm text-theme bg-surface focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-light)]"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { value: "pending", label: "Pending" },
            { value: "", label: "All" },
            { value: "confirmed", label: "Confirmed" },
            { value: "rejected", label: "Rejected" },
          ].map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => setPaymentRequestFilter(f.value)}
              className={`h-9 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                paymentRequestFilter === f.value
                  ? "bg-primary text-white"
                  : "bg-surface border border-theme text-secondary hover:text-theme"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Verification Queue List */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {paymentRequestsLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-sm text-secondary">Loading payment verification requests</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-14 text-center text-secondary">
            <ShieldCheck size={34} className="mx-auto mb-2.5 opacity-40" />
            <p className="text-sm font-medium text-theme">No payment verification requests</p>
            <p className="text-xs text-muted mt-1">
              {paymentRequestFilter === "pending"
                ? "All uploaded payment screenshots have been reviewed."
                : "No payment screenshots match your current filters."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-theme-faded border-t border-theme-faded">
            {filteredRequests.map((req) => {
              const rawUrl = req.screenshotUrl || req.screenshot?.url || "";
              const imgUrl = getImageUrl(rawUrl);
              const isPending = req.status === "pending";
              const isConfirmed = req.status === "confirmed" || req.status === "approved";

              return (
                <div
                  key={req._id}
                  className="py-4 px-2 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-raised/35 transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    {/* Screenshot Thumbnail */}
                    <button
                      type="button"
                      onClick={() => openVerifyPaymentModal(req)}
                      className="w-16 h-16 rounded-lg border border-theme-faded bg-theme overflow-hidden shrink-0 flex items-center justify-center hover:border-primary transition-colors cursor-pointer"
                      title="Click to inspect payment screenshot"
                    >
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt="Payment proof"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageOff size={18} className="text-muted" />
                      )}
                    </button>

                    {/* Request Details */}
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-sm text-theme">{req.restaurantName}</h4>

                        {isPending ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 font-medium">
                            <Clock size={11} />
                            Pending review
                          </span>
                        ) : isConfirmed ? (
                          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-[#16a34a] font-medium">
                            <CheckCircle2 size={11} />
                            Confirmed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-red-500/15 text-red-600 font-medium">
                            <XCircle size={11} />
                            Rejected
                          </span>
                        )}

                        {req.isInGraceWindow && (
                          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-primary-light/30 text-primary font-medium">
                            Grace active · {req.graceHoursRemaining}h left
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-secondary">
                        <span>
                          Plan: <strong className="text-theme">{req.planName}</strong> ({req.durationDisplay})
                        </span>
                        <span>·</span>
                        <span>
                          Amount:{" "}
                          <strong className="text-theme font-mono-tabular">
                            ₹{Number(req.amount || 0).toLocaleString("en-IN")}
                          </strong>
                        </span>
                        <span>·</span>
                        <span>
                          UTR:{" "}
                          <strong className="text-theme font-mono-tabular">
                            {req.transactionRef || "Not provided"}
                          </strong>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                        <span>
                          By {req.adminName || "Admin"} ({req.adminPhone || req.adminEmail || "N/A"})
                        </span>
                        <span>·</span>
                        <span>Submitted {formatDateTime(req.createdAt)}</span>
                      </div>

                      {req.userNote && (
                        <p className="text-xs text-secondary italic">"{req.userNote}"</p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    {imgUrl && (
                      <a
                        href={imgUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-theme bg-surface text-xs font-medium text-secondary hover:text-theme hover:bg-surface-raised transition-colors"
                      >
                        <ExternalLink size={13} />
                        Open image
                      </a>
                    )}
                    <Button
                      size="md"
                      variant={isPending ? "primary" : "secondary"}
                      onClick={() => openVerifyPaymentModal(req)}
                    >
                      <ShieldCheck size={14} />
                      {isPending ? "Verify screenshot" : "View proof"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
