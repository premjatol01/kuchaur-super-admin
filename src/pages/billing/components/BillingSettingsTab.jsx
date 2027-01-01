import { useState } from "react";
import { toast } from "sonner";
import { billingAPI } from "../../../api/billing";
import { getBackendOrigin } from "../../../utils/network";
import { plural, showDate } from "../../../utils/format";
import Button from "../../../components/ui/Button";
import DataTable from "../../../components/ui/DataTable";
import Input from "../../../components/ui/Input";
import Modal from "../../../components/ui/Modal";
import StatusDot from "../../../components/ui/StatusDot";

function Section({ title, about, children }) {
  return (
    <section className="py-6 first:pt-2 border-b border-theme-faded last:border-0 grid lg:grid-cols-[280px_1fr] gap-4 lg:gap-8">
      <div>
        <h2 className="text-sm font-medium text-theme">{title}</h2>
        {about && <p className="text-xs text-secondary mt-1">{about}</p>}
      </div>
      <div className="max-w-xl space-y-4">{children}</div>
    </section>
  );
}

const endedColumns = [
  { label: "Restaurant", render: (r) => <span className="font-medium">{r.name}</span> },
  { label: "Phone", render: (r) => <span className="font-mono-tabular">{r.phone || "-"}</span> },
  { label: "Plan", render: (r) => r.packageName },
  { label: "Ended", render: (r) => <span className="font-mono-tabular whitespace-nowrap">{r.status === "cancelled" ? "Cancelled" : showDate(r.endDate)}</span> },
];

export default function BillingSettingsTab({ settings, ended, onSaved }) {
  const [form, setForm] = useState({
    invoicePrefix: settings.invoicePrefix,
    gstRate: settings.gstRate,
    gstin: settings.gstin || "",
    graceDays: settings.graceDays,
    renewalInvoiceDays: settings.renewalInvoiceDays,
  });
  const [busy, setBusy] = useState("");
  const [confirming, setConfirming] = useState(false);
  const { razorpay } = settings;
  const webhookUrl = `${getBackendOrigin()}${razorpay.webhookPath}`;
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const run = async (name, action) => {
    setBusy(name);
    try {
      const res = await action();
      toast.success(res.message);
      return true;
    } catch (err) {
      toast.error(err.message || "Couldn't save. Please try again.");
      return false;
    } finally {
      setBusy("");
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const ok = await run("save", () =>
      billingAPI.saveSettings({
        ...form,
        gstRate: Number(form.gstRate),
        graceDays: Number(form.graceDays),
        renewalInvoiceDays: Number(form.renewalInvoiceDays),
      })
    );
    if (ok) onSaved();
  };

  const setEnforce = async (enforceExpiry) => {
    if (await run("enforce", () => billingAPI.saveSettings({ enforceExpiry }))) {
      setConfirming(false);
      onSaved();
    }
  };

  return (
    <div>
      <Section title="Razorpay" about="Keys live in the server's .env file, never here">
        <div>
          <StatusDot tone={razorpay.configured ? "green" : "amber"}>
            {razorpay.configured ? `Keys added${razorpay.testMode ? ", test mode" : ", live"}` : "Keys not added"}
          </StatusDot>
        </div>
        {!razorpay.configured && (
          <p className="text-sm text-secondary">
            Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the server's .env file and restart it. Until then restaurants pay by UPI and send a screenshot.
          </p>
        )}
        {razorpay.configured && (
          <Button size="sm" variant="secondary" loading={busy === "test"} onClick={() => run("test", billingAPI.testRazorpay)}>Test connection</Button>
        )}
        <div className="space-y-1">
          <StatusDot tone={razorpay.webhook ? "green" : "amber"}>{razorpay.webhook ? "Webhook secret added" : "Webhook secret not added"}</StatusDot>
          <p className="text-sm text-secondary">
            In Razorpay, add this webhook with the event payment_link.paid, then put its secret in RAZORPAY_WEBHOOK_SECRET.
          </p>
          <code className="block text-xs text-theme break-all select-all">{webhookUrl}</code>
        </div>
      </Section>

      <form onSubmit={save}>
        <Section title="Invoices and renewals">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Invoice number starts with" required maxLength={8} value={form.invoicePrefix} onChange={set("invoicePrefix")} />
            <span className="hidden sm:block" />
            <Input label="GST rate (%)" required type="number" min="0" max="28" step="0.01" value={form.gstRate} onChange={set("gstRate")} hint="0 means no GST is charged" />
            <Input label="Your GSTIN" maxLength={15} value={form.gstin} onChange={set("gstin")} hint="Needed when you charge GST" />
            <Input label="Send renewal invoice" required type="number" min="1" max="30" value={form.renewalInvoiceDays} onChange={set("renewalInvoiceDays")} hint="Days before the plan ends" />
            <Input label="Grace days" required type="number" min="0" max="30" value={form.graceDays} onChange={set("graceDays")} hint="Days a restaurant keeps its plan after it ends" />
          </div>
          <Button type="submit" loading={busy === "save"}>Save settings</Button>
        </Section>
      </form>

      <Section title="When a plan ends" about="Affects ordering, waiter calls, the website and paid modules">
        <StatusDot tone={settings.enforceExpiry ? "green" : "gray"}>
          {settings.enforceExpiry ? "Service stops after the grace days" : "Service keeps running"}
        </StatusDot>
        <p className="text-sm text-secondary">
          {settings.enforceExpiry
            ? `${plural(ended.length, "restaurant")} stopped now. They can still sign in and renew.`
            : `${plural(ended.length, "restaurant")} would stop if you turn this on today.`}
        </p>
        {settings.enforceExpiry ? (
          <Button variant="secondary" loading={busy === "enforce"} onClick={() => setEnforce(false)}>Keep service running</Button>
        ) : (
          <Button variant="secondary" onClick={() => setConfirming(true)}>Stop service after a plan ends</Button>
        )}
        {settings.enforceExpiry && ended.length > 0 && <DataTable rows={ended} rowKey={(r) => r.id} columns={endedColumns} />}
      </Section>

      <Modal isOpen={confirming} onClose={() => setConfirming(false)} title="Stop service after a plan ends" size="lg">
        <div className="space-y-4">
          {ended.length > 0 ? (
            <>
              <p className="text-sm text-secondary">
                {ended.length === 1 ? "This restaurant stops" : `These ${ended.length} restaurants stop`} as soon as you confirm. Diners can't order there until the plan is renewed.
              </p>
              <div className="max-h-72 overflow-y-auto"><DataTable rows={ended} rowKey={(r) => r.id} columns={endedColumns} /></div>
            </>
          ) : (
            <p className="text-sm text-secondary">No restaurant is affected today. From now on, service stops when a plan and its grace days are over.</p>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" disabled={busy === "enforce"} onClick={() => setConfirming(false)}>Cancel</Button>
            <Button variant="danger" loading={busy === "enforce"} onClick={() => setEnforce(true)}>
              {ended.length ? `Stop ${plural(ended.length, "restaurant")}` : "Turn on"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
