import { useCallback, useState } from "react";
import { packagesAPI, extractCatalog } from "../../../api/packages";
import { billingAPI } from "../../../api/billing";
import { useLoad } from "../../../utils/useLoad";
import { rupees, showDate } from "../../../utils/format";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import { PAYMENT_METHODS } from "../../billing/data/billingOptions";
import { durationLabel } from "../../packages/data/planStatus";

const PAYMENT_MODES = [
  { value: "paid", label: "Already paid" },
  { value: "invoice", label: "Send an invoice" },
  { value: "free", label: "No charge" },
];

const loadPlans = async () => extractCatalog(await packagesAPI.getCatalog({ status: "active" })).packages;

function useQuote({ restaurantId, packageId, duration, startDate, atEnd }) {
  const load = useCallback(async () => {
    if (!restaurantId || !packageId || !duration) return null;
    return (await billingAPI.quote({ restaurantId, packageId, duration, startDate, atEnd })).data;
  }, [restaurantId, packageId, duration, startDate, atEnd]);
  return useLoad(load);
}

const Row = ({ label, children, strong }) => (
  <div className={`flex justify-between gap-4 text-sm ${strong ? "font-medium text-theme pt-2 border-t border-theme-faded" : "text-secondary"}`}>
    <span>{label}</span>
    <span className="font-mono-tabular text-right">{children}</span>
  </div>
);

/**
 * Sells a plan to one restaurant: assign, renew or change.
 * `fixedPlanId` locks the plan (renew). `skipPlanId` hides a plan (change). `timing` is "date", "change" or "".
 */
export default function SellPlanForm({ restaurantId, restaurantField, fixedPlanId, skipPlanId, timing = "", submitLabel, onSubmit, onClose }) {
  const plans = useLoad(loadPlans);
  const [chosenPlan, setChosenPlan] = useState("");
  const [chosenDays, setChosenDays] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [atEnd, setAtEnd] = useState(false);
  const [mode, setMode] = useState("paid");
  const [method, setMethod] = useState("upi");
  const [reference, setReference] = useState("");
  const [discount, setDiscount] = useState("");
  const [saving, setSaving] = useState(false);

  const choices = (plans.data || []).filter((p) => p._id !== skipPlanId && (!p.restaurantId || p.restaurantId === restaurantId));
  const plan = choices.find((p) => p._id === (fixedPlanId || chosenPlan));
  const days = plan?.pricing.some((t) => t.durationDays === chosenDays) ? chosenDays : plan?.pricing[0]?.durationDays;
  const planId = plan?._id;
  const renewing = Boolean(fixedPlanId);

  const { data: quote, error: quoteError, loading: quoteLoading } = useQuote({ restaurantId, packageId: planId, duration: days, startDate, atEnd });

  const off = mode === "free" ? 0 : Math.min(Number(discount) || 0, quote?.amount || 0);
  const taxed = quote ? quote.amount - off : 0;
  const tax = quote ? Math.round(taxed * quote.gstRate) / 100 : 0;
  const free = mode === "free" || quote?.isTrial;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await onSubmit({
      packageId: planId,
      duration: days,
      durationDays: days,
      startDate: startDate || undefined,
      atEnd,
      paymentMode: mode,
      paymentMethod: method,
      paymentReference: reference.trim(),
      discount: off,
    });
    if (!ok) setSaving(false);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      {restaurantField}

      {plans.error && (
        <div className="flex items-center gap-3 text-sm text-theme">
          {plans.error}
          <Button type="button" size="sm" variant="secondary" onClick={plans.reload}>Try again</Button>
        </div>
      )}
      {renewing && plans.data && !plan && (
        <p className="text-sm text-theme">This plan is no longer on sale. Use Change plan to move the restaurant to another one.</p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {!renewing && (
          <Select
            label="Plan"
            required
            value={chosenPlan}
            onChange={setChosenPlan}
            disabled={!plans.data}
            placeholder={plans.loading ? "Loading" : "Choose a plan"}
            options={choices.map((p) => ({ value: p._id, label: p.name }))}
          />
        )}
        <Select
          label="Duration"
          required
          value={days ?? ""}
          onChange={(v) => setChosenDays(Number(v))}
          disabled={!plan}
          placeholder="Choose a plan first"
          options={(plan?.pricing || []).map((t) => ({
            value: t.durationDays,
            label: `${durationLabel(t.durationDays)}, ${t.price ? rupees(t.price) : "free"}`,
          }))}
        />
        {timing === "date" && (
          <Input label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} hint="Leave empty to start now" />
        )}
        {timing === "change" && (
          <Select
            label="When"
            value={atEnd ? "end" : "now"}
            onChange={(v) => setAtEnd(v === "end")}
            options={[
              { value: "now", label: "Now" },
              { value: "end", label: "When the current plan ends" },
            ]}
          />
        )}
      </div>

      {plan && !plan.isTrial && (
        <div className="pt-5 border-t border-theme-faded grid sm:grid-cols-2 gap-4">
          <Select label="Payment" value={mode} onChange={setMode} options={PAYMENT_MODES} />
          {mode === "paid" && <Select label="Paid by" value={method} onChange={setMethod} options={PAYMENT_METHODS} />}
          {mode === "paid" && <Input label="Reference" maxLength={100} value={reference} onChange={(e) => setReference(e.target.value)} />}
          {mode !== "free" && (
            <Input label="Discount (₹)" type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          )}
          {mode === "invoice" && <p className="sm:col-span-2 text-xs text-secondary">The plan starts when the invoice is paid.</p>}
        </div>
      )}

      {quoteError && <p role="alert" className="text-sm text-red-600">{quoteError}</p>}
      {quote && !quoteError && (
        <div className={`pt-5 border-t border-theme-faded space-y-2 ${quoteLoading ? "opacity-60" : ""}`}>
          {!free && (
            <>
              <Row label="Price">{rupees(quote.price)}</Row>
              {quote.credit > 0 && <Row label="Credit for unused days">-{rupees(quote.credit)}</Row>}
              {off > 0 && <Row label="Discount">-{rupees(off)}</Row>}
              {tax > 0 && <Row label={`GST ${quote.gstRate}%`}>{rupees(tax)}</Row>}
            </>
          )}
          <Row label="Total" strong>{rupees(free ? 0 : taxed + tax)}</Row>
          <p className="text-xs text-secondary">
            Runs from {showDate(quote.startsAt)} to {showDate(quote.endsAt)}
          </p>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4 border-t border-theme-faded">
        <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
        <Button type="submit" loading={saving} disabled={saving || quoteLoading || !quote || Boolean(quoteError)}>
          {mode === "invoice" && !quote?.isTrial ? "Send invoice" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
