import { useCallback, useState } from "react";
import { toast } from "sonner";
import { billingAPI } from "../../../api/billing";
import { useLoad } from "../../../utils/useLoad";
import { rupees, showDate } from "../../../utils/format";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Modal from "../../../components/ui/Modal";
import Select from "../../../components/ui/Select";
import StatusDot from "../../../components/ui/StatusDot";
import { PAYMENT_METHODS, invoiceStatus, methodLabel } from "../data/billingOptions";

const Row = ({ label, children, strong }) => (
  <div className={`flex justify-between gap-4 text-sm ${strong ? "font-medium text-theme pt-2 border-t border-theme-faded" : "text-secondary"}`}>
    <span>{label}</span>
    <span className="font-mono-tabular text-right">{children}</span>
  </div>
);

export default function InvoiceModal({ id, onClose, onChanged }) {
  const load = useCallback(async () => (await billingAPI.invoice(id)).data, [id]);
  const { data: invoice, error, reload } = useLoad(load);
  const [step, setStep] = useState(""); // "", "pay" or "void"
  const [busy, setBusy] = useState("");
  const [method, setMethod] = useState("upi");
  const [reference, setReference] = useState("");
  const [reason, setReason] = useState("");

  const run = async (name, action) => {
    setBusy(name);
    try {
      const res = await action();
      if (res.message) toast.success(res.message);
      setStep("");
      await reload();
      onChanged();
    } catch (err) {
      toast.error(err.message || "That didn't work. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const copyLink = async () => {
    setBusy("link");
    let url;
    try {
      url = (await billingAPI.paymentLink(id)).data.url;
      await navigator.clipboard.writeText(url);
      toast.success("Payment link copied");
      reload();
    } catch (err) {
      // The browser can refuse clipboard access after a wait, so show the link instead
      if (url) toast.info(url, { duration: 15000 });
      else toast.error(err.message || "Couldn't make a payment link");
    } finally {
      setBusy("");
    }
  };

  const [tone, label] = invoice ? invoiceStatus(invoice) : [];

  return (
    <Modal isOpen onClose={onClose} title={invoice ? `Invoice ${invoice.number}` : "Invoice"}>
      {error && !invoice ? (
        <div className="space-y-3">
          <p className="text-sm text-theme">{error}</p>
          <Button size="sm" variant="secondary" onClick={reload}>Try again</Button>
        </div>
      ) : !invoice ? (
        <div className="space-y-3 animate-pulse" aria-label="Loading">
          {[1, 2, 3].map((i) => <div key={i} className="h-5 rounded bg-surface-raised" />)}
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <p className="font-medium text-theme">{invoice.restaurantName}</p>
            <p className="text-sm text-secondary">
              Issued {showDate(invoice.issuedAt)}
              {invoice.status === "issued" && invoice.dueAt ? `, due ${showDate(invoice.dueAt)}` : ""}
            </p>
            <div className="mt-2"><StatusDot tone={tone}>{label}</StatusDot></div>
          </div>

          <div className="space-y-2">
            {invoice.lines.map((l, i) => <Row key={i} label={l.label}>{rupees(l.amount)}</Row>)}
            {invoice.discount > 0 && <Row label="Discount">-{rupees(invoice.discount)}</Row>}
            {invoice.tax > 0 && <Row label={`GST ${invoice.taxRate}%`}>{rupees(invoice.tax)}</Row>}
            <Row label="Total" strong>{rupees(invoice.total)}</Row>
          </div>

          {invoice.payment && (
            <p className="text-sm text-secondary">
              Paid {showDate(invoice.payment.receivedAt)} by {methodLabel(invoice.payment.method)}
              {invoice.payment.reference ? `, reference ${invoice.payment.reference}` : ""}
            </p>
          )}
          {invoice.voidReason && <p className="text-sm text-secondary">Voided: {invoice.voidReason}</p>}
          {invoice.note && <p className="text-sm text-secondary">Note: {invoice.note}</p>}

          {invoice.status === "issued" && step === "" && (
            <div className="flex flex-wrap gap-2 pt-4 border-t border-theme-faded">
              <Button disabled={Boolean(busy)} onClick={() => setStep("pay")}>Mark paid</Button>
              <Button variant="secondary" loading={busy === "link"} disabled={Boolean(busy)} onClick={copyLink}>Copy payment link</Button>
              {invoice.razorpay?.linkId && (
                <Button variant="secondary" loading={busy === "check"} disabled={Boolean(busy)} onClick={() => run("check", () => billingAPI.checkPayment(id))}>Check Razorpay</Button>
              )}
              <Button variant="ghost" disabled={Boolean(busy)} onClick={() => setStep("void")}>Void</Button>
            </div>
          )}

          {step === "pay" && (
            <form
              className="space-y-4 pt-4 border-t border-theme-faded"
              onSubmit={(e) => {
                e.preventDefault();
                run("pay", () => billingAPI.markPaid(id, { method, reference }));
              }}
            >
              <div className="grid grid-cols-2 gap-4">
                <Select label="Paid by" value={method} onChange={setMethod} options={PAYMENT_METHODS} />
                <Input label="Reference" maxLength={100} value={reference} onChange={(e) => setReference(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" loading={busy === "pay"}>Mark {rupees(invoice.total)} paid</Button>
                <Button type="button" variant="secondary" disabled={busy === "pay"} onClick={() => setStep("")}>Back</Button>
              </div>
            </form>
          )}

          {step === "void" && (
            <form
              className="space-y-4 pt-4 border-t border-theme-faded"
              onSubmit={(e) => {
                e.preventDefault();
                run("void", () => billingAPI.voidInvoice(id, { reason }));
              }}
            >
              <Input label="Reason" required maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} hint="A voided invoice can no longer be paid" />
              <div className="flex gap-2">
                <Button type="submit" variant="danger" loading={busy === "void"}>Void invoice</Button>
                <Button type="button" variant="secondary" disabled={busy === "void"} onClick={() => setStep("")}>Back</Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}
